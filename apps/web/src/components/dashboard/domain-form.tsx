'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { toast } from 'sonner'
import { Globe, Loader2, CheckCircle, AlertCircle, Trash } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Props {
    initialDomain?: string | null
}

export function DomainSettingsForm({ initialDomain }: Props) {
    const [domain, setDomain] = useState(initialDomain || '')
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleVerify = () => {
        if (!domain) return
        startTransition(async () => {
            try {
                const res = await fetch('/api/domain', {
                    method: 'POST',
                    body: JSON.stringify({ domain })
                })
                const data = await res.json()
                if (!res.ok) throw new Error(data.reason || 'Failed to verify')
                
                toast.success('Domain verified and added!')
                router.refresh()
            } catch (error: any) {
                toast.error(error.message)
            }
        })
    }
    
    const handleRemove = () => {
        startTransition(async () => {
             const res = await fetch('/api/domain', { method: 'DELETE' })
             if (res.ok) {
                 setDomain('')
                 router.refresh()
                 toast.success('Domain removed')
             }
        })
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Custom Domain</CardTitle>
                <CardDescription>
                    Connect your own domain to your blog.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {initialDomain ? (
                     <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <span className="font-medium text-green-900 dark:text-green-100">{initialDomain}</span>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleRemove} disabled={isPending}>
                            <Trash className="h-4 w-4 text-red-500" />
                        </Button>
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <Input 
                            placeholder="blog.example.com" 
                            value={domain}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDomain(e.target.value)}
                        />
                        <Button onClick={handleVerify} disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Verify
                        </Button>
                    </div>
                )}

                {!initialDomain && (
                    <div className="text-sm text-neutral-500 bg-neutral-100 dark:bg-neutral-800 p-4 rounded-md">
                        <p className="font-medium mb-1">Configuration Required:</p>
                        <p>Create a <strong>CNAME</strong> record in your DNS provider:</p>
                        <div className="mt-2 flex items-center justify-between bg-background p-2 rounded border font-mono text-xs">
                            <span>Host: <strong>{domain.split('.')[0] || '@'}</strong></span>
                            <span>Value: <strong>cname.vercel-dns.com</strong></span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
