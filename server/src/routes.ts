
import { FastifyInstance } from 'fastify';
import { FileService } from './file-service';
import { GitService } from './git-service';

const fileService = new FileService();
const gitService = new GitService();

export async function fileRoutes(fastify: FastifyInstance) {
    fastify.get('/files', async (request, reply) => {
        const files = await fileService.listFiles();
        return files;
    });

    fastify.get('/file/:filename', async (request, reply) => {
        const { filename } = request.params as { filename: string };
        const content = await fileService.readFile(filename);
        return { content };
    });

    fastify.post('/file', async (request, reply) => {
        const { filename, content } = request.body as { filename: string; content: string };
        await fileService.saveFile(filename, content);
        return { success: true };
    });

    fastify.post('/sync', async (request, reply) => {
        const result = await gitService.sync();
        return result;
    });
}
