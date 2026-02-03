import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const { orgId } = await auth();
    const { identifier } = await params;

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if identifier is UUID
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(identifier);

    // Verify post belongs to org
    const post = await db.post.findUnique({
      where: isUuid ? { id: identifier, orgId } : { slug: identifier, orgId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const revisions = await db.postRevision.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({ revisions });
  } catch (error: any) {
    console.error('Get revisions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch revisions', message: error.message },
      { status: 500 }
    );
  }
}
