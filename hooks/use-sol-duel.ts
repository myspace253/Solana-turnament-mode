'use client'

import { useMemo } from 'react'
import { useWallet, useConnection } from '@solana/wallet-adapter-react'
import { SolDuelClient } from '@/sdk/client'
import { Keypair } from '@solana/web3.js'

export function useSolDuelClient() {
  const { connection } = useConnection()
  const wallet = useWallet()

  const client = useMemo(() => {
    // Create a dummy wallet for read-only operations when no wallet is connected
    const dummyWallet = {
      publicKey: Keypair.generate().publicKey,
      signTransaction: async () => { throw new Error('No wallet connected') },
      signAllTransactions: async () => { throw new Error('No wallet connected') },
    }

    const activeWallet = wallet.publicKey && wallet.signer ? {
      publicKey: wallet.publicKey,
      signTransaction: wallet.signTransaction,
      signAllTransactions: wallet.signAllTransactions,
    } : dummyWallet

    return new SolDuelClient(connection, activeWallet as any)
  }, [connection, wallet])

  return client
}