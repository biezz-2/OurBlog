'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Terminal, Download, Trash2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface LogEntry {
  timestamp: string
  level: 'info' | 'warn' | 'error'
  message: string
  context: string
}

export function SystemLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([
    { timestamp: '2026-02-03 01:55:02', level: 'info', message: 'User logged in: biezz@example.com', context: 'auth.service' },
    { timestamp: '2026-02-03 01:56:45', level: 'warn', message: 'Slow database query detected (320ms)', context: 'db.query' },
    { timestamp: '2026-02-03 01:58:12', level: 'error', message: 'Failed to process webhook for stripe_evt_123', context: 'billing.worker' },
    { timestamp: '2026-02-03 02:00:10', level: 'info', message: 'Page revalidation triggered for /blog/welcome', context: 'isr.service' },
  ])

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'error': return <Badge variant="destructive" className="text-[10px] px-1 h-4">ERROR</Badge>
      case 'warn': return <Badge variant="outline" className="text-[10px] px-1 h-4 bg-yellow-50 text-yellow-700 border-yellow-200">WARN</Badge>
      default: return <Badge variant="outline" className="text-[10px] px-1 h-4 bg-blue-50 text-blue-700 border-blue-200">INFO</Badge>
    }
  }

  return (
    <Card className="mt-8">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-purple-500" />
            System logs
          </CardTitle>
          <CardDescription>Real-time application execution logs.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setLogs([])}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search logs..." className="pl-8" />
          </div>
        </div>
        <div className="rounded-md border bg-black text-zinc-400 font-mono text-[12px] p-4 h-[300px] overflow-y-auto" ref={scrollRef}>
          {logs.length === 0 ? (
            <div className="text-center py-10 opacity-50">No logs found</div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-4">
                  <span className="opacity-40 shrink-0">{log.timestamp.split(' ')[1]}</span>
                  {getLevelBadge(log.level)}
                  <span className="text-zinc-500 shrink-0">[{log.context}]</span>
                  <span className="text-zinc-200">{log.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
