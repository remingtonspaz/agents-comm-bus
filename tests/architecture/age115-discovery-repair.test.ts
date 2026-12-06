import assert from "node:assert/strict";
import { after, test } from "node:test";
import fs from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import path from "node:path";
import { ensureDaemon } from "../../core-daemon/bootstrap/ensure-daemon.js";
import { claimDiscovery, readDiscoveryClaim, repairDiscoveryFiles, type DiscoveryClaim } from "../../core-daemon/bootstrap/discovery-claim.js";
import { withDiscoveryGuard } from "../../core-daemon/bootstrap/discovery-guard.js";
import { runDaemonPidWatchdogTick } from "../../core-daemon/bootstrap/pid-watchdog.js";
import { IPC_PROTOCOL_VERSION } from "../../core-daemon/config.js";
import { startIpcServer } from "../../core-daemon/ipc/server.js";
import { probeDaemon } from "../../core-daemon/bootstrap/handshake.js";
import { daemonStatus } from "../../core-daemon/cli/status.js";

const roots: string[] = [];
async function root() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "age115-"));
  roots.push(dir);
  return dir;
}
after(async () => { for (const dir of roots) await fs.rm(dir, { recursive: true, force: true }); });
function hello(stateRoot: string) {
  return { type: "daemon.hello" as const, daemonName: "agents-comm-bus", daemonVersion: "test", protocolVersion: IPC_PROTOCOL_VERSION, metadata: { pid: process.pid, stateRoot } };
}
async function seed(dir: string, port = 41234): Promise<DiscoveryClaim> {
  const result = await claimDiscovery({ stateRoot: dir, discoveryRoot: dir, pid: process.pid, port });
  assert.ok(result.ok);
  return result.claim;
}

