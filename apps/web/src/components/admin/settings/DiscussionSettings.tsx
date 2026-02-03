'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'

export function DiscussionSettings() {
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Discussion settings updated')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Discussion Settings</CardTitle>
        <CardDescription>
          Manage comments and notification preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="allow-comments" className="flex flex-col space-y-1">
              <span>Allow comments on new posts</span>
              <span className="font-normal text-xs text-muted-foreground">
                These settings may be overridden for individual posts.
              </span>
            </Label>
            <Switch id="allow-comments" defaultChecked />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="manual-approval" className="flex flex-col space-y-1">
              <span>Comments must be manually approved</span>
              <span className="font-normal text-xs text-muted-foreground">
                All comments will go to the moderation queue.
              </span>
            </Label>
            <Switch id="manual-approval" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="spam-threshold">Spam Confidence Threshold</Label>
            <Input id="spam-threshold" type="number" defaultValue="80" className="w-[100px]" />
          </div>
          <Button type="submit">Save Changes</Button>
        </form>
      </CardContent>
    </Card>
  )
}
