# @blogspace/utils

Shared utilities for the BlogSpace platform.

## Installation

```bash
npm install @blogspace/utils
```

## Usage

### API Client

```typescript
import { ApiClient } from '@blogspace/utils/api';

const client = new ApiClient('http://localhost:8000/api', 'your-token');

// Make requests
const response = await client.get<Post>('/posts/123');
const created = await client.post<Post>('/posts', { title: 'New Post' });
```

### Validators

```typescript
import { isValidEmail, isValidSlug, validatePaginatedResponse } from '@blogspace/utils/validators';

if (isValidEmail('test@example.com')) {
  // Valid email
}

if (isValidSlug('my-post-slug')) {
  // Valid slug
}

if (validatePaginatedResponse(response)) {
  // Response has correct structure
}
```

### String Utilities

```typescript
import { slugify, truncate, generateExcerpt, readingTime } from '@blogspace/utils/string';

const slug = slugify('My Blog Post Title'); // 'my-blog-post-title'
const short = truncate('Long text here...', 50); // 'Long text here...'
const excerpt = generateExcerpt('<p>HTML content</p>', 160);
const minutes = readingTime('Long article text'); // Reading time in minutes
```

### Formatters

```typescript
import { formatDate, formatRelativeTime, formatBytes } from '@blogspace/utils/formatters';

const date = formatDate(new Date()); // 'January 15, 2024'
const relative = formatRelativeTime(new Date(Date.now() - 3600000)); // '1 hour ago'
const size = formatBytes(1048576); // '1 MB'
```

## API Reference

### API Client
- `ApiClient` - HTTP client with standardized error handling
- `ApiError` - Custom API error class
- `isApiError()` - Type guard for error responses
- `isPaginatedResponse()` - Type guard for paginated responses
- `buildQueryString()` - Build URL query strings

### Validators
- `validatePaginationMeta()` - Validate pagination metadata
- `validateApiResponse()` - Validate API response structure
- `validatePaginatedResponse()` - Validate paginated response
- `isValidEmail()` - Email validation
- `isValidSlug()` - Slug validation
- `isValidUrl()` - URL validation

### String Utilities
- `slugify()` - Convert to URL-friendly slug
- `truncate()` - Truncate with suffix
- `capitalize()` - Capitalize first letter
- `toTitleCase()` - Convert to title case
- `stripHtml()` - Remove HTML tags
- `generateExcerpt()` - Generate excerpt from content
- `wordCount()` - Count words
- `readingTime()` - Estimate reading time

### Formatters
- `formatDate()` - Format date to readable string
- `formatDateShort()` - Short date format
- `formatRelativeTime()` - Relative time (e.g., "2 hours ago")
- `formatNumber()` - Format with thousand separators
- `formatBytes()` - Human-readable file size
