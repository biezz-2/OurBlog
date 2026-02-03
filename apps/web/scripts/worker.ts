import { Worker } from 'bullmq';
import Redis from 'ioredis';
import sharp from 'sharp';
import { db } from '../src/lib/db';
import { put } from '@vercel/blob';
import fetch from 'node-fetch';

const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

interface ImageOptimizationJob {
  mediaId: string;
  originalUrl: string;
  filename: string;
}

const worker = new Worker<ImageOptimizationJob>(
  'image-optimization',
  async (job) => {
    const { mediaId, originalUrl, filename } = job.data;

    console.log(`Processing image optimization for media ${mediaId}`);

    try {
      // Download original image
      const response = await fetch(originalUrl);
      const buffer = Buffer.from(await response.arrayBuffer());

      // Generate different sizes
      const sizes = [
        { name: 'thumb', width: 150, height: 150 },
        { name: 'medium', width: 800, height: 600 },
        { name: 'large', width: 1920, height: 1080 },
      ];

      const optimizedImages: Record<string, string> = {};

      for (const size of sizes) {
        // Resize and convert to WebP
        const optimized = await sharp(buffer)
          .resize(size.width, size.height, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toBuffer();

        // Upload optimized version
        const blob = await put(
          `${size.name}-${filename.replace(/\.[^/.]+$/, '.webp')}`,
          optimized,
          {
            access: 'public',
            addRandomSuffix: true,
          }
        );

        optimizedImages[`${size.name}Url`] = blob.url;
      }

      // Get image dimensions
      const metadata = await sharp(buffer).metadata();

      // Update media record with optimized URLs
      await db.media.update({
        where: { id: mediaId },
        data: {
          thumbUrl: optimizedImages.thumbUrl,
          mediumUrl: optimizedImages.mediumUrl,
          largeUrl: optimizedImages.largeUrl,
          width: metadata.width,
          height: metadata.height,
        },
      });

      console.log(`Successfully optimized media ${mediaId}`);
    } catch (error) {
      console.error(`Failed to optimize media ${mediaId}:`, error);
      throw error;
    }
  },
  { connection }
);

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log('Image optimization worker started');
