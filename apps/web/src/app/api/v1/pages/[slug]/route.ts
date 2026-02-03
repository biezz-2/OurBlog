import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const updatePageSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  content: z.any().optional(),
  html: z.string().optional(),
  template: z.string().optional(),
  parentId: z.string().nullable().optional(),
  order: z.number().int().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { orgId } = await auth();
    const { slug } = await params;

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const page = await db.page.findUnique({
      where: { orgId_slug: { orgId, slug } },
      include: {
        parent: true,
        children: true,
      },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error: any) {
    console.error('Get page error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page', message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { orgId } = await auth();
    const { slug } = await params;

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = updatePageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const page = await db.page.update({
      where: { orgId_slug: { orgId, slug } },
      data: validation.data,
    });

    return NextResponse.json(page);
  } catch (error: any) {
    console.error('Update page error:', error);
    return NextResponse.json(
      { error: 'Failed to update page', message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { orgId } = await auth();
    const { slug } = await params;

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await db.page.delete({
      where: { orgId_slug: { orgId, slug } },
    });

    return NextResponse.json({ message: 'Page deleted successfully' });
  } catch (error: any) {
    console.error('Delete page error:', error);
    return NextResponse.json(
      { error: 'Failed to delete page', message: error.message },
      { status: 500 }
    );
  }
}
