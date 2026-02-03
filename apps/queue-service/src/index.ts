import express from 'express';
import { Worker, Queue, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';
import winston from 'winston';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3005;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Redis connection
const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null
});

// Queue definitions
const queues = {
  notifications: new Queue('notifications', { connection }),
  searchSync: new Queue('search-sync', { connection }),
};

// Workers
const notificationWorker = new Worker('notifications', async job => {
  logger.info(`Processing notification job ${job.id}:`, job.data);
  // Simulate sending email/notification
  await new Promise(resolve => setTimeout(resolve, 1000));
  logger.info(`Notification sent to ${job.data.email}`);
}, { connection });

const searchSyncWorker = new Worker('search-sync', async job => {
  logger.info(`Processing search sync job ${job.id}:`, job.data);
  // Ideally this would call the search service API or use the Meili client directly
  // For microservices separation, calling the Search Service API is cleaner but slower.
  // Or having shared logic. For now, we'll simulate it.
  
  // Example: POST to http://search-service:3004/api/sync
  // axios.post('http://search-service:3004/api/sync', { post: job.data.post })
  
  await new Promise(resolve => setTimeout(resolve, 500));
  logger.info(`Post ${job.data.post.id} synced to search index`);
}, { connection });

// Express app for health check and triggering jobs manually (for testing)
const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'queue-service' });
});

app.post('/api/jobs/notification', async (req, res) => {
  const { email, message } = req.body;
  await queues.notifications.add('send-email', { email, message });
  res.json({ status: 'queued', type: 'notification' });
});

app.post('/api/jobs/search-sync', async (req, res) => {
  const { post } = req.body;
  await queues.searchSync.add('sync-post', { post });
  res.json({ status: 'queued', type: 'search-sync' });
});

app.listen(PORT, () => {
  logger.info(`🐇 Queue Service running on http://localhost:${PORT}`);
});
