'use client'

import { useState, useEffect } from 'react'
import { Header } from './components/header'
import { TournamentCard } from './components/tournament-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Flame, TrendingUp, Users, Zap, Crown, Sword } from 'lucide-react'
import { useSolDuelClient } from '@/hooks/use-sol-duel'
import { useWallet } from '@solana/wallet-adapter-react'
import { PublicKey } from '@solana/web3.js'

interface Tournament {
  id: string
  name: string
  description: string
  entryFee: number
  currentParticipants: number
  maxParticipants: number
  totalPool: number
  status: string
  prizePool: number
  publicKey: PublicKey
}

export default function Home() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTournament, setSelectedTournament] = useState<string | null>(null)
  const [registering, setRegistering] = useState(false)
  const client = useSolDuelClient()
  const wallet = useWallet()

  useEffect(() => {
    const fetchTournaments = async () => {
      if (!client) return

      try {
        const allTournaments = await client.getAllTournaments()
        const formattedTournaments: Tournament[] = allTournaments.map((t) => ({
          id: t.publicKey.toString(),
          name: t.account.name,
          description: t.account.description,
          entryFee: Number(t.account.entryFee) / 1_000_000_000, // Convert lamports to SOL
          currentParticipants: t.account.currentParticipants,
          maxParticipants: t.account.maxParticipants,
          totalPool: Number(t.account.totalPool) / 1_000_000_000, // Convert lamports to SOL
          status: t.account.status,
          prizePool: Number(t.account.totalPool) / 1_000_000_000, // Same as totalPool for now
          publicKey: t.publicKey,
        }))
        setTournaments(formattedTournaments)
      } catch (error) {
        console.error('Failed to fetch tournaments:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTournaments()
  }, [client])

  const handleRegister = async (tournamentId: string) => {
    if (!client || !wallet.connected) {
      alert('Please connect your wallet first')
      return
    }

    setRegistering(true)
    setSelectedTournament(tournamentId)

    try {
      const tournament = tournaments.find(t => t.id === tournamentId)
      if (!tournament) return

      // For now, use SOL as the entry token (native mint)
      const entryTokenMint = new PublicKey('So11111111111111111111111111111111111111112') // SOL mint
      const prediction = Math.floor(Math.random() * 100) + 1 // Random prediction for demo

      await client.registerParticipant(tournament.publicKey, entryTokenMint, prediction)
      alert(`Successfully registered for tournament!`)

      // Refresh tournaments
      const allTournaments = await client.getAllTournaments()
      const formattedTournaments: Tournament[] = allTournaments.map((t) => ({
        id: t.publicKey.toString(),
        name: t.account.name,
        description: t.account.description,
        entryFee: Number(t.account.entryFee) / 1_000_000_000,
        currentParticipants: t.account.currentParticipants,
        maxParticipants: t.account.maxParticipants,
        totalPool: Number(t.account.totalPool) / 1_000_000_000,
        status: t.account.status,
        prizePool: Number(t.account.totalPool) / 1_000_000_000,
        publicKey: t.publicKey,
      }))
      setTournaments(formattedTournaments)
    } catch (error) {
      console.error('Registration failed:', error)
      alert(`Registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setRegistering(false)
      setSelectedTournament(null)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl font-bold text-foreground text-balance">
                Compete for Glory
              </h2>
              <p className="text-xl text-muted-foreground max-w-lg">
                Enter tournaments, predict outcomes, and win real SOL prizes on Solana blockchain. Fair, transparent, and completely decentralized.
              </p>
            </div>

            <div className="flex gap-4">
              <Button size="lg" className="gap-2">
                <Sword className="w-5 h-5" />
                Join Tournament
              </Button>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <div className="text-3xl font-bold text-accent">2.4K</div>
                <p className="text-sm text-muted-foreground">Total Players</p>
              </div>
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="text-3xl font-bold text-accent">150+</div>
                <p className="text-sm text-muted-foreground">Tournaments</p>
              </div>
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                <div className="text-3xl font-bold text-accent">500K</div>
                <p className="text-sm text-muted-foreground">SOL Distributed</p>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="relative h-96 animate-float hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-accent/5 rounded-2xl blur-3xl" />
            <Card className="relative border-accent/30 bg-card/50 backdrop-blur h-full flex items-center justify-center">
              <div className="space-y-6 text-center">
                <Crown className="w-24 h-24 text-accent mx-auto animate-bounce" />
                <h3 className="text-2xl font-bold">Ready to Compete?</h3>
                <p className="text-muted-foreground">Connect your wallet to get started</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h3 className="text-3xl font-bold mb-12 text-center">Why SOL DUEL?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Zap,
              title: 'Lightning Fast',
              description: 'Powered by Solana blockchain for near-instant transactions',
            },
            {
              icon: TrendingUp,
              title: 'Fair & Transparent',
              description: 'VRF randomness ensures every tournament is provably fair',
            },
            {
              icon: Flame,
              title: 'Real Prizes',
              description: 'Win actual SOL tokens from competitive tournaments',
            },
          ].map((feature, idx) => {
            const Icon = feature.icon
            return (
              <Card
                key={idx}
                className="border-border/50 hover:border-accent/50 transition-all hover:shadow-lg hover:shadow-accent/10 group animate-slide-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <CardHeader>
                  <Icon className="w-8 h-8 text-accent mb-4 group-hover:scale-110 transition-transform" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Tournaments Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-12">
          <h3 className="text-3xl font-bold">Active Tournaments</h3>
          <Badge variant="secondary">
            {loading ? 'Loading...' : `${tournaments.length} Available`}
          </Badge>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, idx) => (
              <Card key={idx} className="border-border/50">
                <CardHeader className="pb-3">
                  <div className="h-6 bg-muted rounded animate-pulse mb-2" />
                  <div className="h-4 bg-muted rounded animate-pulse" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                  <div className="h-8 bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : tournaments.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="pt-12 pb-12">
              <div className="text-center space-y-4">
                <Crown className="w-16 h-16 text-muted-foreground mx-auto" />
                <h3 className="text-xl font-semibold">No tournaments available</h3>
                <p className="text-muted-foreground">
                  Check back later for new tournaments or create your own!
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournaments.map((tournament, idx) => (
              <div
                key={tournament.id}
                className="animate-slide-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <TournamentCard
                  {...tournament}
                  isSelected={selectedTournament === tournament.id}
                  isLoading={registering && selectedTournament === tournament.id}
                  onRegister={() => {
                    setSelectedTournament(tournament.id)
                    handleRegister(tournament.id)
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Card className="border-accent/30 bg-gradient-to-r from-accent/10 to-accent/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-transparent blur-3xl" />
          <CardContent className="relative pt-12 pb-12">
            <div className="text-center space-y-6">
              <h3 className="text-3xl font-bold">Ready to Compete?</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Join thousands of players in the most thrilling tournament platform on Solana. 
                Connect your wallet and enter the competition today.
              </p>
              <Button size="lg" className="gap-2">
                <Zap className="w-5 h-5" />
                Start Playing Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4">SOL DUEL</h4>
              <p className="text-sm text-muted-foreground">
                The ultimate tournament platform on Solana blockchain.
              </p>
            </div>
            {[
              { title: 'Product', links: ['Tournaments', 'Leaderboard', 'Docs'] },
              { title: 'Community', links: ['Discord', 'Twitter', 'GitHub'] },
              { title: 'Legal', links: ['Terms', 'Privacy', 'Contact'] },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="font-semibold mb-4">{section.title}</h4>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/50 pt-8 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              © 2026 SOL DUEL. All rights reserved.
            </p>
            <p className="text-muted-foreground">
              Built on Solana with ❤️
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}