import { useEffect, useState } from 'react';
import type { CharacterEmotion, CharacterSlot, CharacterStageState } from '../../domain/types/CharacterTypes';
import { CHARACTER_VISUALS, type CharacterVisualProfile } from './CharacterVisualDefs';
import { SpritePortraitImage, useExternalSpriteSrc } from './SpritePortraitImage';

function renderBackHair(profile: CharacterVisualProfile, gradId: string) {
    if (profile.hairStyle === 'long_wavy') {
        return (
            <path
                d="M90 120 C76 200, 62 320, 74 445 Q130 455 190 448 Q250 455 306 445 C318 320, 304 200, 290 120 C272 48, 108 48, 90 120 Z"
                fill={'url(#' + gradId + ')'}
            />
        );
    }
    if (profile.hairStyle === 'asym_bob') {
        return (
            <path
                d="M104 118 C92 182, 92 246, 126 266 L254 266 C286 244, 288 182, 276 118 C262 50, 118 50, 104 118 Z"
                fill={'url(#' + gradId + ')'}
            />
        );
    }
    return (
        <path
            d="M108 118 C104 54, 276 54, 272 118 L286 164 L264 196 L116 196 L94 164 Z"
            fill={'url(#' + gradId + ')'}
        />
    );
}

function renderOutfit(profile: CharacterVisualProfile) {
    return (
        <g>
            <path
                d="M72 460 L92 272 C106 232, 146 218, 190 218 C234 218, 274 232, 288 272 L308 460 Z"
                fill={profile.outerwear}
            />
            <path d="M108 308 L98 460" stroke={profile.outerwearShade} strokeWidth="4" />
            <path d="M272 308 L282 460" stroke={profile.outerwearShade} strokeWidth="4" />
            {profile.outfitStyle === 'cardigan_bow' && (
                <g>
                    <polygon points="142,224 190,342 238,224" fill={profile.innerShirt} />
                    <path d="M142 224 L190 342 L238 224" fill="none" stroke={profile.outerwearShade} strokeWidth="5" />
                    <g transform="translate(190, 260)">
                        <path d="M0 0 L-28 -14 L-22 14 Z" fill={profile.accentColor} />
                        <path d="M0 0 L28 -14 L22 14 Z" fill={profile.accentColor} />
                        <path d="M-4 4 L-18 46 L-6 44 Z" fill={profile.accentColor} />
                        <path d="M4 4 L18 46 L6 44 Z" fill={profile.accentColor} />
                        <circle cx="0" cy="0" r="6" fill="#ff758f" />
                    </g>
                </g>
            )}
            {profile.outfitStyle === 'turtleneck_coat' && (
                <g>
                    <rect x="166" y="206" width="48" height="32" rx="6" fill={profile.innerShirt} />
                    <polygon points="140,232 190,335 240,232" fill={profile.innerShirt} />
                    <path d="M138 232 L162 325 L122 292 Z" fill={profile.outerwearShade} />
                    <path d="M242 232 L218 325 L258 292 Z" fill={profile.outerwearShade} />
                    <circle cx="164" cy="316" r="4" fill={profile.accentColor} />
                    <circle cx="216" cy="316" r="4" fill={profile.accentColor} />
                </g>
            )}
            {profile.outfitStyle === 'open_jacket_tie' && (
                <g>
                    <polygon points="146,222 190,460 234,222" fill="#475569" />
                    <polygon points="154,222 190,305 226,222" fill={profile.innerShirt} />
                    <polygon points="182,248 190,340 198,248" fill={profile.accentColor} />
                    <path d="M144 222 L168 326 L130 288 Z" fill={profile.outerwearShade} />
                    <path d="M236 222 L212 326 L250 288 Z" fill={profile.outerwearShade} />
                </g>
            )}
        </g>
    );
}

function renderFrontHair(profile: CharacterVisualProfile, gradId: string) {
    return (
        <g>
            {profile.hairStyle === 'long_wavy' && (
                <>
                    <path d="M116 106 C106 180, 100 250, 118 328 C128 260, 130 180, 132 126 Z" fill={'url(#' + gradId + ')'} />
                    <path d="M264 106 C274 180, 280 250, 262 328 C252 260, 250 180, 248 126 Z" fill={'url(#' + gradId + ')'} />
                    <path d="M116 114 C128 54, 252 54, 264 114 C244 92, 224 100, 214 130 C204 96, 186 96, 178 134 C166 96, 148 98, 136 128 C128 106, 122 106, 116 114 Z" fill={'url(#' + gradId + ')'} />
                </>
            )}
            {profile.hairStyle === 'asym_bob' && (
                <path
                    d="M114 116 C126 52, 256 54, 266 116 C248 88, 220 96, 198 136 C188 102, 166 104, 150 132 C136 106, 122 108, 114 116 Z"
                    fill={'url(#' + gradId + ')'}
                />
            )}
            {profile.hairStyle === 'messy_sidepart' && (
                <path
                    d="M114 122 C118 52, 262 50, 266 120 L256 104 L234 134 L224 100 L196 138 L184 98 L154 136 L142 102 L114 122 Z"
                    fill={'url(#' + gradId + ')'}
                />
            )}
            <path d="M148 84 Q190 70 232 84" stroke="rgba(255,255,255,0.26)" strokeWidth="5" fill="none" strokeLinecap="round" />
            {profile.hasSideRibbons && (
                <g transform="translate(248, 92) rotate(20)">
                    <path d="M0 0 L-16 -9 L-14 9 Z" fill="#fff1f4" />
                    <path d="M0 0 L16 -9 L14 9 Z" fill="#fff1f4" />
                    <circle cx="0" cy="0" r="4" fill="#ff4d6d" />
                </g>
            )}
            {profile.hasHairpins && (
                <g transform="translate(132, 108) rotate(-18)">
                    <rect x="0" y="0" width="22" height="4" rx="2" fill="#fbbf24" />
                    <rect x="2" y="7" width="22" height="4" rx="2" fill="#fbbf24" />
                </g>
            )}
        </g>
    );
}

