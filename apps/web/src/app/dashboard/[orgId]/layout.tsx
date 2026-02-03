import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { DashboardNav } from '@/components/dashboard/nav'
import { OrgSwitcher } from '@/components/dashboard/org-switcher'
import { UserAccountNav } from '@/components/dashboard/user-account-nav'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { db } from '@/lib/db'

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ orgId: string }>
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }
  
  const { orgId: routeOrgId } = await params
  
  // Fetch user's organizations
  const userMemberships = await db.member.findMany({
    where: {
      userId: parseInt((session.user as any).id)
    },
    include: {
      organization: true
    }
  })

  const organizations = userMemberships.map(m => ({
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug
  }))

  return (
    <div className="flex min-h-screen flex-col space-y-6">
      <header className="sticky top-0 z-40 border-b bg-background md:hidden">
         <div className="container flex h-16 items-center justify-between py-4 px-4">
             <div className="font-bold">BlogSpace</div>
             <Sheet>
                 <SheetTrigger asChild>
                     <Button variant="ghost" size="icon">
                         <Menu className="h-5 w-5" />
                     </Button>
                 </SheetTrigger>
                 <SheetContent side="left" className="p-4">
                     <div className="mb-4 font-bold text-lg">Menu</div>
                     <div className="mb-4">
                        <OrgSwitcher organizations={organizations} />
                     </div>
                     <DashboardNav />
                 </SheetContent>
             </Sheet>
         </div>
      </header>

      <div className="grid flex-1 gap-12 md:grid-cols-[240px_1fr]">
        <aside className="hidden w-[240px] flex-col md:flex border-r min-h-screen p-4 gap-4 sticky top-0 h-screen">
          <div className="font-bold text-xl px-2 mb-2">BlogSpace</div>
          <OrgSwitcher organizations={organizations} />
          <DashboardNav />
          <div className="mt-auto border-t pt-4 flex items-center justify-between px-2">
              <span className="text-sm font-medium truncate max-w-[150px]">
                {session.user.name}
              </span>
              <UserAccountNav />
          </div>
        </aside>
        <main className="flex w-full flex-1 flex-col overflow-hidden p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
