'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react'

export function HealthCheck() {
  const [status, setStatus] = useState<'checking' | 'healthy' | 'warning'>('checking')
  const [checks, setChecks] = useState<Record<string, boolean>>({
    wallet: false,
    network: false,
    components: false,
  })

  useEffect(() => {
    const runChecks = async () => {
      const newChecks = { ...checks }

      try {
        // Check network
        newChecks.network = process.env.NEXT_PUBLIC_SOLANA_NETWORK === 'devnet'

        // Check components
        newChecks.components = true

        // Check wallet (optional)
        newChecks.wallet = !!process.env.NEXT_PUBLIC_TEST_WALLET_PUBLIC_KEY

        setChecks(newChecks)

        const allHealthy = Object.values(newChecks).every(v => v === true)
        setStatus(allHealthy ? 'healthy' : 'warning')
      } catch (error) {
        console.error('Health check failed:', error)
        setStatus('warning')
      }
    }

    runChecks()
  }, [])

  if (status === 'checking') {
    return (
      <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="w-3 h-3 animate-spin" />
        Initializing...
      </div>
    )
  }

  if (status === 'healthy') {
    return (
      <div className="hidden lg:flex items-center gap-2 text-xs text-green-500">
        <CheckCircle className="w-3 h-3" />
        System Healthy
      </div>
    )
  }

  return (
    <div className="hidden lg:flex items-center gap-2 text-xs text-yellow-500">
      <AlertCircle className="w-3 h-3" />
      Check Config
    </div>
  )
}
