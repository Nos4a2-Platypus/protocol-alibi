import os from 'node:os';
import { ipcMain, type BrowserWindow } from 'electron';
import { IpcChannels } from '../../shared/constants/IpcChannels.js';
import type { SystemAlertDto } from '../../shared/dto/SystemAlertDto.js';
import type { IWindowController } from '../contracts/IWindowController.js';
import type { IWorkspaceSandbox } from '../contracts/IWorkspaceSandbox.js';

export class IpcHandlersRegistrar {
    private readonly sandbox: IWorkspaceSandbox;
    private readonly windowController: IWindowController;
    private readonly onSetCloseGuard: (enabled: boolean) => void;

    constructor(
        sandbox: IWorkspaceSandbox,
        windowController: IWindowController,
        onSetCloseGuard: (enabled: boolean) => void
    ) {
        this.sandbox = sandbox;
        this.windowController = windowController;
        this.onSetCloseGuard = onSetCloseGuard;
    }

    public registerAll(getWindow: () => BrowserWindow | null): () => void {
        this.registerWorkspaceHandlers();
        this.registerWindowHandlers();
        return this.sandbox.startWatching((event) => {
            const win = getWindow();
            if (win && !win.isDestroyed()) {
                win.webContents.send(IpcChannels.WORKSPACE_CHANGED, event);
            }
        });
    }

    private registerWorkspaceHandlers(): void {
        ipcMain.handle(IpcChannels.GET_OS_USERNAME, () => os.userInfo().username);
        ipcMain.handle(IpcChannels.GET_WORKSPACE_PATH, () => this.sandbox.getRootPath());
        ipcMain.handle(IpcChannels.LIST_WORKSPACE_FILES, () => this.sandbox.listFiles());
        ipcMain.handle(
            IpcChannels.WRITE_WORKSPACE_FILE,
            (_event, fileName: string, content: string) => this.sandbox.writeFile(fileName, content)
        );
        ipcMain.handle(IpcChannels.DELETE_WORKSPACE_FILE, (_event, fileName: string) =>
            this.sandbox.deleteFile(fileName)
        );
        ipcMain.handle(IpcChannels.OPEN_WORKSPACE_FOLDER, () => this.sandbox.openInExplorer());
    }

    private registerWindowHandlers(): void {
        ipcMain.handle(IpcChannels.SET_WINDOW_TITLE, (_event, title: string) =>
            this.windowController.setTitle(title)
        );
        ipcMain.handle(IpcChannels.SHAKE_WINDOW, (_event, intensity: number) =>
            this.windowController.shake(intensity)
        );
        ipcMain.handle(IpcChannels.SHOW_SYSTEM_ALERT, (_event, alert: SystemAlertDto) =>
            this.windowController.showAlert(alert)
        );
        ipcMain.handle(IpcChannels.SET_CLOSE_GUARD, (_event, enabled: boolean) => {
            this.onSetCloseGuard(enabled);
        });
        ipcMain.handle(IpcChannels.SET_CORRUPTED_ICON, (_event, corrupted: boolean) => {
            this.windowController.setCorruptedState(corrupted);
        });
        ipcMain.handle(IpcChannels.FLASH_WINDOW, () => {
            this.windowController.flash();
        });
        ipcMain.handle(IpcChannels.SHOW_NATIVE_TOAST, (_event, title: string, body: string) => {
            this.windowController.showNativeToast(title, body);
        });
    }
}
