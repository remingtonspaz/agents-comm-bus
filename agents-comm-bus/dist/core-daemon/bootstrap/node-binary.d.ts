/** Explicit override for the node binary that runs the daemon (AGE-114). */
export declare const DAEMON_NODE_ENV = "AGENTS_COMM_BUS_NODE";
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
export declare function resolveDaemonNodeBinary(input: ResolveDaemonNodeBinaryInput): string;
//# sourceMappingURL=node-binary.d.ts.map