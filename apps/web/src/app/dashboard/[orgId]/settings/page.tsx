import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import SettingsTabs from '@/components/admin/settings/SettingsTabs'

export default async function SettingsPage() {
    const { orgId } = await auth()
    if (!orgId) redirect('/')

    const organization = await db.organization.findUnique({
        where: { id: orgId },
        include: { siteConfig: true }
    })

    if (!organization) return <div className="p-8 text-center">Organization not found</div>

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">Manage your organization and blog configuration.</p>
            </div>

            <SettingsTabs />
        </div>
    )
}
