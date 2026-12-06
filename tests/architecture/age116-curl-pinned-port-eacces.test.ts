import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { readFile, stat } from "node:fs/promises";
import type { Server } from "node:http";

import {
  CurlCommAdapter,
  curlEndpointFilePath,
  describeCurlPinnedPortDenied,
  listenOnLoopback,
} from "../../adapters/curl/adapter.js";
import { normalizeProjectPath } from "../../core-daemon/project-path.js";
import { makeTempDir, registerTempDirCleanup } from "./_temp-dirs.js";
import type { AccountId } from "../../packages/core-contracts/src/index.js";

registerTempDirCleanup();

const ACCOUNT = "curl:WELLINGTON" as AccountId;
const PINNED = 60012;

function errno(code: string): NodeJS.ErrnoException {
  return Object.assign(new Error(`listen ${code}: 127.0.0.1:${PINNED}`), { code });
}

/** Refuses every pinned (non-zero) port with `code`; binds port 0 for real. */
function refusePinned(code: string, calls: number[]) {
  return async (server: Server, port: number, host: string): Promise<void> => {
    calls.push(port);
    if (port !== 0) throw errno(code);
    await listenOnLoopback(server, port, host);
  };
}

async function make(overrides: Partial<ConstructorParameters<typeof CurlCommAdapter>[0]> = {}) {
  const stateRoot = await makeTempDir("acb-age116-");
  const logs: string[] = [];
  const states: string[] = [];
  const adapter = new CurlCommAdapter({
    token: "s3cret",
    accountId: ACCOUNT,
    project: normalizeProjectPath("/repo"),
    agent: "claude",
    stateRoot,
    port: PINNED,
    log: (message) => logs.push(message),
    ...overrides,
  });
  adapter.onConnectionState((state) => states.push(state));
  return { adapter, stateRoot, logs, states, endpointPath: curlEndpointFilePath(stateRoot, String(ACCOUNT)) };
}

/**
 * Asserts that start() rejects with `code`. Always stops the adapter: if a
 * regression makes start() succeed, the listener must not keep the run alive.
 */
async function assertStartRejects(adapter: CurlCommAdapter, code: string): Promise<void> {
  try {
    await assert.rejects(() => adapter.start(), (error) => (error as NodeJS.ErrnoException).code === code);
  } finally {
    await adapter.stop();
  }
}

