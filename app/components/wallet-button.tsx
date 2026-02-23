'use client'

import dynamic from 'next/dynamic'
import { useWallet } from '@solana/wallet-adapter-react'

// Dynamically import WalletMultiButton to avoid SSR issues
const WalletMultiButton = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then(mod => mod.WalletMultiButton),
  { ssr: false }
)

export function WalletButton() {
  const { connected, publicKey } = useWallet()

  return (
    <WalletMultiButton className="bg-accent hover:bg-accent/90 text-accent-foreground font-medium px-4 py-2 rounded-md transition-colors" />
  )
}
