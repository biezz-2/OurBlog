import fastify, { FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import { db, withTenant } from '@repo/db';

const server = fastify({ logger: true });

server.register(cors, {
  origin: '*',
});

server.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
  return { status: 'ok', service: 'content-service' };
});

// GET /api/posts
server.get('/api/posts', async (request: FastifyRequest, reply: FastifyReply) => {
  const orgId = request.headers['x-org-id'] as string;
  if (!orgId) {
    return reply.status(400).send({ error: 'Missing x-org-id header' });
  }

  const tenantDb = withTenant(orgId);
  const posts = await tenantDb.post.findMany({
    orderBy: { createdAt: 'desc' }
  });
  return { posts };
});

// POST /api/posts
interface CreatePostBody {
  title: string;
  slug: string;
  content?: any;
  authorId: number;
}

server.post<{ Body: CreatePostBody }>('/api/posts', async (request, reply) => {
  const orgId = request.headers['x-org-id'] as string;
  if (!orgId) {
    return reply.status(400).send({ error: 'Missing x-org-id header' });
  }
  
  const { title, slug, content, authorId } = request.body;
  const tenantDb = withTenant(orgId);

  try {
    const post = await tenantDb.post.create({
        data: {
            title,
            slug,
            content: content ?? {},
            authorId, // In real app, this comes from auth token
            orgId // Explicitly needed if withTenant doesn't inject it for create (it should, but safety first or check implementation)
        }
    });
    return post;
  } catch (e) {
    request.log.error(e);
    return reply.status(500).send({ error: 'Failed to create post' });
  }
});

const start = async () => {
  try {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3002;
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`Content Service running at http://localhost:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
