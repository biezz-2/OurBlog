'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GeneralSettingsForm } from '@/components/admin/settings/GeneralSettingsForm'
import { WritingSettingsForm } from '@/components/admin/settings/WritingSettingsForm'
import { DiscussionSettings } from '@/components/admin/settings/DiscussionSettings'
import { ApiSettings } from '@/components/admin/settings/ApiSettings'

export default function SettingsTabs() {
  return (
    <Tabs defaultValue="general" className="space-y-4">
      <TabsList className="bg-muted p-1 rounded-lg">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="writing">Writing</TabsTrigger>
        <TabsTrigger value="discussion">Discussion</TabsTrigger>
        <TabsTrigger value="api">API & Webhooks</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="space-y-4">
        <GeneralSettingsForm />
      </TabsContent>
      <TabsContent value="writing" className="space-y-4">
        <WritingSettingsForm />
      </TabsContent>
      <TabsContent value="discussion" className="space-y-4">
        <DiscussionSettings />
      </TabsContent>
      <TabsContent value="api" className="space-y-4">
        <ApiSettings />
      </TabsContent>
    </Tabs>
  )
}
