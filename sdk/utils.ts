import { PublicKey, Connection } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";

/**
 * Generate a random seed for tournaments
 */
export function generateRandomSeed(): Buffer {
  return Buffer.alloc(32, Math.random() * 256);
}

/**
 * Parse tournament status
 */
export function parseTournamentStatus(status: any): string {
  if (typeof status === "string") return status;
  if (status.initialized) return "Initialized";
  if (status.active) return "Active";
  if (status.randomnessRequested) return "RandomnessRequested";
  if (status.resolving) return "Resolving";
  if (status.resolved) return "Resolved";
  if (status.closed) return "Closed";
  return "Unknown";
}

/**
 * Calculate winner index from randomness
 */
export function getWinnerIndex(randomness: Buffer, participantCount: number): number {
  if (participantCount === 0) return 0;

  const hash = randomness.readUInt32LE(0);
  return hash % participantCount;
}

/**
 * Calculate prize amount
 */
export function calculatePrize(
  totalPool: number,
  percentage: number,
): number {
  return Math.floor((totalPool * percentage) / 10000);
}

/**
 * Format token amount with decimals
 */
export function formatTokenAmount(amount: number, decimals: number = 6): string {
  return (amount / Math.pow(10, decimals)).toFixed(2);
}

/**
 * Convert human-readable amount to token lamports
 */
export function toTokenLamports(amount: number, decimals: number = 6): number {
  return Math.floor(amount * Math.pow(10, decimals));
}

/**
 * Wait for transaction confirmation
 */
export async function waitForTransactionConfirmation(
  connection: Connection,
  txHash: string,
  maxRetries: number = 30,
): Promise<boolean> {
  for (let i = 0; i < maxRetries; i++) {
    const status = await connection.getSignatureStatus(txHash);
    if (status.value?.confirmationStatus === "confirmed" ||
        status.value?.confirmationStatus === "finalized") {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

/**
 * Calculate tournament rounds needed
 */
export function calculateRounds(participantCount: number): number {
  if (participantCount <= 1) return 0;

  let rounds = 0;
  let remaining = participantCount;

  while (remaining > 1) {
    remaining = Math.ceil(remaining / 2);
    rounds += 1;
  }

  return rounds;
}

/**
 * Generate bracket structure
 */
export interface BracketNode {
  match_id: number;
  round: number;
  player1?: PublicKey;
  player2?: PublicKey;
  winner?: PublicKey;
}

export function generateBracketStructure(participantCount: number): BracketNode[] {
  const bracket: BracketNode[] = [];
  let matchId = 0;

  // First round matches
  for (let i = 0; i < participantCount; i += 2) {
    bracket.push({
      match_id: matchId,
      round: 1,
    });
    matchId++;
  }

  // Subsequent rounds
  let currentRound = 2;
  let matchesInCurrentRound = Math.ceil(participantCount / 2) / 2;

  while (matchesInCurrentRound > 0) {
    for (let i = 0; i < matchesInCurrentRound; i++) {
      bracket.push({
        match_id: matchId,
        round: currentRound,
      });
      matchId++;
    }

    currentRound++;
    matchesInCurrentRound = Math.ceil(matchesInCurrentRound / 2);
  }

  return bracket;
}

/**
 * Verify tournament state transitions
 */
export interface TournamentStateTransition {
  from: string;
  to: string;
}

const VALID_TRANSITIONS: Record<string, string[]> = {
  Initialized: ["Active", "Closed"],
  Active: ["RandomnessRequested", "Closed"],
  RandomnessRequested: ["Resolving"],
  Resolving: ["Resolved"],
  Resolved: ["Closed"],
  Closed: [],
};

export function isValidStateTransition(from: string, to: string): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Calculate escrow account seed
 */
export async function getEscrowAccountAddress(
  tournamentAddress: PublicKey,
  programId: PublicKey,
): Promise<[PublicKey, number]> {
  return PublicKey.findProgramAddress(
    [Buffer.from("escrow"), tournamentAddress.toBuffer()],
    programId,
  );
}

/**
 * Calculate participant account seed
 */
export async function getParticipantAccountAddress(
  tournamentAddress: PublicKey,
  userAddress: PublicKey,
  programId: PublicKey,
): Promise<[PublicKey, number]> {
  return PublicKey.findProgramAddress(
    [
      Buffer.from("participant"),
      tournamentAddress.toBuffer(),
      userAddress.toBuffer(),
    ],
    programId,
  );
}
