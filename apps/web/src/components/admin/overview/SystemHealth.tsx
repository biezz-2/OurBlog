'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Database, HardDrive, Activity } from 'lucide-react'

interface SystemHealthProps {
  storage: {
    used: number
    total: number
  }
  queueStatus: {
    pending: number
    failed: number
  }
  uptime: string
}

export function SystemHealth({ storage, queueStatus, uptime }: SystemHealthProps) {
  const storagePercent = (storage.used / storage.total) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Health</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Storage */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-muted-foreground" />
              <span>Storage</span>
            </div>
            <span className="text-muted-foreground">
              {storage.used}GB / {storage.total}GB
            </span>
          </div>
          <Progress value={storagePercent} className="h-2" />
        </div>

        {/* Queue Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span>Queue Status</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                {queueStatus.pending} pending
              </Badge>
              {queueStatus.failed > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {queueStatus.failed} failed
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Uptime */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-600" />
              <span>Uptime</span>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              {uptime}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
