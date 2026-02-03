import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { MaintenanceTools } from '@/components/admin/system/MaintenanceTools'
import { SystemLogs } from '@/components/admin/system/SystemLogs'

export default async function SystemToolsPage() {
  const { orgId } = await auth()
  if (!orgId) {
    redirect('/sign-in')
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">System Tools</h2>
        <p className="text-muted-foreground">
          Monitor system health and perform maintenance tasks.
        </p>
      </div>

      <MaintenanceTools />
      
      <SystemLogs />
    </div>
  )
}
