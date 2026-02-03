import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PostService } from '@/lib/services/post-service';
import { db } from '@/lib/db';
import { PostStatus } from '@repo/db';
import { z } from 'zod';

const createPostSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.any().optional(),
  html: z.string().optional(),
  excerpt: z.string().max(200).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED']).optional(),
  featuredImageId: z.string().optional(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { orgId, userId } = await auth();

    if (!orgId || !userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's numeric ID
    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const validation = createPostSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { categoryIds, tagIds, ...postData } = validation.data;

    const post = await PostService.createPost({
      ...postData,
      orgId,
      authorId: user.id,
    });

    // Connect categories and tags if provided
    if (categoryIds && categoryIds.length > 0) {
      await db.post.update({
        where: { id: post.id },
        data: {
          categories: {
            connect: categoryIds.map((id) => ({ id })),
          },
        },
      });
    }

    if (tagIds && tagIds.length > 0) {
      await db.post.update({
        where: { id: post.id },
        data: {
          tags: {
            connect: tagIds.map((id) => ({ id })),
          },
        },
      });
    }

    return NextResponse.json(post, { status: 201 });
  } catch (error: any) {
    console.error('Create post error:', error);
    return NextResponse.json(
      { error: 'Failed to create post', message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { orgId } = await auth();

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as PostStatus | null;
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);

    const where: any = { orgId };

    if (status) {
      where.status = status;
    }

    if (category) {
      where.categories = {
        some: { slug: category },
      };
    }

    if (tag) {
      where.tags = {
        some: { slug: tag },
      };
    }

    const [posts, total] = await Promise.all([
      db.post.findMany({
        where,
        include: {
          author: {
            select: { name: true, avatarUrl: true },
          },
          categories: true,
          tags: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.post.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Get posts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts', message: error.message },
      { status: 500 }
    );
  }
}
