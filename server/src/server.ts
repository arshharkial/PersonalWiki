
import fastify from 'fastify';
import cors from '@fastify/cors';
import { fileRoutes } from './routes';

const server = fastify({ logger: true });

server.register(cors, {
    origin: '*', // Allow all for local development
});

server.register(fileRoutes, { prefix: '/api' });

const start = async () => {
    try {
        await server.listen({ port: 3001 });
        console.log('Server running at http://localhost:3001');
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};

start();
