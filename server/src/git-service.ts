
import simpleGit, { SimpleGit } from 'simple-git';
import path from 'path';

export class GitService {
    private git: SimpleGit;
    private dataDir: string;

    constructor() {
        this.dataDir = path.resolve(process.cwd(), '../data');
        this.git = simpleGit(this.dataDir);
    }

    async sync(): Promise<{ success: boolean; message: string }> {
        try {
            // Check if it's a git repo
            const isRepo = await this.git.checkIsRepo();
            if (!isRepo) {
                // Option: Initialize if not a repo? Or just fail? 
                // For now, let's try to initialize if not, but user might want to clone.
                // We'll assume user handles repo setup in data/ manually or we init.
                await this.git.init();
            }

            await this.git.add('.');
            const status = await this.git.status();
            if (status.created.length > 0 || status.modified.length > 0 || status.deleted.length > 0) {
                await this.git.commit('Backup: ' + new Date().toISOString());
            }

            // Attempt to pull and push if remote exists
            const remotes = await this.git.getRemotes();
            if (remotes.length > 0) {
                try {
                    await this.git.pull('origin', 'main', { '--rebase': null });
                    await this.git.push('origin', 'main');
                    return { success: true, message: 'Synced with remote.' };
                } catch (e) {
                    console.error('Remote sync failed:', e);
                    return { success: true, message: 'Local commit success, but remote sync failed (offline?).' };
                }
            }

            return { success: true, message: 'Local changes committed.' };
        } catch (error) {
            console.error('Git sync error:', error);
            return { success: false, message: 'Sync failed.' };
        }
    }
}
