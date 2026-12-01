import { dialog, type BrowserWindow } from 'electron';
import type { IWindowController } from '../contracts/IWindowController.js';
import type { SystemAlertDto } from '../../shared/dto/SystemAlertDto.js';

export class WindowControllerService implements IWindowController {
    private readonly getWindow: () => BrowserWindow | null;

    constructor(getWindow: () => BrowserWindow | null) {
        this.getWindow = getWindow;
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

    private delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}