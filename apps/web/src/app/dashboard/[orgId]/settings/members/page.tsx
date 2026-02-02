import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { OrganizationProfile } from '@clerk/nextjs'

export default async function MembersPage({
    params
}: {
    params: Promise<{ orgId: string }>
}) {
    const { orgId } = await auth()
    if (!orgId) redirect('/')

    return (
         <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Members</h2>
                <p className="text-muted-foreground">Manage members and roles.</p>
            </div>

            {/* Using Clerk's pre-built component for simple member management */}
            <div className="w-full">
                <OrganizationProfile />
            </div>
        </div>
    )
}
