import type { MetaFileEntry, WorkspaceWatchEvent } from '../dto/MetaFileDto.js';
import type { SystemAlertDto } from '../dto/SystemAlertDto.js';

/** Strict IPC contract exposed to the Renderer process via contextBridge. */
export interface IIpcBridge {
    /** @returns Active OS account username for 4th-wall immersion. */
    getOsUsername(): Promise<string>;
    /** @returns Absolute path to the isolated ./workspace/ directory. */
    getWorkspacePath(): Promise<string>;
    /** @returns All currently readable files inside ./workspace/. */
    listWorkspaceFiles(): Promise<MetaFileEntry[]>;
    /** Writes or overwrites a UTF-8 file strictly inside ./workspace/. */
    writeWorkspaceFile(fileName: string, content: string): Promise<void>;
    /** @returns True if the file existed and was deleted from ./workspace/. */
    deleteWorkspaceFile(fileName: string): Promise<boolean>;
    /** Opens the ./workspace/ directory in the native OS file manager. */
    openWorkspaceFolder(): Promise<void>;
    /** Updates the native application window title bar. */
    setWindowTitle(title: string): Promise<void>;
    /** Triggers physical vibration of the native window frame. */
    shakeWindow(intensity: number): Promise<void>;
    /** Displays a native OS message box. */
    showSystemAlert(alert: SystemAlertDto): Promise<void>;
    /** Subscribes to live filesystem changes inside ./workspace/. @returns Unsubscribe function. */
    onWorkspaceChanged(listener: (event: WorkspaceWatchEvent) => void): () => void;
}