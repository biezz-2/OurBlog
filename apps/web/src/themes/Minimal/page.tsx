export default function MinimalHomepage() {
  return (
    <div className="minimal-home">
      <section className="hero">
        <h2>Welcome to Our Blog</h2>
        <p>Discover amazing content</p>
      </section>
      
      <section className="posts-grid">
        <div className="post-card">
          <h3>Post Title</h3>
          <p>Post excerpt...</p>
          <a href="/post/slug">Read more</a>
        </div>
      </section>
    </div>
  )
}
