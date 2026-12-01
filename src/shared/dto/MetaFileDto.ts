/** Represents a single file inside the isolated ./workspace/ directory. */
export interface MetaFileEntry {
    name: string;
    content: string;
    modifiedAtMs: number;
}

/** Represents a filesystem mutation event emitted from ./workspace/. */
export interface WorkspaceWatchEvent {
    eventType: 'rename' | 'change' | 'sync';
    fileName: string;
    files: MetaFileEntry[];
}