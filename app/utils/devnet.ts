/**
 * Devnet Utilities for SOL DUEL
 * Helper functions for Solana Devnet testing
 */

export const DEVNET_CONFIG = {
  network: 'devnet',
  rpcUrl: 'https://api.devnet.solana.com',
  wsUrl: 'wss://api.devnet.solana.com',
  explorerUrl: 'https://explorer.solana.com',
  faucetUrl: 'https://faucet.solana.com/',
}

/**
 * Get Solana Explorer URL for an address or transaction
 */
export function getExplorerUrl(
  address: string,
  type: 'address' | 'tx' = 'address'
): string {
  return `${DEVNET_CONFIG.explorerUrl}/${type}/${address}?cluster=devnet`
}

/**
 * Format lamports to SOL
 */
export function lamportsToSol(lamports: number): number {
  return lamports / 1_000_000_000
}

/**
 * Format SOL to lamports
 */
export function solToLamports(sol: number): number {
  return Math.floor(sol * 1_000_000_000)
}

/**
 * Shorten wallet address for display
 */
export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`
}

/**
 * Parse private key from .env.local format
 */
export function parsePrivateKey(keyString: string): Uint8Array {
  try {
    // Try parsing as JSON array [123, 45, 67, ...]
    const array = JSON.parse(keyString)
    if (Array.isArray(array)) {
      return new Uint8Array(array)
    }
  } catch {
    // Not JSON array format
  }

  // Could add base58 parsing here if needed
  throw new Error('Invalid private key format. Expected JSON array format from keypair file.')
}

/**
 * Get devnet wallet from environment
 */
export function getDevnetWallet() {
  const secretKey = process.env.TEST_WALLET_SECRET_KEY
  const publicKey = process.env.NEXT_PUBLIC_TEST_WALLET_PUBLIC_KEY

  if (!secretKey || !publicKey) {
    return null
  }

  try {
    const keypair = parsePrivateKey(secretKey)
    return {
      keypair,
      publicKey,
    }
  } catch (error) {
    console.error('Failed to parse devnet wallet:', error)
    return null
  }
}

/**
 * Check if connected to devnet
 */
export function isDevnet(): boolean {
  return process.env.NEXT_PUBLIC_SOLANA_NETWORK === 'devnet'
}

/**
 * Get program ID from environment
 */
export function getProgramId(): string {
  const programId = process.env.NEXT_PUBLIC_PROGRAM_ID
  if (!programId) {
    throw new Error('NEXT_PUBLIC_PROGRAM_ID not configured in .env.local')
  }
  return programId
}

/**
 * Mock tournament for testing without blockchain interaction
 */
export interface MockTournament {
  id: string
  name: string
  status: 'Active' | 'RandomnessRequested' | 'Resolved' | 'Closed'
  participants: number
  prizePool: number
  entryFee: number
}

export const MOCK_TOURNAMENTS: MockTournament[] = [
  {
    id: 'sol-duel-1',
    name: 'Spring Championship 2026',
    status: 'Active',
    participants: 7,
    prizePool: 400,
    entryFee: 10,
  },
  {
    id: 'sol-duel-2',
    name: 'Quick Fire Qualifier',
    status: 'Active',
    participants: 12,
    prizePool: 100,
    entryFee: 2,
  },
  {
    id: 'sol-duel-3',
    name: 'Elite Pro League',
    status: 'RandomnessRequested',
    participants: 4,
    prizePool: 1000,
    entryFee: 50,
  },
]
