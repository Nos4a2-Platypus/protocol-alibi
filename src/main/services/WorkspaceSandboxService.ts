import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { shell } from 'electron';
import type { IWorkspaceSandbox } from '../contracts/IWorkspaceSandbox.js';
import type { MetaFileEntry, WorkspaceWatchEvent } from '../../shared/dto/MetaFileDto.js';

export class WorkspaceSandboxService implements IWorkspaceSandbox {
    private readonly rootPath: string;
    private activeWriteCount = 0;
    private lockReleaseTimer: NodeJS.Timeout | null = null;

    constructor(baseDirectory: string) {
        this.rootPath = path.resolve(baseDirectory, 'workspace');
    }

    public async initialize(): Promise<void> {
        await fs.mkdir(this.rootPath, { recursive: true });
    }

    public getRootPath(): string {
        return this.rootPath;
    }

    public async listFiles(): Promise<MetaFileEntry[]> {
        await this.initialize();
        const names = await fs.readdir(this.rootPath);
        const entries: MetaFileEntry[] = [];
        for (const name of names) {
            const entry = await this.readEntrySafely(name);
            if (entry) {
                entries.push(entry);
            }
        }
        return entries.sort((a, b) => a.name.localeCompare(b.name));
    }

    public async writeFile(fileName: string, content: string): Promise<void> {
        await this.initialize();
        const targetPath = this.resolveSafeFilePath(fileName);
        this.acquireWriteLock();
        try {
            await fs.writeFile(targetPath, content, 'utf-8');
        } finally {
            this.releaseWriteLock();
        }
    }

    public async deleteFile(fileName: string): Promise<boolean> {
        const targetPath = this.resolveSafeFilePath(fileName);
        this.acquireWriteLock();
        try {
            await fs.unlink(targetPath);
            return true;
        } catch {
            return false;
        } finally {
            this.releaseWriteLock();
        }
    }

    public async openInExplorer(): Promise<void> {
        await this.initialize();
        await shell.openPath(this.rootPath);
    }

    public startWatching(onChange: (event: WorkspaceWatchEvent) => void): () => void {
        fsSync.mkdirSync(this.rootPath, { recursive: true });
        let timer: NodeJS.Timeout | null = null;
        const watcher = fsSync.watch(this.rootPath, (eventType, rawName) => {
            if (this.isWriteLocked() || !rawName) {
                return;
            }
            if (timer) {
                clearTimeout(timer);
            }
            timer = setTimeout(() => {
                void this.emitWatchUpdate(eventType, String(rawName), onChange);
            }, 120);
        });
        return () => {
            if (timer) {
                clearTimeout(timer);
            }
            if (this.lockReleaseTimer) {
                clearTimeout(this.lockReleaseTimer);
                this.lockReleaseTimer = null;
            }
            watcher.close();
        };
    }

    private acquireWriteLock(): void {
        if (this.lockReleaseTimer) {
            clearTimeout(this.lockReleaseTimer);
            this.lockReleaseTimer = null;
        }
        this.activeWriteCount += 1;
    }

    private releaseWriteLock(): void {
        this.activeWriteCount = Math.max(0, this.activeWriteCount - 1);
        if (this.activeWriteCount === 0) {
            if (this.lockReleaseTimer) {
                clearTimeout(this.lockReleaseTimer);
            }
            this.lockReleaseTimer = setTimeout(() => {
                this.lockReleaseTimer = null;
            }, 220);
        }
    }

    private isWriteLocked(): boolean {
        return this.activeWriteCount > 0 || this.lockReleaseTimer !== null;
    }

    private async emitWatchUpdate(
        eventType: 'rename' | 'change',
        fileName: string,
        onChange: (event: WorkspaceWatchEvent) => void
    ): Promise<void> {
        const files = await this.listFiles();
        onChange({ eventType, fileName, files });
    }

    private async readEntrySafely(name: string): Promise<MetaFileEntry | null> {
        const fullPath = this.resolveSafeFilePath(name);
        for (let attempt = 0; attempt < 3; attempt += 1) {
            try {
                const stat = await fs.stat(fullPath);
                if (!stat.isFile()) {
                    return null;
                }
                const content = await fs.readFile(fullPath, 'utf-8');
                return { name, content, modifiedAtMs: stat.mtimeMs };
            } catch (err) {
                const code = (err as NodeJS.ErrnoException)?.code;
                if ((code === 'EBUSY' || code === 'EPERM') && attempt < 2) {
                    await new Promise((resolve) => setTimeout(resolve, 45));
                    continue;
                }
                return null;
            }
        }
        return null;
    }

    private resolveSafeFilePath(fileName: string): string {
        const cleanName = path.basename(fileName.trim());
        if (!cleanName || cleanName === '.' || cleanName === '..') {
            throw new Error(`Invalid sandbox file name: ${fileName}`);
        }
        const resolved = path.resolve(this.rootPath, cleanName);
        if (!resolved.startsWith(this.rootPath + path.sep)) {
            throw new Error(`Sandbox escape attempt blocked: ${fileName}`);
        }
        return resolved;
    }
}