import type { DaemonHello } from "../ipc/protocol.js";
export interface DiscoveryClaim {
    pid: number;
    port: number;
    stateRoot: string;
    startedAt: number | null;
    protocolVersion: string;
    nonce?: string;
}
export type ClaimDiscoveryResult = {
    ok: true;
    claim: DiscoveryClaim;
} | {
    ok: false;
    reason: "incumbent";
    winner: DiscoveryClaim;
} | {
    ok: false;
    reason: "incumbent_busy";
    incumbent: DiscoveryClaim;
} | {
    ok: false;
    reason: "guard_contended";
};
export declare class DiscoveryClaimLostError extends Error {
    readonly winner: DiscoveryClaim;
    constructor(winner: DiscoveryClaim);
}
export interface ClaimDiscoveryInput {
    stateRoot: string;
    discoveryRoot?: string;
    pid?: number;
    port: number;
    startedAt?: number | null;
    protocolVersion?: string;
    isPidAlive?: (pid: number) => boolean;
    probeDaemon?: (port: number) => Promise<DaemonHello>;
    /** When set, stale/foreign replacement audits are written here. */
    auditStateRoot?: string;
    /** Invoked immediately before the owner.json publish step (inside the guard). */
    beforePublish?: () => Promise<void>;
    guardTimeoutMs?: number;
    /** Test hook: invoked after a dead guard is verified and before reclaim-lock acquisition. */
    beforeReclaim?: () => Promise<void>;
    /** Test hook: invoked after validating a dead reclaim token and before reclaim2 acquisition. */
    beforeReclaim2?: () => Promise<void>;
    /** Test hook: invoked after the reclaim lock is held and before quarantining the main guard. */
    beforeQuarantine?: () => Promise<void>;
    /** Injectable clock for guard temp-file names (tests). */
    now?: () => number;
}
export interface WriteDaemonDiscoveryFilesInput {
    stateRoot?: string;
    discoveryRoot?: string;
    pid?: number;
    port: number;
    startedAt?: number | null;
    isPidAlive?: (pid: number) => boolean;
    probeDaemon?: (port: number) => Promise<DaemonHello>;
}
export declare function discoveryOwnerFile(discoveryRoot: string): string;
export declare function readDiscoveryClaim(discoveryRoot: string): Promise<DiscoveryClaim | undefined>;
export declare function readDiscoveryClaimRaw(discoveryRoot: string): Promise<{
    raw: string;
    claim: DiscoveryClaim;
} | undefined>;
export declare function parseDiscoveryClaim(raw: string): DiscoveryClaim | undefined;
export declare function discoveryClaimIdentityMatches(claim: DiscoveryClaim, selfPid: number, selfStartedAt: number | null): boolean;
export declare function claimDiscovery(input: ClaimDiscoveryInput): Promise<ClaimDiscoveryResult>;
/** Repair legacy mirrors only while the exact observed owner still holds the slot. */
export declare function repairDiscoveryFiles(input: {
    stateRoot: string;
    discoveryRoot: string;
    expectedClaim: DiscoveryClaim;
}): Promise<void>;
export declare function writeDaemonDiscoveryFiles(input: WriteDaemonDiscoveryFilesInput): Promise<void>;
//# sourceMappingURL=discovery-claim.d.ts.map