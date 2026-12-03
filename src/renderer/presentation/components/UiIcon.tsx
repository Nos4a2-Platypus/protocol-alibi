export type UiIconName =
    | 'menu'
    | 'search'
    | 'history'
    | 'folder'
    | 'auto'
    | 'settings'
    | 'sound_on'
    | 'sound_off'
    | 'trophy'
    | 'lock'
    | 'bolt'
    | 'check'
    | 'prev'
    | 'next'
    | 'file'
    | 'reset'
    | 'warn'
    | 'play'
    | 'press'
    | 'seal_full'
    | 'seal_broken'
    | 'board';

interface UiIconProps {
    name: UiIconName;
    size?: number;
    color?: string;
}

export function UiIcon({ name, size = 15, color = 'currentColor' }: UiIconProps) {
    const common = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: color,
        strokeWidth: 2,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }
    };

    if (name === 'menu') {
        return (
            <svg {...common}>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
        );
    }
    if (name === 'search') {
        return (
            <svg {...common}>
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16" y2="16" />
            </svg>
        );
    }
    if (name === 'history') {
        return (
            <svg {...common}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <line x1="9" y1="7" x2="16" y2="7" />
                <line x1="9" y1="11" x2="14" y2="11" />
            </svg>
        );
    }
    if (name === 'folder') {
        return (
            <svg {...common}>
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
            </svg>
        );
    }
    if (name === 'auto') {
        return (
            <svg {...common}>
                <polygon points="5 4 14 12 5 20 5 4" />
                <polygon points="13 4 21 12 13 20 13 4" />
            </svg>
        );
    }
    if (name === 'settings') {
        return (
            <svg {...common}>
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.86 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
        );
    }
    if (name === 'sound_on') {
        return (
            <svg {...common}>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </svg>
        );
    }
    if (name === 'sound_off') {
        return (
            <svg {...common}>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
        );
    }
    if (name === 'trophy') {
        return (
            <svg {...common}>
                <circle cx="12" cy="9" r="5" />
                <path d="M9 13.5V21l3-2 3 2v-7.5" />
            </svg>
        );
    }
    if (name === 'lock') {
        return (
            <svg {...common}>
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
        );
    }
    if (name === 'bolt') {
        return (
            <svg {...common}>
                <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
            </svg>
        );
    }
    if (name === 'check') {
        return (
            <svg {...common}>
                <polyline points="20 6 9 17 4 12" />
            </svg>
        );
    }
    if (name === 'prev') {
        return (
            <svg {...common}>
                <polyline points="15 18 9 12 15 6" />
            </svg>
        );
    }
    if (name === 'next' || name === 'play') {
        return (
            <svg {...common}>
                <polygon points="7 5 18 12 7 19 7 5" fill={name === 'play' ? color : 'none'} />
            </svg>
        );
    }
    if (name === 'file') {
        return (
            <svg {...common}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
    }
    if (name === 'reset') {
        return (
            <svg {...common}>
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
        );
    }
    if (name === 'warn') {
        return (
            <svg {...common}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
        );
    }
    if (name === 'press') {
        return (
            <svg {...common}>
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
        );
    }
    if (name === 'seal_full') {
        return (
            <svg {...common}>
                <polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2" fill={color} />
            </svg>
        );
    }
    if (name === 'seal_broken') {
        return (
            <svg {...common}>
                <polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2" opacity="0.35" />
                <line x1="8" y1="8" x2="16" y2="16" opacity="0.6" />
            </svg>
        );
    }
    return (
        <svg {...common}>
            <rect x="3" y="4" width="18" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="18" x2="12" y2="21" />
        </svg>
    );
}
