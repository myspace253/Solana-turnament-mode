'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Trophy, Users, Coins } from 'lucide-react'

interface TournamentCardProps {
  id: string
  name: string
  description: string
  entryFee: number
  currentParticipants: number
  maxParticipants: number
  totalPool: number
  status: string
  prizePool?: number
  isSelected?: boolean
  onRegister?: () => void
  isLoading?: boolean
}

export function TournamentCard({
  id,
  name,
  description,
  entryFee,
  currentParticipants,
  maxParticipants,
  totalPool,
  status,
  isSelected,
  onRegister,
  isLoading,
}: TournamentCardProps) {
  const statusColors: Record<string, string> = {
    Active: 'bg-accent text-accent-foreground',
    Initialized: 'bg-muted text-muted-foreground',
    RandomnessRequested: 'bg-blue-600 text-white',
    Resolved: 'bg-green-600 text-white',
    Closed: 'bg-gray-600 text-white',
  }

  const isFull = currentParticipants >= maxParticipants
  const fillPercentage = (currentParticipants / maxParticipants) * 100

  return (
    <Card className={`hover:shadow-lg transition-all border-border/50 hover:border-accent/50 ${isSelected ? 'border-accent/80 shadow-lg shadow-accent/20' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg text-balance">{name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {description}
            </p>
          </div>
          <Badge className={statusColors[status]}>
            {status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-border/50 rounded p-2 text-center">
            <div className="text-xs text-muted-foreground">Entry Fee</div>
            <div className="text-sm font-semibold text-accent mt-1">
              {entryFee.toLocaleString()} SOL
            </div>
          </div>
          <div className="bg-card border border-border/50 rounded p-2 text-center">
            <div className="text-xs text-muted-foreground">Prize Pool</div>
            <div className="text-sm font-semibold text-accent mt-1">
              {totalPool.toLocaleString()} SOL
            </div>
          </div>
          <div className="bg-card border border-border/50 rounded p-2 text-center">
            <div className="text-xs text-muted-foreground">Participants</div>
            <div className="text-sm font-semibold text-foreground mt-1">
              {currentParticipants}/{maxParticipants}
            </div>
          </div>
        </div>

        {/* Participants Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Slots Filled</span>
            <span className="text-foreground font-medium">
              {Math.round(fillPercentage)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className="bg-accent h-full transition-all duration-300 rounded-full"
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        </div>

        {/* Action Button */}
        <Link href={`/tournament/${id}`} className="w-full">
          <Button
            className="w-full"
            variant={isFull ? 'outline' : 'default'}
            disabled={isFull && status === 'Active'}
          >
            {isFull && status === 'Active'
              ? 'Tournament Full'
              : status === 'Active'
                ? 'Join Tournament'
                : 'View Details'}
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