test("AGE-115: refused legacy probe cannot unlink a replacement published at the final rm boundary", async (t) => {
  const dir = await root();
  const portFile = path.join(dir, "port");
  await fs.writeFile(portFile, "41001\n");
  let replacement: Promise<unknown> | undefined;
  let intercepted = false;
  const originalRm = fs.rm;
  t.mock.method(fs, "rm", async (...args: Parameters<typeof fs.rm>) => {
    if (String(args[0]) === portFile && !intercepted) {
      intercepted = true;
      const guarded = await fs.readFile(path.join(dir, "owner.lock"), "utf8").then(() => true, () => false);
      replacement = claimDiscovery({ stateRoot: dir, discoveryRoot: dir, pid: process.pid, port: 41002,
        probeDaemon: async () => { throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" }); } });
      // Force the original check/rm race: an unguarded writer can finish before unlink.
      // With the fix, the writer waits for cleanup to release owner.lock.
      if (!guarded) await replacement;
    }
    return originalRm(...args);
  });
  syncBuiltinESMExports();
  try {
    const result = await ensureDaemon({ stateRoot: dir, discoveryRoot: dir, env: {}, timeoutMs: 3000, retryMs: 20,
      // The legacy file can be gone briefly before the queued writer publishes
      // owner.json. A bootstrap attempt in that window is legitimate; complete
      // that injected attempt by waiting for our competing publisher.
      spawnDaemon: async () => { assert.ok(replacement); await replacement; },
      probeDaemon: async port => {
        if (port === 41001) throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" });
        return hello(dir);
      },
    });
    await replacement;
    assert.ok(intercepted, "exercise actual cleanup unlink");
    assert.equal(result.port, 41002);
    assert.equal((await fs.readFile(portFile, "utf8")).trim(), "41002");
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
    await replacement;
  }
});

test("AGE-115: new owner appearing during a refused legacy probe is preserved", async () => {
  const dir = await root();
  await fs.writeFile(path.join(dir, "port"), "41001\n");
  let replaced = false;
  const result = await ensureDaemon({ stateRoot: dir, discoveryRoot: dir, env: {}, timeoutMs: 3000,
    spawnDaemon: () => assert.fail("must reuse"),
    probeDaemon: async () => {
      if (!replaced) {
        replaced = true;
        await fs.rm(path.join(dir, "port"));
        await seed(dir, 41002);
        throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" });
      }
      return hello(dir);
    },
  });
  assert.equal(result.port, 41002);
  assert.equal((await fs.readFile(path.join(dir, "port"), "utf8")).trim(), "41002");
});

test("AGE-115: watchdog repairs missing and wrong mirrors without changing the owner or healthy mirrors", async () => {
  const dir = await root();
  const owner = await seed(dir);
  const ownerBefore = await fs.readFile(path.join(dir, "owner.json"), "utf8");
  const options = { stateRoot: dir, discoveryRoot: dir, pidFile: path.join(dir, "daemon.pid"), port: owner.port,
    selfStartedAt: owner.startedAt, stopDaemon: () => assert.fail("must not retire"), exitProcess: () => assert.fail("must not exit") };
  for (const value of [undefined, "bad\n", "45678\n"]) {
    for (const name of ["port", "daemon.pid"]) {
      if (value === undefined) await fs.rm(path.join(dir, name));
      else await fs.writeFile(path.join(dir, name), value);
    }
    assert.equal((await runDaemonPidWatchdogTick(options)).status, "current");
    assert.equal((await fs.readFile(path.join(dir, "port"), "utf8")).trim(), String(owner.port));
    assert.equal((await fs.readFile(path.join(dir, "daemon.pid"), "utf8")).trim(), String(process.pid));
    assert.equal(await fs.readFile(path.join(dir, "owner.json"), "utf8"), ownerBefore);
  }
  const before = await Promise.all(["port", "daemon.pid"].map(name => fs.stat(path.join(dir, name))));
  await runDaemonPidWatchdogTick(options);
  const after = await Promise.all(["port", "daemon.pid"].map(name => fs.stat(path.join(dir, name))));
  assert.deepEqual(after.map(x => x.mtimeMs), before.map(x => x.mtimeMs));
});

test("AGE-115: repair waiting for the guard never overwrites a successor claim", async () => {
  const dir = await root();
  const owner = await seed(dir);
  let repair: Promise<void> | undefined;
  await withDiscoveryGuard(dir, { pid: process.pid, startedAt: null }, async () => {
    repair = repairDiscoveryFiles({ stateRoot: dir, discoveryRoot: dir, expectedClaim: owner });
    const successor = { ...owner, port: 43210, nonce: "successor" };
    await fs.writeFile(path.join(dir, "owner.json"), JSON.stringify(successor));
    await fs.writeFile(path.join(dir, "port"), "43210\n");
    await fs.writeFile(path.join(dir, "daemon.pid"), "98765\n");
  });
  await repair;
  assert.equal((await readDiscoveryClaim(dir))?.nonce, "successor");
  assert.equal((await fs.readFile(path.join(dir, "port"), "utf8")).trim(), "43210");
  assert.equal((await fs.readFile(path.join(dir, "daemon.pid"), "utf8")).trim(), "98765");
});

test("AGE-115: live IPC remains discoverable without port; watchdog restores it and CLI reports up", async () => {
  const dir = await root();
  const server = await startIpcServer({ metadata: { pid: process.pid, stateRoot: dir }, onRequest: async () => ({}) });
  try {
    const owner = await seed(dir, server.port);
    await fs.rm(path.join(dir, "port"));
    const reused = await ensureDaemon({ stateRoot: dir, discoveryRoot: dir, env: {}, timeoutMs: 3000,
      spawnDaemon: () => assert.fail("healthy owner must not spawn"),
      probeDaemon: port => probeDaemon({ port, clientVersion: "age115", timeoutMs: 1000 }),
    });
    assert.equal(reused.spawned, false);
    assert.equal(reused.port, server.port);
    assert.equal((await daemonStatus({ stateRoot: dir, discoveryRoot: dir })).daemon.reachable, true);
    await runDaemonPidWatchdogTick({ stateRoot: dir, discoveryRoot: dir, pidFile: path.join(dir, "daemon.pid"), port: server.port, selfStartedAt: owner.startedAt });
    assert.equal((await fs.readFile(path.join(dir, "port"), "utf8")).trim(), String(server.port));
    await fs.writeFile(path.join(dir, "port"), "1\n");
    assert.equal((await daemonStatus({ stateRoot: dir, discoveryRoot: dir })).daemon.port, server.port);
  } finally { await server.close(); }
});

test("AGE-115: CLI refuses owner handshakes from another state root", async () => {
  const dir = await root();
  const server = await startIpcServer({ metadata: { pid: process.pid, stateRoot: path.join(dir, "foreign") } });
  try {
    await seed(dir, server.port);
    await fs.rm(path.join(dir, "port"));
    const status = await daemonStatus({ stateRoot: dir, discoveryRoot: dir });
    assert.equal(status.daemon.reachable, false);
    assert.match(status.daemon.reason!, /does not match/);
  } finally { await server.close(); }
});
