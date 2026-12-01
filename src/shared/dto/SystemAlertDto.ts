/** Payload for triggering a native OS dialog box during meta-horror sequences. */
export interface SystemAlertDto {
    title: string;
    message: string;
    level: 'info' | 'warning' | 'error';
}