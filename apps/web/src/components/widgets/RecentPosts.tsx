interface RecentPostsProps {
  config?: {
    limit?: number
    showThumbnail?: boolean
    showDate?: boolean
  }
}

export default function RecentPosts({ config }: RecentPostsProps) {
  const limit = config?.limit || 5
  const showThumbnail = config?.showThumbnail !== false
  const showDate = config?.showDate !== false

  // TODO: Fetch actual posts from API
  const posts = [
    { id: 1, title: 'Sample Post 1', slug: 'sample-1', date: '2026-02-01' },
    { id: 2, title: 'Sample Post 2', slug: 'sample-2', date: '2026-02-02' },
  ]

  return (
    <div className="widget widget-recent-posts">
      <h3 className="widget-title">Recent Posts</h3>
      <ul className="post-list">
        {posts.slice(0, limit).map(post => (
          <li key={post.id}>
            <a href={`/post/${post.slug}`}>
              {post.title}
            </a>
            {showDate && <span className="post-date">{post.date}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
