import { statSync } from "node:fs";
import path from "node:path";

/** Explicit override for the node binary that runs the daemon (AGE-114). */
export const DAEMON_NODE_ENV = "AGENTS_COMM_BUS_NODE";

export interface ResolveDaemonNodeBinaryInput {
  execPath: string;
  env: NodeJS.ProcessEnv;
  platform?: NodeJS.Platform;
}

/**
 * AGE-114: the daemon must run under node. `process.execPath` is only node when
 * the host is node; under a compiled agent host (omp, bun-compiled binaries) it
 * is the host binary, which treats `daemon.js serve` as a prompt and starts a
 * full agent session that re-enters ensureDaemon.
 *
 * Order: explicit override, then a node execPath, then a PATH search. The PATH
 * search uses fs only: a `where`/`which` child would open a console window on
 * Windows and is one more process to misspawn.
 */
export function resolveDaemonNodeBinary(input: ResolveDaemonNodeBinaryInput): string {
  const platform = input.platform ?? process.platform;
  const pathApi = platform === "win32" ? path.win32 : path.posix;

  const override = input.env[DAEMON_NODE_ENV]?.trim();
  if (override) return override;

  const base = pathApi.basename(input.execPath).toLowerCase();
  if (base === "node" || base === "node.exe") return input.execPath;

  const binaryName = platform === "win32" ? "node.exe" : "node";
  for (const dir of pathDirectories(input.env, platform)) {
    const candidate = pathApi.join(dir, binaryName);
    if (isFile(candidate)) return candidate;
  }

  throw new Error(
    `agents-comm-bus: refusing to start the daemon with non-node host binary ${input.execPath}; ` +
      `no ${binaryName} was found on PATH. Install node or set ${DAEMON_NODE_ENV} to a node binary.`,
  );
}

function pathDirectories(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string[] {
  // A plain env object is case-sensitive, but Windows names the variable `Path`.
  const key = platform === "win32"
    ? Object.keys(env).find((name) => name.toLowerCase() === "path")
    : "PATH";
  const raw = key === undefined ? undefined : env[key];
  if (!raw) return [];
  return raw
    .split(platform === "win32" ? ";" : ":")
    .map((dir) => dir.trim().replace(/^"(.*)"$/, "$1"))
    .filter((dir) => dir.length > 0);
}

function isFile(candidate: string): boolean {
  try {
    return statSync(candidate).isFile();
  } catch {
    return false;
  }
}
