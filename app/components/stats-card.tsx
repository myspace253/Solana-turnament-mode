'use client'

import { Card, CardContent } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  delay?: number
}

export function StatsCard({ icon: Icon, label, value, delay = 0 }: StatsCardProps) {
  return (
    <Card
      className="border-border/50 hover:border-accent/50 transition-all hover:shadow-lg hover:shadow-accent/10 group animate-slide-up"
      style={{ animationDelay: `${delay * 0.1}s` }}
    >
      <CardContent className="pt-6">
        <div className="space-y-2">
          <Icon className="w-8 h-8 text-accent group-hover:scale-110 transition-transform" />
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