function renderEyesAndBrows(
    emotion: CharacterEmotion,
    profile: CharacterVisualProfile,
    irisGradId: string,
    gazeOffset: { x: number; y: number }
) {
    const browOffset = emotion === 'possessive' ? 6 : emotion === 'sad' ? -6 : emotion === 'thinking' ? -4 : 0;
    const isClosed = emotion === 'happy';
    const isGlitch = emotion === 'glitched' || emotion === 'broken';
    const pupilScale = emotion === 'possessive' ? 0.5 : emotion === 'shocked' ? 0.72 : 1;
    const eyeHeight = profile.eyeStyle === 'sharp_cat' ? 11 : profile.eyeStyle === 'calm_sharp' ? 10 : 13.5;

    return (
        <g>
            <path d={'M140 ' + (122 - browOffset) + ' Q158 ' + (116 - browOffset) + ' 174 ' + (122 + browOffset)} stroke={profile.hairDark} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d={'M206 ' + (122 + browOffset) + ' Q222 ' + (116 - browOffset) + ' 240 ' + (122 - browOffset)} stroke={profile.hairDark} strokeWidth="3" fill="none" strokeLinecap="round" />
            {isClosed && (
                <g stroke="#2a1c26" strokeWidth="3.8" fill="none" strokeLinecap="round">
                    <path d="M142 146 Q158 132 174 146" />
                    <path d="M206 146 Q222 132 238 146" />
                </g>
            )}
            {isGlitch && (
                <g>
                    <rect x="136" y="136" width="44" height="16" fill="#0d0409" />
                    <rect x="200" y="138" width="44" height="14" fill="#0d0409" />
                    <rect x="140" y="142" width="36" height="4" fill="#ff0054" />
                    <rect x="204" y="144" width="34" height="4" fill="#00f5d4" />
                </g>
            )}
            {!isClosed && !isGlitch && (
                <g className="eye-blink-group">
                    {[158, 222].map((cx) => (
                        <g key={cx}>
                            <ellipse cx={cx} cy="145" rx="16" ry={eyeHeight} fill="#ffffff" />
                            <ellipse
                                cx={cx + gazeOffset.x}
                                cy={146 + gazeOffset.y}
                                rx="10.5"
                                ry={eyeHeight - 1.2}
                                fill={emotion === 'possessive' ? '#ef233c' : 'url(#' + irisGradId + ')'}
                            />
                            <circle cx={cx + gazeOffset.x} cy={146.5 + gazeOffset.y} r={5 * pupilScale} fill="#120916" />
                            <circle cx={cx - 4.2 + gazeOffset.x * 0.5} cy={141 + gazeOffset.y * 0.5} r="3.4" fill="#ffffff" />
                            <circle cx={cx + 3.6 + gazeOffset.x * 0.5} cy={151 + gazeOffset.y * 0.5} r="1.7" fill="#ffffff" opacity="0.88" />
                            <path d={'M' + (cx - 18) + ' 139 Q' + cx + ' 129 ' + (cx + 18) + ' 139'} stroke="#1a101d" strokeWidth="3.8" fill="none" strokeLinecap="round" />
                        </g>
                    ))}
                </g>
            )}
            {profile.hasGlasses && (
                <g stroke="#e2e8f0" strokeWidth="2.2" fill="rgba(255,255,255,0.08)">
                    <path d="M135 135 L181 135 L178 156 Q158 160 138 156 Z" />
                    <path d="M199 135 L245 135 L242 156 Q222 160 202 156 Z" />
                    <line x1="181" y1="142" x2="199" y2="142" />
                </g>
            )}
        </g>
    );
}

function renderMouth(emotion: CharacterEmotion) {
    if (emotion === 'happy') {
        return <path d="M178 180 Q190 194 202 180 Q190 184 178 180 Z" fill="#d96b7c" stroke="#7f3b49" strokeWidth="2" />;
    }
    if (emotion === 'smile') {
        return <path d="M178 182 Q190 190 202 181" stroke="#8d4b55" strokeWidth="2.8" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'shocked') {
        return <ellipse cx="190" cy="184" rx="6.5" ry="9" fill="#6b2d39" />;
    }
    if (emotion === 'sad' || emotion === 'broken') {
        return <path d="M179 188 Q190 180 201 188" stroke="#8d4b55" strokeWidth="2.6" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'possessive') {
        return <path d="M172 179 Q190 198 208 178" stroke="#b5173d" strokeWidth="3.2" fill="none" strokeLinecap="round" />;
    }
    return <path d="M181 183 Q190 185 199 183" stroke="#8d4b55" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
}

