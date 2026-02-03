'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Eye, MessageSquare, Users, TrendingUp } from 'lucide-react'

interface StatsGridProps {
  stats: {
    totalPosts: number
    totalComments: number
    totalUsers: number
    totalViews24h: number
    postsTrend?: number
    commentsTrend?: number
    usersTrend?: number
    viewsTrend?: number
  }
}

export function StatsGrid({ stats }: StatsGridProps) {
  const cards = [
    {
      title: 'Total Posts',
      value: stats.totalPosts,
      trend: stats.postsTrend,
      icon: FileText,
      color: 'text-blue-600',
    },
    {
      title: 'Total Comments',
      value: stats.totalComments,
      trend: stats.commentsTrend,
      icon: MessageSquare,
      color: 'text-green-600',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      trend: stats.usersTrend,
      icon: Users,
      color: 'text-purple-600',
    },
    {
      title: 'Views (24h)',
      value: stats.totalViews24h,
      trend: stats.viewsTrend,
      icon: Eye,
      color: 'text-orange-600',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value.toLocaleString()}</div>
            {card.trend !== undefined && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className={`h-3 w-3 ${card.trend >= 0 ? 'text-green-600' : 'text-red-600 rotate-180'}`} />
                <span className={card.trend >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {card.trend >= 0 ? '+' : ''}{card.trend}%
                </span>
                <span>from last month</span>
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
