import type { MetaFileEntry, WorkspaceWatchEvent } from '../dto/MetaFileDto.js';
import type { SystemAlertDto } from '../dto/SystemAlertDto.js';

export interface IIpcBridge {
    getOsUsername(): Promise<string>;
    getWorkspacePath(): Promise<string>;
    listWorkspaceFiles(): Promise<MetaFileEntry[]>;
    writeWorkspaceFile(fileName: string, content: string): Promise<void>;
    deleteWorkspaceFile(fileName: string): Promise<boolean>;
    openWorkspaceFolder(): Promise<void>;
    setWindowTitle(title: string): Promise<void>;
    shakeWindow(intensity: number): Promise<void>;
    showSystemAlert(alert: SystemAlertDto): Promise<void>;
    setCloseGuard(enabled: boolean): Promise<void>;
    setCorruptedWindowState(corrupted: boolean): Promise<void>;
    flashWindow(): Promise<void>;
    showNativeToast(title: string, body: string): Promise<void>;
    onCloseIntercepted(listener: () => void): () => void;
    onMinimizeIntercepted(listener: () => void): () => void;
    onWorkspaceChanged(listener: (event: WorkspaceWatchEvent) => void): () => void;
}
