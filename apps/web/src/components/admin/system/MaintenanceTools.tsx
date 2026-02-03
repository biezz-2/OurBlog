'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Zap, 
  Database, 
  AlertTriangle, 
  RefreshCw,
  Trash2,
  HardDrive
} from 'lucide-react'
import { toast } from 'sonner'

export function MaintenanceTools() {
  const [optimizing, setOptimizing] = useState(false)
  const [clearingCache, setClearingCache] = useState(false)

  const handleOptimize = () => {
    setOptimizing(true)
    setTimeout(() => {
      setOptimizing(false)
      toast.success('Database optimized successfully!')
    }, 2000)
  }

  const handleClearCache = () => {
    setClearingCache(true)
    setTimeout(() => {
      setClearingCache(false)
      toast.success('Application cache cleared!')
    }, 1500)
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Performance & Cache
          </CardTitle>
          <CardDescription>Optimize application speed and clear cached data.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Application Cache</p>
              <p className="text-xs text-muted-foreground">Used: 124MB / 512MB</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={clearingCache}
              onClick={handleClearCache}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${clearingCache ? 'animate-spin' : ''}`} />
              Clear Cache
            </Button>
          </div>
          <Progress value={24} className="h-2" />
          
          <div className="flex items-center justify-between pt-2">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Image Optimization</p>
              <p className="text-xs text-muted-foreground">Clear generated thumbnails</p>
            </div>
            <Button variant="ghost" size="sm" className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Purge Images
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-blue-500" />
            Database Tools
          </CardTitle>
          <CardDescription>Maintenance tasks for your data storage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <HardDrive className="h-4 w-4 text-muted-foreground" />
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Database Status</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700">Healthy</Badge>
                  <span className="text-[10px] text-muted-foreground">v15.3 PostgreSQL</span>
                </div>
              </div>
            </div>
            <Button 
              size="sm" 
              disabled={optimizing}
              onClick={handleOptimize}
            >
              {optimizing ? 'Optimizing...' : 'Optimize Now'}
            </Button>
          </div>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-900">Maintenance Mode</p>
              <p className="text-[11px] text-amber-800">
                Put the blog into maintenance mode. Only admins will be able to access the site.
              </p>
              <Button variant="outline" size="sm" className="h-7 text-[10px] mt-1 border-amber-300 hover:bg-amber-100">
                Enable Maintenance Mode
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
