'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, MessageSquare, Settings, FileText } from 'lucide-react'

interface QuickActionsProps {
  orgId: string
}

export function QuickActions({ orgId }: QuickActionsProps) {
  const actions = [
    {
      label: 'New Post',
      href: `/dashboard/${orgId}/posts/new`,
      icon: Plus,
      variant: 'default' as const,
    },
    {
      label: 'Moderate Comments',
      href: `/dashboard/${orgId}/moderation`,
      icon: MessageSquare,
      variant: 'outline' as const,
    },
    {
      label: 'View Posts',
      href: `/dashboard/${orgId}/posts`,
      icon: FileText,
      variant: 'outline' as const,
    },
    {
      label: 'Settings',
      href: `/dashboard/${orgId}/settings`,
      icon: Settings,
      variant: 'outline' as const,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button
              key={action.href}
              variant={action.variant}
              className="justify-start"
              asChild
            >
              <Link href={action.href}>
                <action.icon className="mr-2 h-4 w-4" />
                {action.label}
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