describe("AGE-116: curl adapter pinned port refused by the OS", () => {
  it("AGE-116: EACCES on a pinned port falls back to an ephemeral port and publishes requested vs bound port", async () => {
    const calls: number[] = [];
    const { adapter, logs, states, endpointPath } = await make({ listen: refusePinned("EACCES", calls) });
    await adapter.start();
    try {
      assert.deepEqual(calls, [PINNED, 0], "pinned port first, then exactly one ephemeral retry");
      assert.ok(adapter.port !== null && adapter.port > 0 && adapter.port !== PINNED);
      assert.deepEqual(adapter.pinnedPortFallback, { requestedPort: PINNED, reason: "listen_eacces" });
      assert.equal(states.at(-1), "connected");

      const endpoint = JSON.parse(await readFile(endpointPath, "utf8")) as Record<string, unknown>;
      assert.equal(endpoint.port, adapter.port, "endpoint.json publishes the BOUND port");
      assert.equal(endpoint.requested_port, PINNED);
      assert.equal(endpoint.port_fallback_reason, "listen_eacces");
      assert.equal(endpoint.url, `http://127.0.0.1:${adapter.port}/messages`);

      // The published URL reaches the real listener (401: no bearer token).
      const response = await fetch(String(endpoint.url), { method: "POST", body: "{}" });
      assert.equal(response.status, 401);

      assert.equal(logs.length, 1);
      assert.equal(logs[0], describeCurlPinnedPortDenied(String(ACCOUNT), PINNED));
    } finally {
      await adapter.stop();
    }
    assert.equal(adapter.pinnedPortFallback, null);
    await assert.rejects(() => stat(endpointPath));
  });

  it("AGE-116: the EACCES message names the account, the port and a POSSIBLE excluded-range cause", () => {
    const text = describeCurlPinnedPortDenied("curl:TBILISI", 60053);
    assert.match(text, /curl\[curl:TBILISI\]/);
    assert.match(text, /pinned port 60053/);
    assert.match(text, /listen EACCES/);
    assert.match(text, /possibly inside an OS-excluded TCP range/);
    assert.match(text, /excludedportrange/);
    assert.match(text, /endpoint\.json/);
  });

  it("AGE-116: EADDRINUSE on a pinned port does not fall back", async () => {
    const calls: number[] = [];
    const { adapter, logs, endpointPath } = await make({ listen: refusePinned("EADDRINUSE", calls) });
    let portAfterStart: number | null = null;
    let fallbackAfterStart: unknown = null;
    try {
      await assert.rejects(() => adapter.start(), (error) => (error as NodeJS.ErrnoException).code === "EADDRINUSE");
    } finally {
      portAfterStart = adapter.port;
      fallbackAfterStart = adapter.pinnedPortFallback;
      await adapter.stop();
    }
    assert.deepEqual(calls, [PINNED], "no ephemeral retry");
    assert.equal(portAfterStart, null);
    assert.equal(fallbackAfterStart, null);
    assert.equal(logs.length, 0);
    await assert.rejects(() => stat(endpointPath));
  });

  it("AGE-116: EACCES on an ephemeral bind is not retried", async () => {
    const calls: number[] = [];
    const { adapter } = await make({
      port: undefined,
      listen: async (_server, port) => {
        calls.push(port);
        throw errno("EACCES");
      },
    });
    await assertStartRejects(adapter, "EACCES");
    assert.deepEqual(calls, [0]);
  });

  it("AGE-116: a failed fallback bind rejects and keeps no port, fallback state or endpoint file", async () => {
    const calls: number[] = [];
    const { adapter, states, endpointPath } = await make({
      listen: async (_server, port) => {
        calls.push(port);
        throw errno(port === 0 ? "EMFILE" : "EACCES");
      },
    });
    let portAfterStart: number | null = null;
    let fallbackAfterStart: unknown = null;
    let endpointAfterStart = true;
    try {
      await assert.rejects(() => adapter.start(), (error) => (error as NodeJS.ErrnoException).code === "EMFILE");
    } finally {
      // Read the state that start() left, BEFORE stop() clears it.
      portAfterStart = adapter.port;
      fallbackAfterStart = adapter.pinnedPortFallback;
      endpointAfterStart = await stat(endpointPath).then(() => true, () => false);
      await adapter.stop();
    }
    assert.deepEqual(calls, [PINNED, 0]);
    assert.equal(portAfterStart, null);
    assert.equal(fallbackAfterStart, null);
    assert.equal(endpointAfterStart, false);
    assert.ok(!states.includes("connected"));
  });

  it("AGE-116: a pinned port that binds publishes no fallback fields", async () => {
    // Bind an ephemeral port for real, but through the pinned-port path.
    const { adapter, logs, endpointPath } = await make({
      listen: (server, _port, host) => listenOnLoopback(server, 0, host),
    });
    await adapter.start();
    try {
      const endpoint = JSON.parse(await readFile(endpointPath, "utf8")) as Record<string, unknown>;
      assert.equal(adapter.pinnedPortFallback, null);
      assert.ok(!("requested_port" in endpoint));
      assert.ok(!("port_fallback_reason" in endpoint));
      assert.equal(logs.length, 0);
    } finally {
      await adapter.stop();
    }
  });

  it("AGE-116: a restart after a fallback that then binds the pinned port clears the fallback", async () => {
    let refuse = true;
    const { adapter, endpointPath } = await make({
      listen: async (server, port, host) => {
        if (port !== 0 && refuse) throw errno("EACCES");
        await listenOnLoopback(server, 0, host);
      },
    });
    await adapter.start();
    assert.ok(adapter.pinnedPortFallback);
    await adapter.stop();
    refuse = false;
    await adapter.start();
    try {
      assert.equal(adapter.pinnedPortFallback, null);
      const endpoint = JSON.parse(await readFile(endpointPath, "utf8")) as Record<string, unknown>;
      assert.ok(!("requested_port" in endpoint));
    } finally {
      await adapter.stop();
    }
  });
});
