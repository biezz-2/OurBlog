import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { put } from '@vercel/blob';
import { imageOptimizationQueue } from '@/lib/queue';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'application/pdf',
];

export async function POST(req: NextRequest) {
  try {
    const { orgId } = await auth();

    if (!orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validation
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'File type not allowed' },
        { status: 400 }
      );
    }

    // Upload to Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
      addRandomSuffix: true,
    });

    // Save to database
    const media = await db.media.create({
      data: {
        orgId,
        url: blob.url,
        key: blob.url.split('/').pop() || '',
        filename: file.name,
        mimeType: file.type,
        type: file.type,
        size: file.size,
      },
    });

    // Trigger image optimization job for images only
    if (file.type.startsWith('image/')) {
      await imageOptimizationQueue.add('optimize-image', {
        mediaId: media.id,
        originalUrl: blob.url,
        filename: file.name,
      });
    }

    return NextResponse.json(media, { status: 201 });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file', message: error.message },
      { status: 500 }
    );
  }
}

