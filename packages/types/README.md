# @blogspace/types

Shared TypeScript types for the BlogSpace platform.

## Installation

```bash
npm install @blogspace/types
```

## Usage

### API Response Types

```typescript
import type { ApiResponse, PaginatedResponse, ApiErrorResponse } from '@blogspace/types/api';

// Success response
const response: ApiResponse<User> = {
  success: true,
  data: { id: '1', name: 'John Doe', email: 'john@example.com' }
};

// Paginated response
const posts: PaginatedResponse<Post> = {
  success: true,
  data: [...],
  meta: { page: 1, limit: 10, total: 100, totalPages: 10 }
};

// Error response
const error: ApiErrorResponse = {
  success: false,
  error: { code: 'NOT_FOUND', message: 'Post not found' }
};
```

### Entity Types

```typescript
import type { Post, User, Comment } from '@blogspace/types/entities';

const post: Post = {
  id: '1',
  title: 'My Post',
  slug: 'my-post',
  status: 'PUBLISHED',
  author_id: '123',
  org_id: 'org-1',
  created_at: new Date(),
  updated_at: new Date()
};
```

### Event Schemas

```typescript
import type { PostPublishedEvent, CommentPostedEvent } from '@blogspace/types/events';

const event: PostPublishedEvent = {
  type: 'post.published',
  eventId: 'evt_123',
  timestamp: new Date().toISOString(),
  version: '1.0',
  data: {
    post: { /* Post data */ },
    author: { id: '1', name: 'John', email: 'john@example.com' },
    orgId: 'org-1'
  }
};
```

## Type Reference

### API Types
- `ApiResponse<T>` - Standard success response
- `ApiErrorResponse` - Standard error response
- `PaginatedResponse<T>` - Paginated response with meta
- `PaginationMeta` - Pagination metadata
- `HttpStatus` - HTTP status code enum
- `ErrorCode` - Standard error code enum

### Entities
- `User`, `Organization`, `Post`, `Comment`
- `Category`, `Media`, `Analytics`
- `PostStatus` - Post status literals

### Events
- `PostPublishedEvent`, `CommentPostedEvent`
- `UserRegisteredEvent`, `MediaUploadedEvent`
- `PlatformEvent` - Union of all events
- `EventType` - Event type literals
