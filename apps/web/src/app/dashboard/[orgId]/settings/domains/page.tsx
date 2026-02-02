import { getSiteConfig } from '@/lib/fetchers'
import { DomainSettingsForm } from '@/components/dashboard/domain-form'

export default async function DomainSettingsPage({
    params
}: {
    params: Promise<{ orgId: string }>
}) {
    const { orgId } = await params
    const site = await getSiteConfig(orgId)

    return (
        <div className="space-y-6">
             <div>
                <h2 className="text-3xl font-bold tracking-tight">Domains</h2>
                <p className="text-muted-foreground">Manage your custom domain settings.</p>
            </div>
            
            <DomainSettingsForm initialDomain={site?.customDomain} />
        </div>
    )
}
