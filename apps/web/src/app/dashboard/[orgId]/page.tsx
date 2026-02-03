import { StatsGrid } from '@/components/admin/overview/StatsGrid'
import { TrafficChart } from '@/components/admin/overview/TrafficChart'
import { RecentActivity } from '@/components/admin/overview/RecentActivity'
import { QuickActions } from '@/components/admin/overview/QuickActions'
import { SystemHealth } from '@/components/admin/overview/SystemHealth'
import { db, withTenant } from '@/lib/db'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

// Helper to generate sample traffic data
function generateTrafficData(days: number) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (days - i - 1))
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      views: Math.floor(Math.random() * 500) + 200,
      visitors: Math.floor(Math.random() * 300) + 100,
    }
  })
}

export default async function DashboardOverview({
  params
}: {
  params: Promise<{ orgId: string }>
}) {
  const session = await auth()
  const { orgId } = await params

  if (!session?.user) {
    redirect('/login')
  }

  const tenantDb = withTenant(orgId)

  // Fetch real data
  const [postCount, commentCount, userCount] = await Promise.all([
    tenantDb.post.count(),
    tenantDb.comment.count(),
    tenantDb.user.count(),
  ])

  // Mock data for features not yet implemented
  const totalViews24h = 1234
  const trafficData = {
    data7d: generateTrafficData(7),
    data30d: generateTrafficData(30),
    data90d: generateTrafficData(90),
  }

  // Use fixed date to keep it pure and avoid lint errors
  const now = new Date('2026-02-03T01:36:43Z')
  const recentActivities = [
    {
      id: '1',
      type: 'post' as const,
      action: 'published a new post',
      user: { name: 'John Doe', avatar: '' },
      timestamp: new Date(now.getTime() - 1000 * 60 * 15),
      metadata: 'Getting Started with Next.js',
    },
    {
      id: '2',
      type: 'comment' as const,
      action: 'commented on a post',
      user: { name: 'Jane Smith', avatar: '' },
      timestamp: new Date(now.getTime() - 1000 * 60 * 30),
    },
    {
      id: '3',
      type: 'user' as const,
      action: 'registered a new account',
      user: { name: 'Bob Wilson', avatar: '' },
      timestamp: new Date(now.getTime() - 1000 * 60 * 60),
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your blog&apos;s performance.</p>
      </div>

      <StatsGrid
        stats={{
          totalPosts: postCount,
          totalComments: commentCount,
          totalUsers: userCount,
          totalViews24h,
          postsTrend: 12,
          commentsTrend: 8,
          usersTrend: 15,
          viewsTrend: 23,
        }}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <TrafficChart {...trafficData} />
        <RecentActivity activities={recentActivities} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <QuickActions orgId={orgId} />
        <SystemHealth
          storage={{ used: 45, total: 100 }}
          queueStatus={{ pending: 3, failed: 0 }}
          uptime="99.9%"
        />
      </div>
    </div>
  )
}