function slotTransform(slot: CharacterSlot): string {
    if (slot === 'left') return 'translateX(calc(var(--slot-offset, 320px) * -1))';
    if (slot === 'right') return 'translateX(var(--slot-offset, 320px))';
    return 'translateX(0px)';
}

export function CharacterPortrait({ character }: { character: CharacterStageState }) {
    const spriteSrc = useExternalSpriteSrc(character.id, character.emotion);
    const [gaze, setGaze] = useState({ x: 0, y: 0 });

    const shouldTrackCursor =
        character.id === 'mira' && (character.corruptionLevel > 0.25 || character.emotion === 'possessive');

    useEffect(() => {
        if (!shouldTrackCursor) {
            setGaze({ x: 0, y: 0 });
            return;
        }
        const onMove = (event: MouseEvent) => {
            const nx = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 6;
            const ny = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 4;
            setGaze({ x: nx, y: ny });
        };
        window.addEventListener('mousemove', onMove);
        return () => window.removeEventListener('mousemove', onMove);
    }, [shouldTrackCursor]);

    const profile = CHARACTER_VISUALS[character.id];
    const hairGradId = 'hair_' + character.id;
    const irisGradId = 'iris_' + character.id;
    const shiftX = character.corruptionLevel > 0.45 ? 3 : 0;

    const animClass =
        character.emotion === 'shocked'
            ? 'portrait-shock'
            : character.highlighted
            ? 'portrait-breathe'
            : '';

    const wrapperStyle = {
        position: 'absolute' as const,
        bottom: -14,
        transformOrigin: 'bottom center',
        transform:
            slotTransform(character.slot) +
            ' translateY(' +
            (character.highlighted ? 0 : 8) +
            'px) ' +
            (character.highlighted ? 'scale(1.02)' : 'scale(0.94)'),
        filter: character.highlighted ? 'brightness(1)' : 'brightness(0.68)',
        transition: 'transform 0.25s ease, filter 0.25s ease',
        pointerEvents: 'none' as const
    };

    if (spriteSrc) {
        return (
            <div style={wrapperStyle}>
                <div className={animClass}>
                    <SpritePortraitImage
                        src={spriteSrc}
                        id={character.id}
                        emotion={character.emotion}
                        corruptionLevel={character.corruptionLevel}
                    />
                </div>
            </div>
        );
    }

    return (
        <div style={wrapperStyle}>
            <div className={animClass}>
                <svg width="380" height="460" viewBox="0 0 380 460" style={{ transform: 'translateX(' + shiftX + 'px)' }}>
                    <defs>
                        <linearGradient id={hairGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={profile.hairLight} />
                            <stop offset="100%" stopColor={profile.hairDark} />
                        </linearGradient>
                        <linearGradient id={irisGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={profile.irisTop} />
                            <stop offset="100%" stopColor={profile.irisBottom} />
                        </linearGradient>
                    </defs>

                    {renderBackHair(profile, hairGradId)}
                    {renderOutfit(profile)}

                    <rect x="172" y="194" width="36" height="36" rx="12" fill={profile.skin} />
                    <polygon points="172,202 208,202 190,220" fill={profile.skinShadow} />

                    <ellipse cx="131" cy="152" rx="8" ry="12" fill={profile.skinShadow} />
                    <ellipse cx="249" cy="152" rx="8" ry="12" fill={profile.skinShadow} />
                    <path
                        d="M132 114 C132 72, 248 72, 248 114 C248 164, 226 198, 190 206 C154 198, 132 164, 132 114 Z"
                        fill={profile.skin}
                    />
                    <ellipse cx="148" cy="164" rx="12" ry="5" fill="#ff8fa3" opacity="0.32" />
                    <ellipse cx="232" cy="164" rx="12" ry="5" fill="#ff8fa3" opacity="0.32" />
                    <path d="M190 158 L188 166 L192 167" stroke={profile.skinShadow} strokeWidth="2" fill="none" strokeLinecap="round" />

                    {renderEyesAndBrows(character.emotion, profile, irisGradId, gaze)}
                    {renderMouth(character.emotion)}
                    {renderFrontHair(profile, hairGradId)}

                    {character.emotion === 'possessive' && (
                        <rect x="128" y="72" width="124" height="58" fill="#090208" opacity="0.38" rx="30" />
                    )}
                    {character.corruptionLevel > 0.35 && (
                        <g opacity={character.corruptionLevel * 0.72}>
                            <rect x="64" y="142" width="252" height="5" fill="#ff0054" />
                            <rect x="92" y="274" width="196" height="3" fill="#00f5d4" />
                        </g>
                    )}
                </svg>
            </div>
        </div>
    );
}
