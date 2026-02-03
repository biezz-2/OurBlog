import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, Folder, Grid3x3, List, Image as ImageIcon } from 'lucide-react'

export default function MediaLibraryPage() {
  // Sample media items
  const mediaItems = [
    { id: '1', name: 'header-image.jpg', type: 'image', size: '2.4 MB', url: '' },
    { id: '2', name: 'logo.png', type: 'image', size: '156 KB', url: '' },
    { id: '3', name: 'featured-post.jpg', type: 'image', size: '1.8 MB', url: '' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Media Library</h2>
          <p className="text-muted-foreground">
            Manage your media files and assets
          </p>
        </div>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Upload Files
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Grid3x3 className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm">
          <List className="h-4 w-4" />
        </Button>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm">
            <Folder className="mr-2 h-4 w-4" />
            New Folder
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Media</CardTitle>
          <CardDescription>
            {mediaItems.length} items
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {mediaItems.map((item) => (
              <Card key={item.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-muted flex items-center justify-center">
                  <ImageIcon className="h-12 w-12 text-muted-foreground" />
                </div>
                <CardContent className="p-3">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.size}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
