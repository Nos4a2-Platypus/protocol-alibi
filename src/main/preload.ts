import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels } from '../shared/constants/IpcChannels.js';
import type { IIpcBridge } from '../shared/contracts/IIpcBridge.js';
import type { WorkspaceWatchEvent } from '../shared/dto/MetaFileDto.js';
import type { SystemAlertDto } from '../shared/dto/SystemAlertDto.js';

const bridge: IIpcBridge = {
    getOsUsername: () => ipcRenderer.invoke(IpcChannels.GET_OS_USERNAME),
    getWorkspacePath: () => ipcRenderer.invoke(IpcChannels.GET_WORKSPACE_PATH),
    listWorkspaceFiles: () => ipcRenderer.invoke(IpcChannels.LIST_WORKSPACE_FILES),
    writeWorkspaceFile: (fileName: string, content: string) =>
        ipcRenderer.invoke(IpcChannels.WRITE_WORKSPACE_FILE, fileName, content),
    deleteWorkspaceFile: (fileName: string) =>
        ipcRenderer.invoke(IpcChannels.DELETE_WORKSPACE_FILE, fileName),
    openWorkspaceFolder: () => ipcRenderer.invoke(IpcChannels.OPEN_WORKSPACE_FOLDER),
    setWindowTitle: (title: string) => ipcRenderer.invoke(IpcChannels.SET_WINDOW_TITLE, title),
    shakeWindow: (intensity: number) => ipcRenderer.invoke(IpcChannels.SHAKE_WINDOW, intensity),
    showSystemAlert: (alert: SystemAlertDto) =>
        ipcRenderer.invoke(IpcChannels.SHOW_SYSTEM_ALERT, alert),
    setCloseGuard: (enabled: boolean) => ipcRenderer.invoke(IpcChannels.SET_CLOSE_GUARD, enabled),
    setCorruptedWindowState: (corrupted: boolean) =>
        ipcRenderer.invoke(IpcChannels.SET_CORRUPTED_ICON, corrupted),
    flashWindow: () => ipcRenderer.invoke(IpcChannels.FLASH_WINDOW),
    showNativeToast: (title: string, body: string) =>
        ipcRenderer.invoke(IpcChannels.SHOW_NATIVE_TOAST, title, body),
    onCloseIntercepted: (listener: () => void) => {
        const wrapped = () => listener();
        ipcRenderer.on(IpcChannels.CLOSE_INTERCEPTED, wrapped);
        return () => {
            ipcRenderer.removeListener(IpcChannels.CLOSE_INTERCEPTED, wrapped);
        };
    },
    onMinimizeIntercepted: (listener: () => void) => {
        const wrapped = () => listener();
        ipcRenderer.on(IpcChannels.MINIMIZE_INTERCEPTED, wrapped);
        return () => {
            ipcRenderer.removeListener(IpcChannels.MINIMIZE_INTERCEPTED, wrapped);
        };
    },
    onWorkspaceChanged: (listener: (event: WorkspaceWatchEvent) => void) => {
        const wrapped = (_evt: unknown, payload: WorkspaceWatchEvent) => listener(payload);
        ipcRenderer.on(IpcChannels.WORKSPACE_CHANGED, wrapped);
        return () => {
            ipcRenderer.removeListener(IpcChannels.WORKSPACE_CHANGED, wrapped);
        };
    }
};

contextBridge.exposeInMainWorld('electronBridge', bridge);
