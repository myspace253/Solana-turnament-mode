'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface BracketMatch {
  matchId: number
  round: number
  player1?: string
  player2?: string
  winner?: string
}

interface TournamentBracketProps {
  rounds: number
  matches: BracketMatch[]
  totalParticipants: number
}

export function TournamentBracket({
  rounds,
  matches,
  totalParticipants,
}: TournamentBracketProps) {
  const matchesByRound = new Map<number, BracketMatch[]>()

  matches.forEach((match) => {
    if (!matchesByRound.has(match.round)) {
      matchesByRound.set(match.round, [])
    }
    matchesByRound.get(match.round)!.push(match)
  })

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>Tournament Bracket</span>
          <Badge variant="outline">{totalParticipants} Participants</Badge>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <div className="flex gap-8 pb-6">
            {Array.from({ length: rounds }, (_, i) => i + 1).map((round) => {
              const roundMatches = matchesByRound.get(round) || []
              const matchesPerRound = Math.pow(2, rounds - round)

              return (
                <div key={`round-${round}`} className="flex-shrink-0">
                  <div className="text-xs font-semibold text-muted-foreground mb-4 text-center">
                    Round {round}
                  </div>

                  <div
                    className="space-y-4"
                    style={{
                      minHeight: `${(matchesPerRound + 1) * 80}px`,
                    }}
                  >
                    {roundMatches.map((match, idx) => (
                      <div
                        key={`match-${match.matchId}`}
                        className="w-40 bg-card border border-border/50 rounded-lg overflow-hidden"
                      >
                        {/* Player 1 */}
                        <div
                          className={`px-3 py-2 text-sm border-b border-border/50 ${
                            match.winner === match.player1
                              ? 'bg-accent/20 text-accent'
                              : 'text-foreground'
                          }`}
                        >
                          <div className="truncate font-medium">
                            {match.player1 || 'TBD'}
                          </div>
                        </div>

                        {/* Player 2 */}
                        <div
                          className={`px-3 py-2 text-sm ${
                            match.winner === match.player2
                              ? 'bg-accent/20 text-accent'
                              : 'text-foreground'
                          }`}
                        >
                          <div className="truncate font-medium">
                            {match.player2 || 'TBD'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bracket Info */}
        <div className="mt-6 pt-6 border-t border-border/50 text-xs text-muted-foreground">
          <p>
            {totalParticipants} Participants • {rounds} Rounds • Single Elimination
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
