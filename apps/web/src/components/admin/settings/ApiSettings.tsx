'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Copy, RefreshCw, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

export function ApiSettings() {
  const keys = [
    { id: '1', name: 'Production Key', prefix: 'pk_live_', status: 'active', created: '2026-01-01' },
    { id: '2', name: 'Test Key', prefix: 'pk_test_', status: 'active', created: '2026-02-01' },
  ]

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Key copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>API Keys</CardTitle>
            <CardDescription>Manage your API keys for external integrations.</CardDescription>
          </div>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Create Secret Key
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {keys.map((key) => (
              <div key={key.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{key.name}</p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">{key.prefix}••••••••••••</code>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(`${key.prefix}sample_key_123`)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {key.status}
                  </Badge>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhooks</CardTitle>
          <CardDescription>Configure webhook endpoints to receive real-time updates.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input placeholder="https://your-domain.com/api/webhook" />
            <Button variant="outline">Add Endpoint</Button>
          </div>
          <p className="text-sm text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">
            No webhooks configured yet.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
