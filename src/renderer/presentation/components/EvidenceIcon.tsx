import type { EvidenceIconId } from '../../domain/types/EvidenceTypes';

export function EvidenceIcon({ icon }: { icon?: EvidenceIconId }) {
    const stroke = '#ffd166';
    return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            {icon === 'watch' && (
                <>
                    <circle cx="12" cy="12" r="7" />
                    <polyline points="12 9 12 12 14.5 13.5" />
                    <path d="M9 2h6M9 22h6" />
                </>
            )}
            {icon === 'cup' && (
                <>
                    <path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z" />
                    <path d="M16 9h2.5a2 2 0 0 1 0 4H16" />
                </>
            )}
            {icon === 'chalk' && (
                <>
                    <rect x="4" y="6" width="16" height="12" rx="2" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                </>
            )}
            {icon === 'window' && (
                <>
                    <rect x="4" y="3" width="16" height="18" rx="1" />
                    <line x1="12" y1="3" x2="12" y2="21" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                </>
            )}
            {icon === 'keycard' && (
                <>
                    <rect x="3" y="6" width="18" height="12" rx="2" />
                    <circle cx="8" cy="12" r="2" />
                    <line x1="13" y1="10" x2="18" y2="10" />
                    <line x1="13" y1="14" x2="17" y2="14" />
                </>
            )}
            {icon === 'chr' && (
                <>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#ff4d6d" />
                    <polyline points="14 2 14 8 20 8" stroke="#ff4d6d" />
                    <circle cx="12" cy="14" r="2.5" stroke="#ff4d6d" />
                </>
            )}
            {(icon === 'note' || icon === 'sos' || icon === 'log' || icon === 'archive' || icon === 'script' || icon === 'charter' || !icon) && (
                <>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                </>
            )}
        </svg>
    );
}