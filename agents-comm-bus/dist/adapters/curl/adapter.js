/**
 * Curl comm adapter (AGE-50): local POST ingress to agent context.
 *
 * Deliberately dumb V1: inbound only, local only, curl-friendly. A loopback
 * HTTP server accepts `POST /messages` with a bearer token and converts the
 * body into a normal inbound `Message` dispatched through the existing bus
 * path (transcript/audit, pendingInbound, bridge wake trigger, drain into
 * `[Daemon Inbound Messages]`). There is no outbound, no callbacks, no
 * polling — `send()` rejects loudly.
 *
 * Example:
 *   curl -s -X POST "http://127.0.0.1:$(jq -r .port endpoint.json)/messages" \
 *     -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
 *     -d '{"project":"D:/proj","agent":"claude","sender_id":"ci","text":"build green"}'
 */
import crypto from "node:crypto";
import { createServer } from "node:http";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { normalizeProjectPath } from "../../core-daemon/project-path.js";
import { attachInboundMessageContext } from "../../core-daemon/runtime/inbound-message-context.js";
import { curlReceiptTtlMs, curlIdempotencyScopeKey, curlRequestHash, syntheticChatNativeId, validateCurlIdempotencyKey, validateCurlMetadata, } from "./idempotency.js";
// Keep the AGE-50 helper export stable for existing adapter consumers.
export { syntheticChatNativeId } from "./idempotency.js";
export const CURL_LOOPBACK_HOST = "127.0.0.1";
export const CURL_MESSAGES_PATH = "/messages";
const DEFAULT_MAX_BODY_BYTES = 256 * 1024;
/** AGE-116: default loopback bind; rejects with the raw listen error. */
export function listenOnLoopback(server, port, host) {
    return new Promise((resolvePromise, rejectPromise) => {
        server.once("error", rejectPromise);
        server.listen(port, host, () => {
            server.removeListener("error", rejectPromise);
            resolvePromise();
        });
    });
}
/**
 * AGE-116: operator-facing explanation for `listen EACCES` on a pinned port.
 * EACCES alone does not prove the cause. On Windows a frequent cause is an
 * OS-excluded TCP range (Hyper-V/WSL/winnat reservations), which can change
 * after a reboot or a Windows update, so the text says "possibly".
 */
export function describeCurlPinnedPortDenied(accountId, port) {
    return (`agents-comm-bus curl[${accountId}]: the OS refused pinned port ${port} (listen EACCES). ` +
        "The port is possibly inside an OS-excluded TCP range " +
        "(Windows: netsh int ipv4 show excludedportrange protocol=tcp). " +
        "The adapter now binds an ephemeral port; callers must read the port from endpoint.json. " +
        'To keep a fixed port, set "port" in the curl token file to a port outside the excluded ranges.');
}
/** Filesystem-safe folder name for an account id like `curl:local`. */
export function sanitizeAccountIdForPath(accountId) {
    return accountId.replace(/[^A-Za-z0-9._-]+/g, "-");
}
export function curlEndpointFilePath(stateRoot, accountId) {
    return path.join(stateRoot, "curl", sanitizeAccountIdForPath(accountId), "endpoint.json");
}
/**
 * Validate a decoded POST body. Returns the parsed shape or a caller-facing
 * error string (HTTP 400) — never throws.
 */
