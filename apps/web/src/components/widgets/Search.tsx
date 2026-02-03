'use client'

import { useState } from 'react'

export default function Search() {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement search functionality
    console.log('Search for:', query)
  }

  return (
    <div className="widget widget-search">
      <h3 className="widget-title">Search</h3>
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="search"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>
    </div>
  )
}
