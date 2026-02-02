import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { DashboardNav } from '@/components/dashboard/nav'
import { OrgSwitcher } from '@/components/dashboard/org-switcher'
import { UserButton } from '@clerk/nextjs'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ orgId: string }>
}) {
  const { userId, orgId } = await auth()

  if (!userId) {
    redirect('/sign-in')
  }
  
  // Force redirect if url orgId mismatches token orgId? 
  // Clerk middleware usually handles access, but UI sync is good.
  const { orgId: routeOrgId } = await params
  
  if (orgId && orgId !== routeOrgId) {
      // Logic: If user is active in Org A but tries to access Org B URL:
      // If they are member of B, Clerk allows it but active org needs context switch or we just allow view.
      // For simplicity, we just render.
  }

  return (
    <div className="flex min-h-screen flex-col space-y-6">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 border-b bg-background md:hidden">
         <div className="container flex h-16 items-center justify-between py-4 px-4">
             <div className="font-bold">CMS</div>
             <Sheet>
                 <SheetTrigger asChild>
                     <Button variant="ghost" size="icon">
                         <Menu className="h-5 w-5" />
                     </Button>
                 </SheetTrigger>
                 <SheetContent side="left" className="p-4">
                     <div className="mb-4 font-bold text-lg">Menu</div>
                     <div className="mb-4">
                        <OrgSwitcher />
                     </div>
                     <DashboardNav />
                 </SheetContent>
             </Sheet>
         </div>
      </header>

      <div className="grid flex-1 gap-12 md:grid-cols-[200px_1fr]">
        <aside className="hidden w-[200px] flex-col md:flex border-r min-h-screen p-4 gap-4 sticky top-0 h-screen">
          <div className="font-bold text-xl px-2 mb-2">CMS</div>
          <OrgSwitcher />
          <DashboardNav />
          <div className="mt-auto border-t pt-4">
              <div className="flex items-center gap-2 px-2">
                  <UserButton showName />
              </div>
          </div>
        </aside>
        <main className="flex w-full flex-1 flex-col overflow-hidden p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
