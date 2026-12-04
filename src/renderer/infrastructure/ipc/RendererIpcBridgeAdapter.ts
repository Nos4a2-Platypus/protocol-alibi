import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { MetaFileEntry, WorkspaceWatchEvent } from '../../../shared/dto/MetaFileDto';
import type { SystemAlertDto } from '../../../shared/dto/SystemAlertDto';

declare global {
    interface Window {
        electronBridge?: IIpcBridge;
    }
}

export class RendererIpcBridgeAdapter implements IIpcBridge {
    private readonly fallbackFiles = new Map<string, MetaFileEntry>();
    private readonly fallbackListeners = new Set<(event: WorkspaceWatchEvent) => void>();

    public getOsUsername(): Promise<string> {
        return window.electronBridge
            ? window.electronBridge.getOsUsername()
            : Promise.resolve('Наблюдатель');
    }

    public getWorkspacePath(): Promise<string> {
        return window.electronBridge
            ? window.electronBridge.getWorkspacePath()
            : Promise.resolve('./workspace (браузерная эмуляция)');
    }

    public listWorkspaceFiles(): Promise<MetaFileEntry[]> {
        if (window.electronBridge) {
            return window.electronBridge.listWorkspaceFiles();
        }
        return Promise.resolve([...this.fallbackFiles.values()]);
    }

    public async writeWorkspaceFile(fileName: string, content: string): Promise<void> {
        if (window.electronBridge) {
            await window.electronBridge.writeWorkspaceFile(fileName, content);
            return;
        }
        this.fallbackFiles.set(fileName, { name: fileName, content, modifiedAtMs: Date.now() });
    }

    public async deleteWorkspaceFile(fileName: string): Promise<boolean> {
        if (window.electronBridge) {
            return window.electronBridge.deleteWorkspaceFile(fileName);
        }
        const deleted = this.fallbackFiles.delete(fileName);
        const files = [...this.fallbackFiles.values()];
        for (const listener of this.fallbackListeners) {
            listener({ eventType: 'rename', fileName, files });
        }
        return deleted;
    }

    public openWorkspaceFolder(): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.openWorkspaceFolder()
            : Promise.resolve();
    }

    public setWindowTitle(title: string): Promise<void> {
        document.title = title;
        return window.electronBridge
            ? window.electronBridge.setWindowTitle(title)
            : Promise.resolve();
    }

    public shakeWindow(intensity: number): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.shakeWindow(intensity)
            : Promise.resolve();
    }

    public showSystemAlert(alert: SystemAlertDto): Promise<void> {
        if (window.electronBridge) {
            return window.electronBridge.showSystemAlert(alert);
        }
        window.alert(alert.title + '\n\n' + alert.message);
        return Promise.resolve();
    }

    public setCloseGuard(enabled: boolean): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.setCloseGuard(enabled)
            : Promise.resolve();
    }

    public setCorruptedWindowState(corrupted: boolean): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.setCorruptedWindowState(corrupted)
            : Promise.resolve();
    }

    public flashWindow(): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.flashWindow()
            : Promise.resolve();
    }

    public showNativeToast(title: string, body: string): Promise<void> {
        return window.electronBridge
            ? window.electronBridge.showNativeToast(title, body)
            : Promise.resolve();
    }

    public onCloseIntercepted(listener: () => void): () => void {
        if (window.electronBridge) {
            return window.electronBridge.onCloseIntercepted(listener);
        }
        return () => undefined;
    }

    public onMinimizeIntercepted(listener: () => void): () => void {
        if (window.electronBridge) {
            return window.electronBridge.onMinimizeIntercepted(listener);
        }
        return () => undefined;
    }

    public onWorkspaceChanged(listener: (event: WorkspaceWatchEvent) => void): () => void {
        if (window.electronBridge) {
            return window.electronBridge.onWorkspaceChanged(listener);
        }
        this.fallbackListeners.add(listener);
        return () => this.fallbackListeners.delete(listener);
    }
}
