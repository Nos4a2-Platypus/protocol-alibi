import type { CharacterEmotion, CharacterSlot, CharacterStageState } from '../../domain/types/CharacterTypes';

interface Palette {
    hair: string;
    eyes: string;
    accent: string;
    skin: string;
    label: string;
}

const PALETTES: Record<CharacterStageState['id'], Palette> = {
    mira: { hair: '#b56576', eyes: '#52b788', accent: '#ff758f', skin: '#ffe5d9', label: 'Мира' },
    lika: { hair: '#4a4e69', eyes: '#f4a261', accent: '#9a8c98', skin: '#fde2d4', label: 'Лика' },
    kir: { hair: '#3d5a80', eyes: '#98c1d9', accent: '#ee6c4d', skin: '#f7d9c4', label: 'Кир' }
};

function renderEyes(emotion: CharacterEmotion, color: string) {
    if (emotion === 'happy') {
        return (
            <g stroke="#2b1e28" strokeWidth="4" fill="none" strokeLinecap="round">
                <path d="M96 142 Q112 128 128 142" />
                <path d="M172 142 Q188 128 204 142" />
            </g>
        );
    }
    if (emotion === 'glitched' || emotion === 'broken') {
        return (
            <g>
                <rect x="92" y="132" width="38" height="14" fill="#ff0054" />
                <rect x="170" y="135" width="38" height="10" fill="#00f5d4" />
            </g>
        );
    }
    const radius = emotion === 'shocked' ? 11 : emotion === 'possessive' ? 6 : 8.5;
    return (
        <g>
            <ellipse cx="112" cy="138" rx="14" ry="12" fill="#ffffff" />
            <ellipse cx="188" cy="138" rx="14" ry="12" fill="#ffffff" />
            <circle cx="112" cy="138" r={radius} fill={emotion === 'possessive' ? '#ef233c' : color} />
            <circle cx="188" cy="138" r={radius} fill={emotion === 'possessive' ? '#ef233c' : color} />
            <circle cx="115" cy="135" r="3" fill="#ffffff" />
            <circle cx="191" cy="135" r="3" fill="#ffffff" />
        </g>
    );
}

function renderMouth(emotion: CharacterEmotion) {
    if (emotion === 'happy' || emotion === 'smile') {
        return <path d="M134 182 Q150 196 166 182" stroke="#8d4b55" strokeWidth="3.5" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'shocked') {
        return <ellipse cx="150" cy="186" rx="8" ry="11" fill="#6b2d39" />;
    }
    if (emotion === 'sad' || emotion === 'broken') {
        return <path d="M134 190 Q150 178 166 190" stroke="#8d4b55" strokeWidth="3.5" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'possessive') {
        return <path d="M128 182 Q150 202 172 180" stroke="#b5173d" strokeWidth="4" fill="none" strokeLinecap="round" />;
    }
    return <line x1="138" y1="184" x2="162" y2="184" stroke="#8d4b55" strokeWidth="3.5" strokeLinecap="round" />;
}

function slotTransform(slot: CharacterSlot): string {
    if (slot === 'left') return 'translateX(-290px)';
    if (slot === 'right') return 'translateX(290px)';
    return 'translateX(0px)';
}

export function CharacterPortrait({ character }: { character: CharacterStageState }) {
    const palette = PALETTES[character.id];
    const glitchOffset = character.corruptionLevel > 0.4 ? 'translateX(3px)' : 'none';
    return (
        <div
            style={{
                position: 'absolute',
                bottom: 90,
                transform: `${slotTransform(character.slot)} ${character.highlighted ? 'scale(1.03)' : 'scale(0.95)'}`,
                filter: character.highlighted ? 'brightness(1)' : 'brightness(0.62)',
                transition: 'transform 0.25s ease, filter 0.25s ease',
                pointerEvents: 'none'
            }}
        >
            <svg width="300" height="440" viewBox="0 0 300 440" style={{ transform: glitchOffset }}>
                <path d="M62 210 Q150 38 238 210 L250 310 L50 310 Z" fill={palette.hair} />
                <path d="M75 440 L95 255 Q150 235 205 255 L225 440 Z" fill="#2b2d42" />
                <polygon points="128,245 150,295 172,245" fill="#f8edeb" />
                <polygon points="142,272 150,320 158,272" fill={palette.accent} />
                <rect x="132" y="205" width="36" height="44" rx="12" fill={palette.skin} />
                <ellipse cx="150" cy="148" rx="64" ry="72" fill={palette.skin} />
                <path d="M84 128 Q150 56 216 128 Q182 95 150 112 Q118 95 84 128 Z" fill={palette.hair} />
                {renderEyes(character.emotion, palette.eyes)}
                {renderMouth(character.emotion)}
                {character.corruptionLevel > 0.3 && (
                    <rect x="40" y="136" width="220" height="6" fill="#ff0054" opacity={character.corruptionLevel * 0.65} />
                )}
            </svg>
        </div>
    );
}