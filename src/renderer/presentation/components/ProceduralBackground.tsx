import type { BackgroundId } from '../../domain/types/SceneTypes';

interface ProceduralBackgroundProps {
    background: BackgroundId;
}

export function ProceduralBackground({ background }: ProceduralBackgroundProps) {
    if (background === 'club_warm') {
        return (
            <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <defs>
                    <linearGradient id="warmWall" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4a2c40" />
                        <stop offset="100%" stopColor="#26172a" />
                    </linearGradient>
                    <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff9a76" />
                        <stop offset="100%" stopColor="#ffeadb" />
                    </linearGradient>
                </defs>
                <rect width="1280" height="720" fill="url(#warmWall)" />
                <rect x="820" y="90" width="320" height="240" rx="8" fill="url(#sunsetSky)" stroke="#6d4c5d" strokeWidth="10" />
                <line x1="980" y1="90" x2="980" y2="330" stroke="#6d4c5d" strokeWidth="6" />
                <line x1="820" y1="210" x2="1140" y2="210" stroke="#6d4c5d" strokeWidth="6" />
                <rect x="110" y="105" width="490" height="220" rx="6" fill="#233d32" stroke="#8d6e63" strokeWidth="10" />
                <rect x="0" y="540" width="1280" height="180" fill="#3a232b" />
                <rect x="260" y="510" width="760" height="45" rx="6" fill="#7c4d3a" />
            </svg>
        );
    }

    if (background === 'interrogation') {
        return (
            <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <defs>
                    <radialGradient id="spotLight" cx="50%" cy="20%" r="70%">
                        <stop offset="0%" stopColor="#354f6e" />
                        <stop offset="100%" stopColor="#0f1724" />
                    </radialGradient>
                </defs>
                <rect width="1280" height="720" fill="url(#spotLight)" />
                <rect x="210" y="85" width="860" height="310" fill="#182232" stroke="#475569" strokeWidth="6" />
                <line x1="210" y1="395" x2="1070" y2="395" stroke="#94a3b8" strokeWidth="2" opacity="0.4" />
                <rect x="0" y="520" width="1280" height="200" fill="#111827" />
                <rect x="180" y="485" width="920" height="55" rx="4" fill="#334155" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <radialGradient id="voidGlow" cx="50%" cy="45%" r="65%">
                    <stop offset="0%" stopColor="#3c0919" />
                    <stop offset="100%" stopColor="#070206" />
                </radialGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#voidGlow)" />
            <g stroke="#d90429" strokeWidth="1.5" opacity="0.35">
                <line x1="0" y1="140" x2="1280" y2="144" />
                <line x1="0" y1="360" x2="1280" y2="355" />
                <line x1="340" y1="0" x2="335" y2="720" />
                <line x1="940" y1="0" x2="948" y2="720" />
            </g>
            <polygon points="640,90 790,340 490,340" fill="none" stroke="#ff0054" strokeWidth="2" opacity="0.28" />
        </svg>
    );
}