/**
 * Event Schemas
 * Events published via Redis Pub/Sub for cross-service communication
 */

import type { Post, Comment, User, Media } from './entities';

/**
 * Base event structure
 */
export interface BaseEvent {
  eventId: string;
  timestamp: string;
  version: string;
}

/**
 * Post Published Event
 * Triggered when a post status changes to PUBLISHED
 */
export interface PostPublishedEvent extends BaseEvent {
  type: 'post.published';
  data: {
    post: Post;
    author: Pick<User, 'id' | 'name' | 'email'>;
    orgId: string;
  };
}

/**
 * Comment Posted Event
 * Triggered when a new comment is created
 */
export interface CommentPostedEvent extends BaseEvent {
  type: 'comment.posted';
  data: {
    comment: Comment;
    post: Pick<Post, 'id' | 'title' | 'slug' | 'author_id'>;
    author: Pick<User, 'id' | 'name' | 'email'>;
  };
}

/**
 * User Registered Event
 * Triggered when a new user account is created
 */
export interface UserRegisteredEvent extends BaseEvent {
  type: 'user.registered';
  data: {
    user: User;
    source: 'email' | 'oauth' | 'magic-link';
  };
}

/**
 * Media Uploaded Event
 * Triggered when media is uploaded successfully
 */
export interface MediaUploadedEvent extends BaseEvent {
  type: 'media.uploaded';
  data: {
    media: Media;
    orgId: string;
    uploadedBy: string;
  };
}

/**
 * Union type for all platform events
 */
export type PlatformEvent =
  | PostPublishedEvent
  | CommentPostedEvent
  | UserRegisteredEvent
  | MediaUploadedEvent;

/**
 * Event type literals
 */
export type EventType = PlatformEvent['type'];
