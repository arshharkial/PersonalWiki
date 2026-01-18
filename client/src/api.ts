
const API_BASE = 'http://localhost:3001/api';

export const api = {
    fetchFiles: async (): Promise<string[]> => {
        const res = await fetch(`${API_BASE}/files`);
        return res.json();
    },

    loadFile: async (filename: string): Promise<{ content: string }> => {
        const res = await fetch(`${API_BASE}/file/${filename}`);
        return res.json();
    },

    saveFile: async (filename: string, content: string): Promise<void> => {
        await fetch(`${API_BASE}/file`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename, content }),
        });
    },

    sync: async (): Promise<{ success: boolean; message: string }> => {
        const res = await fetch(`${API_BASE}/sync`, { method: 'POST' });
        return res.json();
    }
};
