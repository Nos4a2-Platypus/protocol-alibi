import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { IpcHandlersRegistrar } from './ipc/IpcHandlersRegistrar.js';
import { WindowControllerService } from './services/WindowControllerService.js';
import { WorkspaceSandboxService } from './services/WorkspaceSandboxService.js';

let mainWindow: BrowserWindow | null = null;
let stopWatcher: (() => void) | null = null;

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
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false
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
    const windowController = new WindowControllerService(() => mainWindow);
    const registrar = new IpcHandlersRegistrar(sandbox, windowController);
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