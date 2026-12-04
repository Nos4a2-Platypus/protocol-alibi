import type { SystemAlertDto } from '../../shared/dto/SystemAlertDto.js';

export interface IWindowController {
    setTitle(title: string): void;
    shake(intensity: number): Promise<void>;
    showAlert(alert: SystemAlertDto): Promise<void>;
    setCorruptedState(corrupted: boolean): void;
    flash(): void;
    showNativeToast(title: string, body: string): void;
}
