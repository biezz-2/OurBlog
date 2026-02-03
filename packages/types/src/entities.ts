/**
 * Entity Types
 * Core domain entities used across BlogSpace services
 */

export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  clerk_id?: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content?: string;
  excerpt?: string;
  featured_image?: string;
  status: PostStatus;
  author_id: string;
  org_id: string;
  published_at?: Date | string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id?: string;
  status: 'PENDING' | 'APPROVED' | 'SPAM' | 'REJECTED';
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  org_id: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Media {
  id: string;
  filename: string;
  original_filename: string;
  mime_type: string;
  size: number;
  url: string;
  org_id: string;
  uploaded_by: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Analytics {
  id: string;
  post_id?: string;
  path: string;
  date: Date | string;
  views: number;
  unique_visitors: number;
  device?: string;
  browser?: string;
  country?: string;
}
