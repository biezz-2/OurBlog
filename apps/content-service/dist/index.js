"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const db_1 = require("@repo/db");
const server = (0, fastify_1.default)({ logger: true });
server.register(cors_1.default, {
    origin: '*',
});
server.get('/health', async (request, reply) => {
    return { status: 'ok', service: 'content-service' };
});
// GET /api/posts
server.get('/api/posts', async (request, reply) => {
    const orgId = request.headers['x-org-id'];
    if (!orgId) {
        return reply.status(400).send({ error: 'Missing x-org-id header' });
    }
    const tenantDb = (0, db_1.withTenant)(orgId);
    const posts = await tenantDb.post.findMany({
        orderBy: { createdAt: 'desc' }
    });
    return { posts };
});
server.post('/api/posts', async (request, reply) => {
    const orgId = request.headers['x-org-id'];
    if (!orgId) {
        return reply.status(400).send({ error: 'Missing x-org-id header' });
    }
    const { title, slug, content, authorId } = request.body;
    const tenantDb = (0, db_1.withTenant)(orgId);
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
    }
    catch (e) {
        request.log.error(e);
        return reply.status(500).send({ error: 'Failed to create post' });
    }
});
const start = async () => {
    try {
        const port = process.env.PORT ? parseInt(process.env.PORT) : 3002;
        await server.listen({ port, host: '0.0.0.0' });
        console.log(`Content Service running at http://localhost:${port}`);
    }
    catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};
start();
