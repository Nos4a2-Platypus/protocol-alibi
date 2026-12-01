import type { MetaFileEntry, WorkspaceWatchEvent } from '../../shared/dto/MetaFileDto.js';

/** Contract for safe, traversal-proof file operations within ./workspace/. */
export interface IWorkspaceSandbox {
    /** Ensures the ./workspace/ folder exists on disk. */
    initialize(): Promise<void>;
    /** @returns Resolved root path of the sandbox directory. */
    getRootPath(): string;
    /** @returns Sorted list of files currently inside ./workspace/. */
    listFiles(): Promise<MetaFileEntry[]>;
    /** Writes UTF-8 content to a sanitized file path inside ./workspace/. */
    writeFile(fileName: string, content: string): Promise<void>;
    /** @returns True if deleted, false if not found. */
    deleteFile(fileName: string): Promise<boolean>;
    /** Launches the OS explorer focused on ./workspace/. */
    openInExplorer(): Promise<void>;
    /** Begins watching ./workspace/ for external edits by the player. @returns Stop watcher callback. */
    startWatching(onChange: (event: WorkspaceWatchEvent) => void): () => void;
}