export function parseCurlPostBody(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return { error: "body must be a JSON object" };
    }
    const record = raw;
    for (const field of ["project", "agent", "sender_id", "text"]) {
        const value = record[field];
        if (typeof value !== "string" || value.trim().length === 0) {
            return { error: `body.${field} is required and must be a non-empty string` };
        }
    }
    if (record.chat_native_id != null && typeof record.chat_native_id !== "string") {
        return { error: "body.chat_native_id must be a string when present" };
    }
    if (record.metadata != null &&
        (typeof record.metadata !== "object" || Array.isArray(record.metadata))) {
        return { error: "body.metadata must be a JSON object when present" };
    }
    let metadata;
    if (record.metadata != null) {
        const validatedMetadata = validateCurlMetadata(record.metadata);
        if ("error" in validatedMetadata)
            return validatedMetadata;
        metadata = Object.keys(validatedMetadata.metadata).length > 0
            ? validatedMetadata.metadata
            : undefined;
    }
    let idempotency_key;
    if (record.idempotency_key != null) {
        const validated = validateCurlIdempotencyKey(record.idempotency_key);
        if ("error" in validated)
            return validated;
        idempotency_key = validated.key;
    }
    return {
        body: {
            project: record.project,
            agent: record.agent,
            sender_id: record.sender_id.trim(),
            text: record.text,
            chat_native_id: typeof record.chat_native_id === "string" && record.chat_native_id.length > 0
                ? record.chat_native_id
                : undefined,
            metadata,
            idempotency_key,
        },
    };
}
/** Constant-time bearer-token check over the `Authorization` header. */
export function isAuthorizedCurlRequest(authorizationHeader, token) {
    const match = /^Bearer\s+(.+)$/.exec(authorizationHeader ?? "");
    if (!match)
        return false;
    const presented = crypto.createHash("sha256").update(match[1]).digest();
    const expected = crypto.createHash("sha256").update(token).digest();
    return crypto.timingSafeEqual(presented, expected);
}
export class CurlCommAdapter {
    options;
    id = "curl";
    accountId;
    now;
    log;
    filterTrace;
    maxBodyBytes;
    normalizedProject;
    allowedSenders;
    inboundHandler = null;
    filterDropHandler = null;
    stateHandler = null;
    connectionState = null;
    server = null;
    boundPort = null;
    portFallback = null;
    inflightByScope = new Map();
    constructor(options) {
        this.options = options;
        if (!options.token) {
            throw new Error("CurlCommAdapter: a non-empty token is required");
        }
        this.accountId = options.accountId;
        this.now = options.now ?? Date.now;
        this.log = options.log ?? ((message) => console.error(message));
        this.filterTrace = options.filterTrace ?? process.env.AGENTS_COMM_BUS_FILTER_TRACE === "1";
        this.maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
        this.normalizedProject = normalizeProjectPath(options.project);
        this.allowedSenders = new Set(options.allowedSenderIds ?? []);
    }
    get allowedSenderIds() {
        return Array.from(this.allowedSenders);
    }
    updateAllowedSenderIds(ids) {
        this.allowedSenders = new Set(ids);
    }
    /** AGE-116: set while an ephemeral port replaces a pinned port that the OS refused. */
    get pinnedPortFallback() {
        return this.portFallback;
    }
    /** Bound loopback port once started (ephemeral binds resolve here). */
    get port() {
        return this.boundPort;
    }
    /**
     * One live HTTP listener per registration: a second daemon serving the same
     * curl account would race for the port (or silently split discovery files),
     * so the account id is the exclusive single-consumer resource.
     */
    exclusiveResource() {
        return { resourceId: String(this.accountId) };
    }
    async start() {
        this.emitState("connecting");
        const server = createServer((req, res) => {
            void this.handleRequest(req, res).catch((error) => {
                this.respondJson(res, 500, {
                    ok: false,
                    error: error instanceof Error ? error.message : String(error),
                });
            });
        });
        const listen = this.options.listen ?? listenOnLoopback;
        const requestedPort = this.options.port ?? 0;
        let fallback = null;
        this.portFallback = null;
        try {
            await listen(server, requestedPort, CURL_LOOPBACK_HOST);
        }
        catch (error) {
            // AGE-116: only a REFUSED pinned port falls back. EADDRINUSE and every
            // other failure still fail loudly: another listener can own that port.
            if (requestedPort === 0 || error?.code !== "EACCES")
                throw error;
            this.log(describeCurlPinnedPortDenied(String(this.accountId), requestedPort));
            // A fallback failure propagates; no server, port or fallback state is kept.
            await listen(server, 0, CURL_LOOPBACK_HOST);
            fallback = { requestedPort, reason: "listen_eacces" };
        }
        this.portFallback = fallback;
        this.server = server;
        this.boundPort = server.address().port;
        await this.writeEndpointFile();
        this.emitState("connected");
    }
    async stop() {
        const server = this.server;
        this.server = null;
        if (server) {
            await new Promise((resolvePromise) => server.close(() => resolvePromise()));
        }
        await this.removeEndpointFile();
        this.boundPort = null;
        this.portFallback = null;
        this.emitState("disconnected");
    }
    onInbound(handler) {
        this.inboundHandler = handler;
    }
    onFilterDrop(handler) {
        this.filterDropHandler = handler;
    }
    onConnectionState(handler) {
        this.stateHandler = handler;
        if (this.connectionState) {
            handler(this.connectionState);
        }
    }
    /**
     * V1 is inbound-only by spec: there is no caller to deliver outbound to —
     * the HTTP exchange is over by the time an agent replies. Loud diagnostic
     * instead of a silent no-op so a misrouted `bus.send` is debuggable.
     */
    async send(target, _payload, _idempotencyKey) {
        throw new Error(`agents-comm-bus curl[${this.accountId}]: outbound send to ` +
            `chat=${target.chat_native_id} is not supported — the curl adapter is ` +
            `local inbound-only (AGE-50 V1). Reply over a bidirectional comm ` +
            `(e.g. telegram/discord/matrix) instead.`);
    }
    reportPressure() {
        return { backlog: 0, rateLimited: false };
    }
    classifyFailure() {
        // Every failure this adapter raises (notably unsupported outbound) is
        // structural, not transient — retrying cannot succeed.
        return "permanent";
    }
    async handleRequest(req, res) {
        const pathname = new URL(req.url ?? "/", `http://${CURL_LOOPBACK_HOST}`).pathname;
        if (pathname !== CURL_MESSAGES_PATH) {
            this.respondJson(res, 404, { ok: false, error: `unknown path ${pathname}; POST ${CURL_MESSAGES_PATH}` });
            return;
        }
        if (req.method !== "POST") {
            this.respondJson(res, 405, { ok: false, error: `method ${req.method} not allowed; use POST` });
            return;
        }
        if (!isAuthorizedCurlRequest(req.headers.authorization, this.options.token)) {
            this.emitFilterDrop({
                reason: "unauthorized",
                update_kind: "http_post",
                chat_native_id: undefined,
            });
            this.respondJson(res, 401, {
                ok: false,
                error: "unauthorized: present the registration token as 'Authorization: Bearer <token>'",
            });
            return;
        }
        const rawBody = await this.readBody(req);
        if (rawBody === null) {
            this.respondJson(res, 413, { ok: false, error: `body exceeds ${this.maxBodyBytes} bytes` });
            return;
        }
        let decoded;
        try {
            decoded = JSON.parse(rawBody.toString("utf8"));
        }
        catch {
            this.respondJson(res, 400, { ok: false, error: "body is not valid JSON" });
            return;
        }
        const parsed = parseCurlPostBody(decoded);
        if ("error" in parsed) {
            this.respondJson(res, 400, { ok: false, error: parsed.error });
            return;
        }
        const body = parsed.body;
        if (normalizeProjectPath(body.project) !== this.normalizedProject ||
            body.agent !== this.options.agent) {
            this.respondJson(res, 404, {
                ok: false,
                error: `this curl endpoint serves project=${this.normalizedProject}, agent=${this.options.agent} ` +
                    `(got project=${body.project}, agent=${body.agent}); ` +
                    `register a curl account for that scope and POST to its endpoint`,
            });
            return;
        }
        if (this.allowedSenders.size > 0 && !this.allowedSenders.has(body.sender_id)) {
            this.emitFilterDrop({
                reason: "sender_not_allowed",
                update_kind: "http_post",
                sender_id: body.sender_id,
                chat_native_id: body.chat_native_id ?? syntheticChatNativeId(body.sender_id),
            });
            this.respondJson(res, 403, {
                ok: false,
                error: `sender_id ${body.sender_id} is not in this account's allowlist; fix with 'agents-comm allowlist add'`,
            });
            return;
        }
        this.traceFilterPass(body.sender_id);
        const handler = this.inboundHandler;
        if (!handler) {
            this.respondJson(res, 503, { ok: false, error: "adapter not attached to the bus yet; retry" });
            return;
        }
        if (body.idempotency_key) {
            await this.handleIdempotentPost(res, body, handler);
            return;
        }
        const acceptance = await this.dispatchInbound(body, handler, crypto.randomUUID());
        this.respondAccepted(res, acceptance, body);
    }
    async handleIdempotentPost(res, body, handler) {
        const storage = this.options.storage;
        const registrationId = this.options.registrationId;
        if (!storage || !registrationId) {
            this.respondJson(res, 503, {
                ok: false,
                error: "idempotency_key requires daemon storage wiring; retry after adapter reload",
            });
            return;
        }
        const scopeKey = curlIdempotencyScopeKey({
            registration_id: registrationId,
            sender_id: body.sender_id,
            client_key: body.idempotency_key,
        });
        const requestHash = curlRequestHash({
            project: body.project,
            agent: body.agent,
            sender_id: body.sender_id,
            text: body.text,
            chat_native_id: body.chat_native_id,
            metadata: body.metadata,
        });
        const existing = this.inflightByScope.get(scopeKey);
        if (existing) {
            if (existing.requestHash !== requestHash) {
                this.respondJson(res, 409, {
                    ok: false,
                    error: "idempotency_key was already used with a different request body",
                });
                return;
            }
            const result = await existing.work;
            this.respondJson(res, result.status, result.payload);
            return;
        }
        const work = this.processIdempotentPost(body, handler, storage, registrationId, requestHash);
        this.inflightByScope.set(scopeKey, { requestHash, work });
        try {
            const result = await work;
            this.respondJson(res, result.status, result.payload);
        }
        finally {
            this.inflightByScope.delete(scopeKey);
        }
    }
    async processIdempotentPost(body, handler, storage, registrationId, requestHash) {
        const now = this.now();
        await storage.deleteExpiredCurlInboundReceipts(now);
        const scope = {
            registration_id: registrationId,
            sender_id: body.sender_id,
            client_key: body.idempotency_key,
        };
        const ttlMs = this.options.receiptTtlMs ?? curlReceiptTtlMs();
        const reserve = await storage.reserveCurlInboundReceipt({
            ...scope,
            request_hash: requestHash,
            message_id: `curl:${crypto.randomUUID()}`,
            reserved_at: now,
            expires_at: now + ttlMs,
        });
        if (reserve.kind === "conflict") {
            return {
                status: 409,
                payload: {
                    ok: false,
                    error: "idempotency_key was already used with a different request body",
                },
            };
        }
        if (reserve.kind === "replay") {
            return {
                status: 202,
                payload: {
                    ok: true,
                    message_id: reserve.message_id,
                    conversation_id: reserve.conversation_id ?? undefined,
                    chat_native_id: body.chat_native_id ?? syntheticChatNativeId(body.sender_id),
                },
            };
        }
        const platformUuid = reserve.message_id.slice("curl:".length);
        const acceptance = await this.dispatchInbound(body, handler, platformUuid, reserve.message_id, scope);
        const accepted = await storage.acceptCurlInboundReceipt({
            ...scope,
            conversation_id: acceptance.conversation_id,
            accepted_at: this.now(),
        });
        if (!accepted) {
            throw new Error(`curl idempotency accept failed: pending receipt missing for ` +
                `${scope.registration_id}/${scope.sender_id}/${scope.client_key}`);
        }
        return {
            status: 202,
            payload: {
                ok: true,
                message_id: reserve.message_id,
                conversation_id: acceptance.conversation_id,
                chat_native_id: acceptance.chat_native_id,
            },
        };
    }
    async dispatchInbound(body, handler, platformUuid, messageId, idempotencyScope) {
        const chatNativeId = body.chat_native_id ?? syntheticChatNativeId(body.sender_id);
        let message = {
            schema_version: 1,
            message_id: messageId ?? `curl:${platformUuid}`,
            chat: {
                comm: this.id,
                account: this.accountId,
                chat_native_id: chatNativeId,
            },
            sender: {
                id: body.sender_id,
                isBot: false,
                isForeignBot: false,
            },
            origin: { comm: this.id },
            text: body.text,
            platform_message_id: platformUuid,
            hop_count: 0,
            received_at: this.now(),
        };
        if (body.metadata) {
            message.metadata = body.metadata;
        }
        if (idempotencyScope) {
            message = attachInboundMessageContext(message, {
                kind: "curl_idempotency",
                scope: idempotencyScope,
            });
        }
        const acceptance = await handler(message);
        return {
            message_id: message.message_id,
            conversation_id: acceptance && typeof acceptance === "object" ? acceptance.conversation_id : undefined,
            chat_native_id: chatNativeId,
        };
    }
    respondAccepted(res, acceptance, body) {
        this.respondJson(res, 202, {
            ok: true,
            message_id: acceptance.message_id,
            conversation_id: acceptance.conversation_id,
            chat_native_id: body.chat_native_id ?? syntheticChatNativeId(body.sender_id),
        });
    }
    readBody(req) {
        return new Promise((resolvePromise, rejectPromise) => {
            const chunks = [];
            let total = 0;
            req.on("data", (chunk) => {
                total += chunk.length;
                if (total > this.maxBodyBytes) {
                    req.removeAllListeners("data");
                    req.removeAllListeners("end");
                    resolvePromise(null);
                    return;
                }
                chunks.push(chunk);
            });
            req.on("end", () => resolvePromise(Buffer.concat(chunks)));
            req.on("error", rejectPromise);
        });
    }
    respondJson(res, status, payload) {
        if (res.headersSent)
            return;
        const body = JSON.stringify(payload);
        res.writeHead(status, { "content-type": "application/json" });
        res.end(`${body}\n`);
    }
    async writeEndpointFile() {
        if (!this.options.stateRoot || this.boundPort === null)
            return;
        const filePath = curlEndpointFilePath(this.options.stateRoot, String(this.accountId));
        try {
            await mkdir(path.dirname(filePath), { recursive: true });
            await writeFile(filePath, `${JSON.stringify({
                schema_version: 1,
                comm: this.id,
                account_id: this.accountId,
                project: this.normalizedProject,
                agent: this.options.agent,
                host: CURL_LOOPBACK_HOST,
                port: this.boundPort,
                ...(this.portFallback
                    ? {
                        requested_port: this.portFallback.requestedPort,
                        port_fallback_reason: this.portFallback.reason,
                    }
                    : {}),
                url: `http://${CURL_LOOPBACK_HOST}:${this.boundPort}${CURL_MESSAGES_PATH}`,
                pid: process.pid,
                started_at: this.now(),
            }, null, 2)}\n`, "utf8");
        }
        catch (error) {
            // Discovery is a convenience; the adapter itself is healthy without it.
            this.log(`agents-comm-bus curl[${this.accountId}]: failed to write endpoint file ${filePath}: ` +
                `${error instanceof Error ? error.message : String(error)}`);
        }
    }
    async removeEndpointFile() {
        if (!this.options.stateRoot)
            return;
        const filePath = curlEndpointFilePath(this.options.stateRoot, String(this.accountId));
        try {
            await rm(filePath, { force: true });
        }
        catch {
            // Best effort; a stale endpoint file is detectable by connection failure.
        }
    }
    emitState(state) {
        if (this.connectionState === state)
            return;
        this.connectionState = state;
        this.stateHandler?.(state);
    }
    emitFilterDrop(event) {
        try {
            this.filterDropHandler?.(event);
        }
        catch {
            // Observability must never break inbound handling.
        }
        if (this.filterTrace) {
            this.log(`agents-comm-bus curl[${this.accountId}] FILTER DROP: ${event.update_kind} ` +
                `sender=${event.sender_id ?? "<none>"} reason=${event.reason} ` +
                `(allowlist size=${this.allowedSenders.size})`);
        }
    }
    traceFilterPass(senderId) {
        if (!this.filterTrace)
            return;
        this.log(`agents-comm-bus curl[${this.accountId}] filter pass: http_post ` +
            `sender=${senderId} (allowlist size=${this.allowedSenders.size})`);
    }
}
//# sourceMappingURL=adapter.js.map