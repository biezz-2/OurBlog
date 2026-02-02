import { auth } from '@clerk/nextjs/server'

interface RoleCheck {
  isOwner: boolean
  isAdmin: boolean
  isMember: boolean
  orgId: string | null
  userId: string | null
}

import { db } from '@/lib/db'

export async function getAuthRole(): Promise<RoleCheck> {
  const { orgId, userId } = await auth()

  if (!userId || !orgId) {
    return {
      isOwner: false,
      isAdmin: false,
      isMember: false,
      orgId: null,
      userId: null
    }
  }

  // Fetch role from DB for accuracy (especially if using custom roles)
  // Fallback to Clerk cache if DB fetch fails could be an option, but for now strict DB.
  const member = await db.member.findUnique({
      where: {
          userId_orgId: {
              userId,
              orgId
          }
      }
  })

  // Defaults
  let isAdmin = false
  let isOwner = false
  let isMemberRole = false

  if (member) {
      isOwner = member.role === 'OWNER'
      isAdmin = member.role === 'ADMIN' || isOwner
      isMemberRole = true // Any record implies membership
  }

  return {
    isOwner,
    isAdmin,
    isMember: isMemberRole,
    orgId: orgId,
    userId: userId
  }
}

export async function protectAdmin() {
  const { isAdmin } = await getAuthRole()
  if (!isAdmin) {
    throw new Error('Unauthorized: Admin access required')
  }
}
