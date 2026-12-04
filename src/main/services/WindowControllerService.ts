import { Notification, dialog, nativeImage, type BrowserWindow, type NativeImage } from 'electron';
import type { IWindowController } from '../contracts/IWindowController.js';
import type { SystemAlertDto } from '../../shared/dto/SystemAlertDto.js';

function createClubClockIcon(corrupted: boolean): NativeImage {
    const size = 32;
    const buf = Buffer.alloc(size * size * 4);
    const bgR = corrupted ? 18 : 42;
    const bgG = corrupted ? 4 : 24;
    const bgB = corrupted ? 12 : 48;
    const ringR = corrupted ? 255 : 255;
    const ringG = corrupted ? 0 : 209;
    const ringB = corrupted ? 84 : 102;

    const cx = 15.5;
    const cy = 15.5;
    for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const idx = (y * size + x) * 4;
            if (dist > 14.5) {
                buf[idx + 3] = 0;
                continue;
            }
            const isRing = dist >= 11.4 && dist <= 14.2;
            const isHandA = Math.abs(dx) < 1.2 && dy >= -8 && dy <= 0.5;
            const isHandB = Math.abs(dy) < 1.2 && dx >= -0.5 && dx <= 7.5;
            const isCrack = corrupted && Math.abs(dx - dy * 0.7) < 1.15 && dist < 11;
            const isCenter = dist < 2.2;

            if (isCrack) {
                buf[idx] = 90;
                buf[idx + 1] = 20;
                buf[idx + 2] = 255;
                buf[idx + 3] = 255;
            } else if (isRing || isHandA || isHandB || isCenter) {
                buf[idx] = ringB;
                buf[idx + 1] = ringG;
                buf[idx + 2] = ringR;
                buf[idx + 3] = 255;
            } else {
                buf[idx] = bgB;
                buf[idx + 1] = bgG;
                buf[idx + 2] = bgR;
                buf[idx + 3] = 255;
            }
        }
    }
    return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

function createAlertOverlayIcon(): NativeImage {
    const size = 16;
    const buf = Buffer.alloc(size * size * 4);
    const cx = 7.5;
    const cy = 7.5;
    for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const idx = (y * size + x) * 4;
            if (dist > 7.2) {
                buf[idx + 3] = 0;
                continue;
            }
            const isBang = Math.abs(dx) < 1.1 && ((y >= 3 && y <= 8) || (y >= 10 && y <= 12));
            buf[idx] = isBang ? 255 : 65;
            buf[idx + 1] = isBang ? 255 : 10;
            buf[idx + 2] = isBang ? 255 : 220;
            buf[idx + 3] = 255;
        }
    }
    return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

export class WindowControllerService implements IWindowController {
    private readonly getWindow: () => BrowserWindow | null;
    private readonly normalIcon: NativeImage;
    private readonly corruptedIcon: NativeImage;
    private readonly alertOverlayIcon: NativeImage;

    constructor(getWindow: () => BrowserWindow | null) {
        this.getWindow = getWindow;
        this.normalIcon = createClubClockIcon(false);
        this.corruptedIcon = createClubClockIcon(true);
        this.alertOverlayIcon = createAlertOverlayIcon();
    }

    public getDefaultIcon(): NativeImage {
        return this.normalIcon;
    }

    public setTitle(title: string): void {
        const win = this.getWindow();
        if (win && !win.isDestroyed()) {
            win.setTitle(title);
        }
    }

    public async shake(intensity: number): Promise<void> {
        const win = this.getWindow();
        if (!win || win.isDestroyed()) {
            return;
        }
        const [originX, originY] = win.getPosition();
        const clamped = Math.max(2, Math.min(20, intensity));
        for (let step = 0; step < 8; step += 1) {
            if (win.isDestroyed()) {
                return;
            }
            const dx = Math.round((Math.random() - 0.5) * clamped * 2);
            const dy = Math.round((Math.random() - 0.5) * clamped * 2);
            win.setPosition(originX + dx, originY + dy);
            await this.delay(22);
        }
        if (!win.isDestroyed()) {
            win.setPosition(originX, originY);
        }
    }

    public async showAlert(alert: SystemAlertDto): Promise<void> {
        const win = this.getWindow();
        if (!win || win.isDestroyed()) {
            return;
        }
        await dialog.showMessageBox(win, {
            type: alert.level,
            title: alert.title,
            message: alert.message,
            buttons: ['ОК']
        });
    }

    public setCorruptedState(corrupted: boolean): void {
        const win = this.getWindow();
        if (!win || win.isDestroyed()) {
            return;
        }
        try {
            win.setIcon(corrupted ? this.corruptedIcon : this.normalIcon);
            if (process.platform === 'win32') {
                win.setOverlayIcon(
                    corrupted ? this.alertOverlayIcon : null,
                    corrupted ? 'MIRA_DAEMON' : ''
                );
            }
        } catch {
            // Ignore platform-specific icon constraints
        }
    }

    public flash(): void {
        const win = this.getWindow();
        if (win && !win.isDestroyed()) {
            win.flashFrame(true);
        }
    }

    public showNativeToast(title: string, body: string): void {
        try {
            if (Notification.isSupported()) {
                new Notification({ title, body }).show();
            }
        } catch {
            // Ignore OS notification restrictions
        }
    }

    private delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
