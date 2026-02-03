import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { auth } from '@/auth'
import { Session } from 'next-auth'

export default async function DashboardPage() {
  const session: Session | null = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  // Find the first organization the user is a member of
  const membership = await db.member.findFirst({
    where: {
      userId: parseInt(session.user.id)
    },
    select: {
      orgId: true
    }
  })

  if (membership?.orgId) {
    redirect(`/dashboard/${membership.orgId}`)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-bold">Welcome to BlogSpace</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          You don&apos;t have any blogs yet. Create your first blog to get started.
        </p>
        <div className="pt-4">
          <Button>Create New Blog</Button>
        </div>
      </div>
    </div>
  )
}
