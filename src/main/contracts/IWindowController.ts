import type { SystemAlertDto } from '../../shared/dto/SystemAlertDto.js';

/** Contract for manipulating the native desktop window chrome and OS alerts. */
export interface IWindowController {
    /** Sets the window title text. */
    setTitle(title: string): void;
    /** Shakes the window position temporarily based on intensity [1..20]. */
    shake(intensity: number): Promise<void>;
    /** Shows a native modal alert dialog attached to the main window. */
    showAlert(alert: SystemAlertDto): Promise<void>;
}