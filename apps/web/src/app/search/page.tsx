import React, { Suspense } from 'react';
import { SearchBar } from '@/components/search/SearchBar';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface SearchProps {
  searchParams: {
    q?: string;
    category?: string;
    author?: string;
    page?: string;
  };
}

async function getSearchResults(params: SearchProps['searchParams']) {
  const { q = '', category, author, page = '1' } = params;
  const orgId = 'default'; // or get from context

  try {
    const queryParams = new URLSearchParams({
      q,
      orgId,
      page,
      ...(category && { category }),
      ...(author && { author }),
    });

    const response = await fetch(
      `${API_URL}/api/v1/search?${queryParams.toString()}`,
      {
        next: { revalidate: 0 }, // Don't cache search results
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch search results');
    }

    return await response.json();
  } catch (error) {
    console.error('Search error:', error);
    return { results: [], total: 0, page: 1, per_page: 10 };
  }
}

export default async function SearchPage({ searchParams }: SearchProps) {
  const data = await getSearchResults(searchParams);
  const { results, total, page, per_page, query } = data;
  const totalPages = Math.ceil(total / per_page);
  const currentPage = parseInt(page);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Search Results</h1>

        {/* Search Bar */}
        <SearchBar initialQuery={query} className="mb-8" />

        {/* Results Count */}
        {query && (
          <p className="text-gray-600 mb-6">
            Found {total} result{total !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
          </p>
        )}

        {/* Results */}
        {results.length > 0 ? (
          <div className="space-y-6">
            {results.map((post: any) => (
              <article key={post.id} className="border-b border-gray-200 pb-6">
                <Link href={`/posts/${post.slug}`} className="group">
                  <h2 className="text-2xl font-semibold mb-2 group-hover:text-blue-600 transition">
                    {post.title}
                  </h2>
                </Link>
                {post.excerpt && (
                  <p className="text-gray-600 mb-3 line-clamp-3">{post.excerpt}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <time dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </time>
                  {post.author && <span>By {post.author.name}</span>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">
              {query ? 'No posts found matching your search.' : 'Enter a search query to find posts.'}
            </p>
            {query && (
              <p className="text-gray-400">Try different keywords or browse all posts.</p>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {currentPage > 1 && (
              <Link
                href={`/search?q=${encodeURIComponent(query)}&page=${currentPage - 1}`}
                className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
              >
                Previous
              </Link>
            )}
            <span className="px-4 py-2">
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link
                href={`/search?q=${encodeURIComponent(query)}&page=${currentPage + 1}`}
                className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
