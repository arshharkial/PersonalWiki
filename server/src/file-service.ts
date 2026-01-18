
import fs from 'fs/promises';
import path from 'path';

export class FileService {
    private dataDir: string;

    constructor() {
        // Assuming the server is run from the 'server' directory
        this.dataDir = path.resolve(process.cwd(), '../data');
        this.ensureDataDir();
    }

    private async ensureDataDir() {
        try {
            await fs.access(this.dataDir);
        } catch {
            await fs.mkdir(this.dataDir, { recursive: true });
        }
    }

    async listFiles(): Promise<string[]> {
        try {
            const files = await fs.readdir(this.dataDir);
            return files.filter(f => f.endsWith('.md'));
        } catch (error) {
            console.error('Error listing files:', error);
            return [];
        }
    }

    async readFile(filename: string): Promise<string> {
        try {
            const filePath = path.join(this.dataDir, filename);
            // Prevent directory traversal
            if (!filePath.startsWith(this.dataDir)) {
                throw new Error('Invalid file path');
            }
            return await fs.readFile(filePath, 'utf-8');
        } catch (error) {
            console.error(`Error reading file ${filename}:`, error);
            return '';
        }
    }

    async saveFile(filename: string, content: string): Promise<void> {
        try {
            if (!filename.endsWith('.md')) {
                filename += '.md';
            }
            const filePath = path.join(this.dataDir, filename);
            // Prevent directory traversal
            if (!filePath.startsWith(this.dataDir)) {
                throw new Error('Invalid file path');
            }
            await fs.writeFile(filePath, content, 'utf-8');
        } catch (error) {
            console.error(`Error saving file ${filename}:`, error);
            throw error;
        }
    }
}
