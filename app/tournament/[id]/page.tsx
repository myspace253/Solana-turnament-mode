'use client'

import { Header } from '@/app/components/header'
import { TournamentBracket } from '@/app/components/tournament-bracket'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Trophy,
  Users,
  Coins,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSolDuelClient } from '@/hooks/use-sol-duel'
import { PublicKey } from '@solana/web3.js'

interface Tournament {
  id: string
  name: string
  description: string
  createdAt: string
  entryFee: number
  currentParticipants: number
  maxParticipants: number
  totalPool: number
  status: string
  participants: Participant[]
  publicKey: PublicKey
}

interface Participant {
  id: string
  address: string
  prediction: number
}

export default function TournamentDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const client = useSolDuelClient()

  useEffect(() => {
    const fetchTournament = async () => {
      if (!client) return

      try {
        const tournamentPda = new PublicKey(params.id)
        const tournamentData = await client.getTournament(tournamentPda)
        const participants = await client.getTournamentParticipants(tournamentPda)

        const formattedParticipants: Participant[] = participants.map((p, idx) => ({
          id: (idx + 1).toString(),
          address: p.user.toString().slice(0, 8) + '...' + p.user.toString().slice(-8),
          prediction: p.prediction,
        }))

        setTournament({
          id: params.id,
          name: tournamentData.name,
          description: tournamentData.description,
          createdAt: new Date().toISOString().split('T')[0], // Placeholder
          entryFee: Number(tournamentData.entryFee) / 1_000_000_000,
          currentParticipants: tournamentData.currentParticipants,
          maxParticipants: tournamentData.maxParticipants,
          totalPool: Number(tournamentData.totalPool) / 1_000_000_000,
          status: tournamentData.status,
          participants: formattedParticipants,
          publicKey: tournamentPda,
        })
      } catch (error) {
        console.error('Failed to fetch tournament:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTournament()
  }, [client, params.id])

  const handleRegister = async () => {
    if (!client || !tournament) {
      alert('Please connect your wallet first')
      return
    }

    setRegistering(true)

    try {
      // For now, use SOL as the entry token (native mint)
      const entryTokenMint = new PublicKey('So11111111111111111111111111111111111111112') // SOL mint
      const prediction = Math.floor(Math.random() * 100) + 1 // Random prediction for demo

      await client.registerParticipant(tournament.publicKey, entryTokenMint, prediction)
      alert(`Successfully registered for tournament!`)

      // Refresh tournament data
      const tournamentData = await client.getTournament(tournament.publicKey)
      const participants = await client.getTournamentParticipants(tournament.publicKey)

      const formattedParticipants: Participant[] = participants.map((p, idx) => ({
        id: (idx + 1).toString(),
        address: p.user.toString().slice(0, 8) + '...' + p.user.toString().slice(-8),
        prediction: p.prediction,
      }))

      setTournament(prev => prev ? {
        ...prev,
        currentParticipants: tournamentData.currentParticipants,
        totalPool: Number(tournamentData.totalPool) / 1_000_000_000,
        participants: formattedParticipants,
      } : null)
    } catch (error) {
      console.error('Registration failed:', error)
      alert(`Registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-32 mb-8" />
            <Card className="border-border/50">
              <CardHeader>
                <div className="h-8 bg-muted rounded w-64 mb-2" />
                <div className="h-4 bg-muted rounded w-96" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted rounded" />
                  ))}
                </div>
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold">Tournament not found</h1>
            <Link href="/">
              <Button>Back to Tournaments</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    Active: 'bg-accent text-accent-foreground',
    Initialized: 'bg-muted text-muted-foreground',
    RandomnessRequested: 'bg-blue-600 text-white',
    Resolved: 'bg-green-600 text-white',
    Closed: 'bg-gray-600 text-white',
  }

  const isFull = tournament.currentParticipants >= tournament.maxParticipants
  const rounds = Math.ceil(Math.log2(tournament.maxParticipants))

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tournaments
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card className="border-border/50">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-3xl">{tournament.name}</CardTitle>
                    <p className="text-muted-foreground mt-2">
                      {tournament.description}
                    </p>
                  </div>
                  <Badge className={statusColors[tournament.status]}>
                    {tournament.status}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground">Entry Fee</div>
                    <div className="text-lg font-semibold text-accent mt-1">
                      {tournament.entryFee} SOL
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Prize Pool</div>
                    <div className="text-lg font-semibold text-accent mt-1">
                      {tournament.totalPool} SOL
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Participants</div>
                    <div className="text-lg font-semibold text-foreground mt-1">
                      {tournament.currentParticipants}/{tournament.maxParticipants}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Format</div>
                    <div className="text-lg font-semibold text-foreground mt-1">
                      Single Elim.
                    </div>
                  </div>
                </div>

                {/* Participants Progress */}
                <div className="mt-6 pt-6 border-t border-border/50 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tournament Capacity</span>
                    <span className="font-semibold text-foreground">
                      {Math.round(
                        (tournament.currentParticipants / tournament.maxParticipants) *
                          100
                      )}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-accent h-full transition-all duration-300 rounded-full"
                      style={{
                        width: `${
                          (tournament.currentParticipants /
                            tournament.maxParticipants) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bracket */}
            <TournamentBracket
              rounds={rounds}
              matches={[
                {
                  matchId: 1,
                  round: 1,
                  player1: 'Player A',
                  player2: 'Player B',
                },
                {
                  matchId: 2,
                  round: 1,
                  player1: 'Player C',
                  player2: 'Player D',
                },
                {
                  matchId: 3,
                  round: 1,
                  player1: 'Player E',
                  player2: 'Player F',
                },
                {
                  matchId: 4,
                  round: 1,
                  player1: 'Player G',
                  player2: 'TBD',
                },
                {
                  matchId: 5,
                  round: 2,
                  player1: 'Player A',
                  player2: 'Player C',
                },
                {
                  matchId: 6,
                  round: 2,
                  player1: 'Player E',
                  player2: 'TBD',
                },
                {
                  matchId: 7,
                  round: 3,
                  player1: 'Player A',
                  player2: 'Player E',
                },
              ]}
              totalParticipants={tournament.maxParticipants}
            />

            {/* Participants List */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Registered Participants
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-2">
                  {tournament.participants.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 bg-card border border-border/50 rounded"
                    >
                      <div>
                        <div className="font-medium text-foreground">
                          {p.address}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Prediction: {p.prediction}
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  ))}

                  {!isFull && (
                    <div className="p-3 bg-card/50 border border-dashed border-border/50 rounded text-center text-sm text-muted-foreground">
                      {tournament.maxParticipants - tournament.currentParticipants}{' '}
                      slots remaining
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Card */}
            <Card className="border-accent/50 bg-card/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="w-5 h-5 text-accent" />
                  Ready to compete?
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <Button
                  size="lg"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                  disabled={
                    isFull && tournament.status === 'Active' || registering
                  }
                  onClick={handleRegister}
                >
                  {registering
                    ? 'Registering...'
                    : isFull && tournament.status === 'Active'
                    ? 'Tournament Full'
                    : 'Join Tournament'}
                </Button>

                {isFull && tournament.status === 'Active' && (
                  <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded p-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Tournament is full. Check back later!</span>
                  </div>
                )}

                <div className="space-y-3 pt-4 border-t border-border/50">
                  <div>
                    <div className="text-xs text-muted-foreground">Entry Fee</div>
                    <div className="font-semibold text-accent">
                      {tournament.entryFee} SOL
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground">
                      Your potential prize
                    </div>
                    <div className="font-semibold text-foreground">
                      {Math.round(
                        tournament.totalPool / tournament.maxParticipants
                      )}{' '}
                      SOL
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-sm">Tournament Info</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Created</div>
                  <div className="text-foreground">{tournament.createdAt}</div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">Format</div>
                  <div className="text-foreground">
                    {tournament.maxParticipants}-Player Single Elimination
                  </div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Settlement
                  </div>
                  <div className="text-foreground">
                    Automated via Switchboard VRF
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
