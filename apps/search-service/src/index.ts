import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import winston from 'winston';
import dotenv from 'dotenv';
import { MeiliSearch } from 'meilisearch';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;
const MEILI_HOST = process.env.MEILI_HOST || 'http://localhost:7700';
const MEILI_MASTER_KEY = process.env.MEILI_MASTER_KEY || 'masterKey';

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

// Meilisearch client
const client = new MeiliSearch({
  host: MEILI_HOST,
  apiKey: MEILI_MASTER_KEY,
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'search-service' });
});

// Search posts
app.get('/api/search', async (req, res) => {
  const { q, orgId } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Query parameter "q" is required' });
  }

  try {
    const index = client.index('posts');
    const searchParams: any = {
      limit: 20,
    };

    if (orgId) {
      searchParams.filter = `orgId = ${orgId}`;
    }

    const results = await index.search(q as string, searchParams);
    res.json(results);
  } catch (error) {
    logger.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Sync post (called by content-service or via queue)
app.post('/api/sync', async (req, res) => {
  const { post } = req.body;

  if (!post) {
    return res.status(400).json({ error: 'Post data is required' });
  }

  try {
    const index = client.index('posts');
    
    // Ensure index exists and settings are correct (can be moved to init)
    await index.updateFilterableAttributes(['orgId', 'status']);
    
    const task = await index.addDocuments([post]);
    res.json({ status: 'enqueued', task });
  } catch (error) {
    logger.error('Sync error:', error);
    res.status(500).json({ error: 'Sync failed' });
  }
});

app.listen(PORT, () => {
  logger.info(`🔍 Search Service running on http://localhost:${PORT}`);
});
