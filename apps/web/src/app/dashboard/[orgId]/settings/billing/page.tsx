import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Check, CreditCard } from 'lucide-react'
import { PLANS } from '@/config/subscriptions'

export default async function BillingPage({
    params
}: {
    params: Promise<{ orgId: string }>
}) {
    const { orgId } = await auth()
    if (!orgId) redirect('/')

    const subscription = await db.subscription.findUnique({
        where: { orgId }
    })

    const currentPlan = PLANS[subscription?.plan as keyof typeof PLANS] || PLANS.FREE

    // Logic to generate portal link would be an action or API route
    // For now, we'll button to /api/stripe/portal

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Billing</h2>
                <p className="text-muted-foreground">Manage your subscription and billing details.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Subscription Plan</CardTitle>
                    <CardDescription>
                        You are currently on the <Badge variant="outline">{currentPlan.name}</Badge> plan.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <label className="text-base font-medium">
                                    {currentPlan.name} Plan
                                </label>
                                <div className="text-sm text-muted-foreground">
                                    {currentPlan.price.amount === 0 ? 'Free' : `$${currentPlan.price.amount}/month`}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {Object.keys(PLANS).map((planKey) => {
                                   const plan = PLANS[planKey as keyof typeof PLANS]
                                   if (plan.slug === currentPlan.slug) return null // Already current
                                   // Show upgrade buttons for other plans?
                                   return null 
                                })}
                            </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                            <p>
                                <strong>Posts Quota:</strong> {currentPlan.quota.posts} posts/month
                            </p>
                            <p>
                                <strong>Storage:</strong> {currentPlan.quota.storage / (1024 * 1024)} MB
                            </p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-2 md:flex-row md:justify-between md:gap-0">
                     <form action="/api/stripe/portal" method="POST">
                        <Button type="submit" variant="outline">
                            <CreditCard className="mr-2 h-4 w-4" />
                            Manage Subscription
                        </Button>
                    </form>
                    <p className="text-xs text-muted-foreground">
                        Manage your payment method and invoices via Stripe.
                    </p>
                </CardFooter>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 {/* Render Pricing Table if Free? */}
            </div>
        </div>
    )
}
