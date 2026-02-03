import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const pageSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.any().optional(),
  html: z.string().optional(),
  template: z.string().optional(),
  parentId: z.string().optional(),
  order: z.number().int().optional(),
});

async function generatePageSlug(title: string, orgId: string): Promise<string> {
  let slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const existing = await db.page.findUnique({
    where: { orgId_slug: { orgId, slug } },
  });

  if (existing) {
    const random = Math.random().toString(36).substring(2, 6);
    slug = `${slug}-${random}`;
  }

  return slug;
}

export async function POST(req: NextRequest) {
  try {
    const { orgId } = await auth();

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = pageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const slug = await generatePageSlug(validation.data.title, orgId);

    const page = await db.page.create({
      data: {
        ...validation.data,
        slug,
        orgId,
      },
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error: any) {
    console.error('Create page error:', error);
    return NextResponse.json(
      { error: 'Failed to create page', message: error.message },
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

    const pages = await db.page.findMany({
      where: { orgId },
      include: {
        parent: true,
        children: true,
      },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ pages });
  } catch (error: any) {
    console.error('Get pages error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pages', message: error.message },
      { status: 500 }
    );
  }
}
