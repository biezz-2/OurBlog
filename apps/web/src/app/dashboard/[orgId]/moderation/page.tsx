import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MessageSquare, Flag, CheckCircle } from 'lucide-react'

export default function ModerationPage() {
  // Sample data - replace with real data
  const pendingComments = [
    {
      id: '1',
      author: 'Anonymous User',
      content: 'This is a great post, thank you for sharing!',
      post: 'Getting Started with Next.js',
      timestamp: '2 hours ago',
    },
    {
      id: '2',
      author: 'John Doe',
      content: 'I have a question about the implementation...',
      post: 'Advanced React Patterns',
      timestamp: '5 hours ago',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Moderation Queue</h2>
        <p className="text-muted-foreground">
          Review and moderate user-generated content
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pending Comments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingComments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Reported Content</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">No reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Spam Detected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">Auto-blocked</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Comments</CardTitle>
          <CardDescription>Review and approve or reject comments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingComments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No pending comments
              </div>
            ) : (
              pendingComments.map((comment) => (
                <div key={comment.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{comment.author}</span>
                        <span className="text-sm text-muted-foreground">{comment.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        on <span className="font-medium">{comment.post}</span>
                      </p>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="default">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                    <Button size="sm" variant="outline">
                      <Flag className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                    <Button size="sm" variant="destructive">
                      Spam
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
