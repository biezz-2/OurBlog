import { ReactNode } from 'react'

interface MinimalLayoutProps {
  children: ReactNode
}

export default function MinimalLayout({ children }: MinimalLayoutProps) {
  return (
    <div className="minimal-theme">
      <header className="minimal-header">
        <div className="container">
          <div className="site-branding">
            <h1 className="site-title">Site Title</h1>
            <p className="site-tagline">Simple & Clean</p>
          </div>
          <nav className="main-nav">
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
          </nav>
        </div>
      </header>
      
      <main className="minimal-content">
        <div className="container">
          {children}
        </div>
      </main>
      
      <footer className="minimal-footer">
        <div className="container">
          <p>&copy; 2026 All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
