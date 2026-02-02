import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { db, withTenant } from '@/lib/db'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default async function SettingsPage({
    params
}: {
    params: Promise<{ orgId: string }>
}) {
    const { orgId } = await auth()
    if (!orgId) redirect('/')

    const tenantDb = withTenant(orgId)
    // In a real scenario, we might want to fetch Organization metadata.
    // However, Organization metadata (name, slug) is often managed via Clerk or synchronized.
    // If we have a local Organization record, we can edit it.
    
    // For now, let's assume we are editing SiteConfig which is 1:1 with Org?
    // Actually our schema has Organization -> SiteConfig
    const organization = await db.organization.findUnique({
        where: { id: orgId },
        include: { siteConfig: true }
    })

    if (!organization) return <div>Organization not found</div>

    async function updateSettings(formData: FormData) {
        'use server'
        const name = formData.get('name') as string
        const subdomain = formData.get('subdomain') as string
        
        // This should use server action robustly
        await db.organization.update({
            where: { id: orgId! },
            data: {
                name,
                siteConfig: {
                    update: {
                        name,
                        subdomain
                    }
                }
            }
        })
        redirect(`/dashboard/${orgId}/settings`)
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">Manage your organization settings.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Organization Name</CardTitle>
                    <CardDescription>
                        This is your organization's visible name.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={updateSettings} className="space-y-4">
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <label htmlFor="name" className="text-sm font-medium">Name</label>
                            <Input type="text" id="name" name="name" defaultValue={organization.name || ''} />
                        </div>
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <label htmlFor="subdomain" className="text-sm font-medium">Subdomain</label>
                            <Input type="text" id="subdomain" name="subdomain" defaultValue={organization.siteConfig?.subdomain || ''} />
                        </div>
                        <Button type="submit">Save Changes</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
