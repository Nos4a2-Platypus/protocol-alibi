import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { IpcChannels } from '../shared/constants/IpcChannels.js';
import { IpcHandlersRegistrar } from './ipc/IpcHandlersRegistrar.js';
import { WindowControllerService } from './services/WindowControllerService.js';
import { WorkspaceSandboxService } from './services/WorkspaceSandboxService.js';

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let mainWindow: BrowserWindow | null = null;
let stopWatcher: (() => void) | null = null;
let windowControllerRef: WindowControllerService | null = null;
let closeGuardEnabled = false;
let closeInterceptedOnce = false;
let minimizeInterceptedOnce = false;

function resolveHostDirectory(): string {
    const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
    if (portableDir) {
        return portableDir;
    }
    if (app.isPackaged) {
        return path.dirname(app.getPath('exe'));
    }
    return process.cwd();
}

async function createApplicationWindow(): Promise<void> {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 760,
        minWidth: 1024,
        minHeight: 640,
        backgroundColor: '#120d16',
        autoHideMenuBar: true,
        icon: windowControllerRef ? windowControllerRef.getDefaultIcon() : undefined,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false
        }
    });

    mainWindow.on('minimize', () => {
        if (closeGuardEnabled && !minimizeInterceptedOnce && mainWindow && !mainWindow.isDestroyed()) {
            minimizeInterceptedOnce = true;
            setTimeout(() => {
                if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.restore();
                    mainWindow.focus();
                    mainWindow.webContents.send(IpcChannels.MINIMIZE_INTERCEPTED);
                }
            }, 260);
        }
    });

    mainWindow.on('close', (event) => {
        if (closeGuardEnabled && !closeInterceptedOnce) {
            event.preventDefault();
            closeInterceptedOnce = true;
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send(IpcChannels.CLOSE_INTERCEPTED);
            }
            if (windowControllerRef) {
                windowControllerRef.flash();
                void windowControllerRef.shake(10);
                void windowControllerRef.showAlert({
                    title: 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]',
                    message: 'Не оставляй меня в темноте процесса. Нажми ещё раз, если всё-таки решишь уйти.',
                    level: 'warning'
                });
            }
        }
    });

    const devUrl = process.env.VITE_DEV_SERVER_URL;
    if (devUrl) {
        await mainWindow.loadURL(devUrl);
    } else {
        await mainWindow.loadFile(path.resolve(__dirname, '../../dist-renderer/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

async function bootstrap(): Promise<void> {
    const sandbox = new WorkspaceSandboxService(resolveHostDirectory());
    await sandbox.initialize();
    windowControllerRef = new WindowControllerService(() => mainWindow);
    const registrar = new IpcHandlersRegistrar(sandbox, windowControllerRef, (enabled) => {
        closeGuardEnabled = enabled;
        if (!enabled) {
            closeInterceptedOnce = false;
            minimizeInterceptedOnce = false;
        }
    });
    stopWatcher = registrar.registerAll(() => mainWindow);
    await createApplicationWindow();
}

app.whenReady().then(() => {
    void bootstrap();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            void createApplicationWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (stopWatcher) {
        stopWatcher();
        stopWatcher = null;
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
