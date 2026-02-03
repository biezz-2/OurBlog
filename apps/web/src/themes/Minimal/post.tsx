interface PostTemplateProps {
  post: {
    title: string
    content: string
    author: string
    date: string
  }
}

export default function MinimalPostTemplate({ post }: PostTemplateProps) {
  return (
    <article className="minimal-post">
      <header className="post-header">
        <h1>{post.title}</h1>
        <div className="post-meta">
          <span>By {post.author}</span>
          <span>{post.date}</span>
        </div>
      </header>
      
      <div className="post-content" dangerouslySetInnerHTML={{ __html: post.content }} />
      
      <footer className="post-footer">
        <div className="tags">Tags here</div>
      </footer>
    </article>
  )
}
