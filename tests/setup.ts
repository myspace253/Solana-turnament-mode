import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolDuel } from "../target/types/sol_duel";
import {
  PublicKey,
  Keypair,
  LAMPORTS_PER_SOL,
  SystemProgram,
} from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";

export async function initializeTest() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.SolDuel as Program<SolDuel>;
  const connection = provider.connection;
  const wallet = provider.wallet as anchor.Wallet;
  const payer = wallet.payer;

  // Create a test token mint for tournaments
  const testMint = await createMint(
    connection,
    payer,
    payer.publicKey,
    payer.publicKey,
    6,
  );

  // Fund test accounts with SOL for transaction fees
  const testUser1 = Keypair.generate();
  const testUser2 = Keypair.generate();
  const testUser3 = Keypair.generate();

  await connection.requestAirdrop(testUser1.publicKey, 10 * LAMPORTS_PER_SOL);
  await connection.requestAirdrop(testUser2.publicKey, 10 * LAMPORTS_PER_SOL);
  await connection.requestAirdrop(testUser3.publicKey, 10 * LAMPORTS_PER_SOL);

  // Wait for airdrop to confirm
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Create token accounts for each user
  const user1TokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    testMint,
    testUser1.publicKey,
  );

  const user2TokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    testMint,
    testUser2.publicKey,
  );

  const user3TokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    testMint,
    testUser3.publicKey,
  );

  // Mint test tokens to users (1M tokens each, 6 decimals)
  const mintAmount = 1_000_000 * 10 ** 6;

  await mintTo(
    connection,
    payer,
    testMint,
    user1TokenAccount.address,
    payer,
    mintAmount,
  );

  await mintTo(
    connection,
    payer,
    testMint,
    user2TokenAccount.address,
    payer,
    mintAmount,
  );

  await mintTo(
    connection,
    payer,
    testMint,
    user3TokenAccount.address,
    payer,
    mintAmount,
  );

  return {
    program,
    connection,
    payer,
    wallet: wallet.publicKey,
    testMint,
    testUsers: [testUser1, testUser2, testUser3],
    testUserAccounts: [user1TokenAccount, user2TokenAccount, user3TokenAccount],
  };
}

export async function findProgramDerivedAddress(
  programId: PublicKey,
  seeds: Buffer[],
): Promise<[PublicKey, number]> {
  return PublicKey.findProgramAddress(seeds, programId);
}

export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
