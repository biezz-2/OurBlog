'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserCheck, UserX, Mail, MoreHorizontal, User } from 'lucide-react'
import { toast } from 'sonner'

interface UserData {
  id: string
  name: string | null
  email: string
  status: 'active' | 'suspended'
}

interface UserActionsProps {
  users: UserData[]
}

export function UserActions({ users: initialUsers }: UserActionsProps) {
  const [users, setUsers] = useState(initialUsers)

  const toggleStatus = (userId: string) => {
    setUsers(prev => prev.map(user => {
      if (user.id === userId) {
        const newStatus = user.status === 'active' ? 'suspended' : 'active'
        toast.info(`User ${user.email} is now ${newStatus}`)
        return { ...user, status: newStatus }
      }
      return user
    }))
  }

  const impersonateUser = (userEmail: string) => {
    toast.success(`Redirecting to sessions as ${userEmail}...`)
    // Mock impersonation logic
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization Members</CardTitle>
        <CardDescription>Recently active members in your blog.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users.map((user) => (
            <div key={user.id} className="flex items-center justify-between border-b pb-3 last:border-0">
              <div className="space-y-1">
                <p className="font-medium">{user.name || 'Unknown User'}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className={user.status === 'active' 
                    ? "bg-green-50 text-green-700 border-green-200" 
                    : "bg-red-50 text-red-700 border-red-200"
                  }
                >
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </Badge>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => impersonateUser(user.email)}>
                      <User className="mr-2 h-4 w-4" />
                      Impersonate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast.info('Prompting email composer...')}>
                      <Mail className="mr-2 h-4 w-4" />
                      Email User
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      className={user.status === 'active' ? "text-destructive" : "text-green-600"}
                      onClick={() => toggleStatus(user.id)}
                    >
                      {user.status === 'active' ? (
                        <>
                          <UserX className="mr-2 h-4 w-4" />
                          Suspend Account
                        </>
                      ) : (
                        <>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Activate Account
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
