import { useEffect, useState } from 'react';
import type { BackgroundId } from '../../domain/types/SceneTypes';

interface ProceduralBackgroundProps {
    background: BackgroundId;
}

const failedBackgroundUrls = new Set<string>();

function ClubWarmScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <linearGradient id="warmWall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5b3449" />
                    <stop offset="100%" stopColor="#2c192b" />
                </linearGradient>
                <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff7e5f" />
                    <stop offset="55%" stopColor="#feb47b" />
                    <stop offset="100%" stopColor="#fff1d6" />
                </linearGradient>
                <linearGradient id="sunRay" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe5b4" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#ffe5b4" stopOpacity="0" />
                </linearGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#warmWall)" />
            <rect x="0" y="385" width="1280" height="155" fill="#462938" />
            <line x1="0" y1="385" x2="1280" y2="385" stroke="#7c5263" strokeWidth="4" />

            <rect x="770" y="75" width="380" height="270" rx="6" fill="url(#sunsetSky)" stroke="#6d4c5d" strokeWidth="12" />
            <path d="M776 285 L840 245 L890 265 L960 220 L1035 255 L1144 235 L1144 338 L776 338 Z" fill="#b56576" opacity="0.45" />
            <ellipse cx="890" cy="150" rx="64" ry="18" fill="#fff5e4" opacity="0.45" />
            <ellipse cx="1040" cy="185" rx="76" ry="16" fill="#fff5e4" opacity="0.35" />
            <line x1="960" y1="75" x2="960" y2="345" stroke="#6d4c5d" strokeWidth="8" />
            <line x1="770" y1="210" x2="1150" y2="210" stroke="#6d4c5d" strokeWidth="8" />
            <path d="M748 68 L820 68 L792 360 L748 360 Z" fill="#8b4f62" />
            <path d="M1105 68 L1175 68 L1175 360 L1128 360 Z" fill="#8b4f62" />

            <rect x="95" y="90" width="490" height="245" rx="6" fill="#1e3a30" stroke="#8d6e63" strokeWidth="12" />
            <rect x="90" y="332" width="500" height="14" rx="4" fill="#a17c6b" />
            <rect x="135" y="128" width="110" height="65" fill="#fff1d6" opacity="0.88" transform="rotate(-2 135 128)" />
            <rect x="275" y="140" width="95" height="62" fill="#ffd6e0" opacity="0.85" transform="rotate(3 275 140)" />
            <line x1="245" y1="160" x2="278" y2="170" stroke="#ef476f" strokeWidth="2.5" />
            <path d="M145 255 L260 255 L340 230" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" fill="none" strokeDasharray="6 6" />

            <rect x="615" y="120" width="115" height="390" fill="#4e302b" stroke="#361f1b" strokeWidth="6" />
            <line x1="615" y1="220" x2="730" y2="220" stroke="#361f1b" strokeWidth="6" />
            <line x1="615" y1="320" x2="730" y2="320" stroke="#361f1b" strokeWidth="6" />
            <rect x="630" y="148" width="18" height="68" fill="#e07a5f" />
            <rect x="652" y="156" width="16" height="60" fill="#81b29a" />
            <rect x="672" y="144" width="20" height="72" fill="#f2cc8f" />
            <rect x="632" y="250" width="24" height="66" fill="#9a8c98" />
            <rect x="662" y="246" width="18" height="70" fill="#c9ada7" />

            <polygon points="770,75 1150,345 480,720 120,720" fill="url(#sunRay)" />
            <rect x="0" y="540" width="1280" height="180" fill="#2b1720" />
            <polygon points="180,505 1100,505 1160,575 120,575" fill="#7c4d3a" />
            <rect x="120" y="575" width="1040" height="18" fill="#5a3426" />
        </svg>
    );
}

function InterrogationScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <radialGradient id="spotCone" cx="50%" cy="15%" r="72%">
                    <stop offset="0%" stopColor="#3b5b80" />
                    <stop offset="65%" stopColor="#172334" />
                    <stop offset="100%" stopColor="#090e17" />
                </radialGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#spotCone)" />
            <rect x="330" y="88" width="620" height="290" rx="4" fill="#0d1522" stroke="#475569" strokeWidth="8" />
            <line x1="360" y1="350" x2="540" y2="110" stroke="rgba(255,255,255,0.06)" strokeWidth="28" />
            <line x1="480" y1="360" x2="680" y2="105" stroke="rgba(255,255,255,0.04)" strokeWidth="14" />

            <rect x="70" y="105" width="215" height="240" fill="#46322b" stroke="#291d19" strokeWidth="6" />
            <rect x="92" y="128" width="65" height="45" fill="#f1f5f9" />
            <rect x="195" y="142" width="65" height="45" fill="#e2e8f0" />
            <rect x="130" y="235" width="85" height="50" fill="#fef3c7" />
            <line x1="125" y1="150" x2="225" y2="165" stroke="#ef233c" strokeWidth="2.5" />
            <line x1="225" y1="165" x2="170" y2="255" stroke="#ef233c" strokeWidth="2.5" />
            <line x1="125" y1="150" x2="170" y2="255" stroke="#ef233c" strokeWidth="2.5" />

            <polygon points="440,0 840,0 1060,720 220,720" fill="rgba(147, 197, 253, 0.06)" />
            <rect x="0" y="520" width="1280" height="200" fill="#0d131f" />
            <polygon points="150,490 1130,490 1190,565 90,565" fill="#334155" />
            <rect x="90" y="565" width="1100" height="16" fill="#1e293b" />
        </svg>
    );
}

function CorruptedVoidScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <radialGradient id="voidCore" cx="50%" cy="46%" r="68%">
                    <stop offset="0%" stopColor="#4a091e" />
                    <stop offset="60%" stopColor="#1b0510" />
                    <stop offset="100%" stopColor="#050104" />
                </radialGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#voidCore)" />
            <g opacity="0.32" transform="rotate(-11 940 200)">
                <rect x="810" y="100" width="260" height="190" fill="none" stroke="#ff0054" strokeWidth="6" />
                <line x1="940" y1="100" x2="940" y2="290" stroke="#ff0054" strokeWidth="4" />
            </g>
            <g opacity="0.28" transform="rotate(8 270 220)">
                <rect x="130" y="110" width="280" height="170" fill="none" stroke="#00f5d4" strokeWidth="4" strokeDasharray="16 8" />
            </g>
            <circle cx="640" cy="300" r="190" fill="none" stroke="#d90429" strokeWidth="2" opacity="0.3" strokeDasharray="12 10" />
            <polygon points="640,95 820,385 460,385" fill="none" stroke="#ff0054" strokeWidth="2.5" opacity="0.35" />
            <g stroke="#ff0054" strokeWidth="1.5" opacity="0.32">
                <line x1="0" y1="165" x2="1280" y2="171" />
                <line x1="0" y1="435" x2="1280" y2="428" />
                <line x1="0" y1="545" x2="1280" y2="545" />
            </g>
        </svg>
    );
}

export function ProceduralBackground({ background }: ProceduralBackgroundProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        const candidate = `./backgrounds/${background}.png`;
        if (failedBackgroundUrls.has(candidate)) {
            setImageUrl(null);
            return;
        }
        const img = new Image();
        img.onload = () => {
            if (!cancelled) setImageUrl(candidate);
        };
        img.onerror = () => {
            failedBackgroundUrls.add(candidate);
            if (!cancelled) setImageUrl(null);
        };
        img.src = candidate;
        return () => {
            cancelled = true;
        };
    }, [background]);

    if (imageUrl) {
        return (
            <img
                src={imageUrl}
                alt={background}
                draggable={false}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    pointerEvents: 'none'
                }}
            />
        );
    }

    if (background === 'club_warm') return <ClubWarmScene />;
    if (background === 'interrogation') return <InterrogationScene />;
    return <CorruptedVoidScene />;
}