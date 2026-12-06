import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtemp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import {
  DAEMON_CHILD_ENV,
  buildDaemonSpawnPlan,
  ensureDaemon,
} from "../../core-daemon/bootstrap/ensure-daemon.js";
import { DAEMON_NODE_ENV, resolveDaemonNodeBinary } from "../../core-daemon/bootstrap/node-binary.js";
import { resolveDiscoveryPaths, resolveStatePaths } from "../../core-daemon/paths.js";
import type { DaemonHello } from "../../core-daemon/ipc/protocol.js";
import { IPC_PROTOCOL_VERSION } from "../../core-daemon/config.js";

// These tests never start a real daemon: every ensureDaemon call injects
// spawnDaemon/probeDaemon and pins BOTH roots to a temp directory.

const NODE_NAME = process.platform === "win32" ? "node.exe" : "node";
const HOST_BINARY = process.platform === "win32" ? "C:\\hosts\\omp.exe" : "/opt/hosts/omp";
const PATH_SEP = process.platform === "win32" ? ";" : ":";

const roots: string[] = [];
async function tempRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "age114-"));
  roots.push(root);
  return root;
}
after(async () => {
  for (const root of roots) await rm(root, { recursive: true, force: true });
});

async function dirWithFakeNode(): Promise<{ dir: string; node: string }> {
  const dir = path.join(await tempRoot(), "bin");
  await mkdir(dir, { recursive: true });
  const node = path.join(dir, NODE_NAME);
  await writeFile(node, "");
  return { dir, node };
}

function hello(stateRoot: string): DaemonHello {
  return {
    type: "daemon.hello",
    daemonName: "agents-comm-bus",
    daemonVersion: "0.0.0-test",
    protocolVersion: IPC_PROTOCOL_VERSION,
    metadata: { pid: 12345, stateRoot },
  };
}

test("AGE-114: a node execPath is used unchanged", () => {
  for (const execPath of [process.execPath, path.join("some", "dir", NODE_NAME)]) {
    assert.equal(resolveDaemonNodeBinary({ execPath, env: {} }), execPath);
  }
});

test("AGE-114: a non-node host binary resolves node from PATH, never the host", async () => {
  const { dir, node } = await dirWithFakeNode();
  const emptyDir = path.join(await tempRoot(), "empty");
  await mkdir(emptyDir);
  // Windows spells the variable `Path`; the lookup must not depend on case.
  const pathKey = process.platform === "win32" ? "Path" : "PATH";
  const env = { [pathKey]: [emptyDir, dir].join(PATH_SEP) };
  assert.equal(resolveDaemonNodeBinary({ execPath: HOST_BINARY, env }), node);
});

test("AGE-114: a directory named like node on PATH is not accepted", async () => {
  const dir = path.join(await tempRoot(), "bin");
  await mkdir(path.join(dir, NODE_NAME), { recursive: true });
  assert.throws(() => resolveDaemonNodeBinary({ execPath: HOST_BINARY, env: { PATH: dir, Path: dir } }));
});

test("AGE-114: the explicit override wins over execPath and PATH", async () => {
  const { dir } = await dirWithFakeNode();
  const override = path.join("custom", "runtime", NODE_NAME);
  for (const execPath of [process.execPath, HOST_BINARY]) {
    assert.equal(
      resolveDaemonNodeBinary({ execPath, env: { [DAEMON_NODE_ENV]: override, PATH: dir, Path: dir } }),
      override,
    );
  }
});

test("AGE-114: a non-node host with no node on PATH is refused with an actionable error", () => {
  for (const env of [{}, { PATH: "", Path: "" }]) {
    assert.throws(
      () => resolveDaemonNodeBinary({ execPath: HOST_BINARY, env }),
      (error: Error) => error.message.includes(HOST_BINARY) && error.message.includes(DAEMON_NODE_ENV),
    );
  }
});

test("AGE-114: the spawn plan for a non-node host runs node, hidden, with the child marker", async () => {
  const root = await tempRoot();
  const { dir, node } = await dirWithFakeNode();
  const paths = resolveStatePaths({ stateRoot: root });
  const discoveryPaths = resolveDiscoveryPaths({ stateRoot: root, discoveryRoot: root });
  const plan = buildDaemonSpawnPlan(paths, discoveryPaths, { PATH: dir, Path: dir }, HOST_BINARY);

  assert.equal(plan.command, node);
  assert.notEqual(plan.command, HOST_BINARY);
  assert.deepEqual(plan.args, [path.join(paths.root, "bin", "daemon.js"), "serve"]);
  assert.equal(plan.options.detached, true);
  assert.equal(plan.options.windowsHide, true);
  assert.equal(plan.options.env[DAEMON_CHILD_ENV], "1");
  assert.equal(plan.options.env.AGENTS_COMM_BUS_STATE_ROOT, paths.root);
  assert.equal(plan.options.env.AGENTS_COMM_BUS_DISCOVERY_ROOT, discoveryPaths.root);
});

test("AGE-114: the spawn plan refuses a non-node host when no node can be found", async () => {
  const root = await tempRoot();
  const paths = resolveStatePaths({ stateRoot: root });
  const discoveryPaths = resolveDiscoveryPaths({ stateRoot: root, discoveryRoot: root });
  assert.throws(() => buildDaemonSpawnPlan(paths, discoveryPaths, {}, HOST_BINARY), /non-node host binary/);
});

test("AGE-114: a process with the daemon-child marker never spawns a daemon", async () => {
  const root = await tempRoot();
  let spawns = 0;
  await assert.rejects(
    ensureDaemon({
      stateRoot: root,
      discoveryRoot: root,
      env: { [DAEMON_CHILD_ENV]: "1" },
      timeoutMs: 2_000,
      retryMs: 20,
      log: () => {},
      spawnDaemon: () => { spawns += 1; },
      probeDaemon: async () => { throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" }); },
    }),
    /recursive spawn guard/,
  );
  assert.equal(spawns, 0);
  // The guard throws inside the spawn-lock block; the lock must not leak.
  assert.equal((await readdir(root)).includes(".spawn.lock"), false);
});

test("AGE-114 control: the same setup without the marker does spawn", async () => {
  const root = await tempRoot();
  let spawns = 0;
  await assert.rejects(
    ensureDaemon({
      stateRoot: root,
      discoveryRoot: root,
      env: {},
      timeoutMs: 400,
      retryMs: 20,
      log: () => {},
      spawnDaemon: () => { spawns += 1; },
      probeDaemon: async () => { throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" }); },
    }),
    (error: Error) => !/recursive spawn guard/.test(error.message),
  );
  assert.ok(spawns >= 1, `expected at least one spawn, saw ${spawns}`);
});

test("AGE-114: a process with the marker still reuses a running daemon", async () => {
  const root = await tempRoot();
  await writeFile(path.join(root, "port"), "41234");
  let spawns = 0;
  const result = await ensureDaemon({
    stateRoot: root,
    discoveryRoot: root,
    env: { [DAEMON_CHILD_ENV]: "1" },
    timeoutMs: 2_000,
    retryMs: 20,
    log: () => {},
    spawnDaemon: () => { spawns += 1; },
    probeDaemon: async () => hello(root),
  });
  assert.equal(result.spawned, false);
  assert.equal(result.port, 41234);
  assert.equal(spawns, 0);
});
