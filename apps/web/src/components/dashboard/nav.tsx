'use client'

import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  CreditCard, 
  Users,
  ShieldAlert
} from 'lucide-react'

export function DashboardNav() {
  const params = useParams()
  const pathname = usePathname()
  const orgId = params.orgId as string

  const routes = [
    {
      href: `/dashboard/${orgId}`,
      label: 'Overview',
      icon: LayoutDashboard,
      active: pathname === `/dashboard/${orgId}`,
    },
    {
      href: `/dashboard/${orgId}/posts`,
      label: 'Posts',
      icon: FileText,
      active: pathname.includes(`/dashboard/${orgId}/posts`),
    },
    {
      href: `/dashboard/${orgId}/settings`,
      label: 'Generals',
      icon: Settings,
      active: pathname === `/dashboard/${orgId}/settings`,
    },
    {
      href: `/dashboard/${orgId}/settings/members`,
      label: 'Members',
      icon: Users,
      active: pathname === `/dashboard/${orgId}/settings/members`,
    },
    {
      href: `/dashboard/${orgId}/settings/billing`,
      label: 'Billing',
      icon: CreditCard,
      active: pathname === `/dashboard/${orgId}/settings/billing`,
    },
  ]

  return (
    <nav className="grid items-start gap-2">
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
            route.active ? "bg-accent text-accent-foreground" : "transparent"
          )}
        >
          <route.icon className="mr-2 h-4 w-4" />
          <span>{route.label}</span>
        </Link>
      ))}
    </nav>
  )
}
