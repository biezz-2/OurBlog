import { db } from '@/lib/db';
import { redis } from '@/lib/redis';
import { Post, PostStatus, Prisma } from '@repo/db';

export class PostService {
  private static async generateSlug(title: string, orgId: string): Promise<string> {
    let slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Check urgency
    const existing = await db.post.findUnique({
      where: {
        orgId_slug: {
          orgId,
          slug,
        },
      },
    });

    if (existing) {
      // Generate 4 generic random characters
      const random = Math.random().toString(36).substring(2, 6);
      slug = `${slug}-${random}`;
    }

    return slug;
  }

  static async createPost(data: {
    title: string;
    content?: any;
    orgId: string;
    authorId: number;
    status?: PostStatus;
  }) {
    const slug = await this.generateSlug(data.title, data.orgId);

    return db.post.create({
      data: {
        ...data,
        slug,
      },
    });
  }

  static async updatePost(
    id: string,
    orgId: string,
    data: Prisma.PostUpdateInput,
    userId: number
  ) {
    // 1. Get current post for versioning
    const currentPost = await db.post.findUnique({
      where: { id, orgId },
    });

    if (!currentPost) {
      throw new Error('Post not found');
    }

    // 2. Create Revision if content changed
    if (data.content || data.title || data.html) {
      await db.postRevision.create({
        data: {
          postId: id,
          content: currentPost.content ?? Prisma.JsonNull,
          html: currentPost.html,
          title: currentPost.title,
          excerpt: currentPost.excerpt,
        },
      });

      // 3. Cleanup old revisions (keep last 10)
      const revisionsCount = await db.postRevision.count({
        where: { postId: id },
      });

      if (revisionsCount > 10) {
        const oldestRevisions = await db.postRevision.findMany({
          where: { postId: id },
          orderBy: { createdAt: 'asc' },
          take: revisionsCount - 10,
          select: { id: true },
        });

        if (oldestRevisions.length > 0) {
          await db.postRevision.deleteMany({
            where: {
              id: { in: oldestRevisions.map((r) => r.id) },
            },
          });
        }
      }
    }

    // 4. Update Post
    return db.post.update({
      where: { id, orgId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  static async getPost(slug: string, orgId: string) {
    return db.post.findUnique({
      where: {
        orgId_slug: {
          orgId,
          slug,
        },
      },
      include: {
        author: {
          select: { name: true, avatarUrl: true },
        },
        tags: true,
        categories: true,
      },
    });
  }

  static async saveDraft(postId: string, content: any) {
    const key = `post:draft:${postId}`;
    // Save for 24 hours
    await redis.set(key, JSON.stringify(content), { ex: 86400 });
  }

  static async getDraft(postId: string) {
    const key = `post:draft:${postId}`;
    const data = await redis.get(key);
    return data ? (typeof data === 'string' ? JSON.parse(data) : data) : null;
  }
}

