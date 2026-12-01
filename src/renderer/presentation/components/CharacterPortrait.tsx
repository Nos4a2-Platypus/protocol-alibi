import type { CharacterEmotion, CharacterSlot, CharacterStageState } from '../../domain/types/CharacterTypes';
import { CHARACTER_VISUALS, type CharacterVisualProfile } from './CharacterVisualDefs';

function renderBackHair(style: CharacterVisualProfile['hairStyle'], gradId: string) {
    if (style === 'long_flowing') {
        return (
            <path
                d="M78 135 C72 220, 56 320, 74 420 L266 420 C284 320, 268 220, 262 135 C252 60, 88 60, 78 135 Z"
                fill={`url(#${gradId})`}
            />
        );
    }
    if (style === 'sleek_bob') {
        return (
            <path
                d="M92 128 C82 186, 86 242, 114 260 L226 260 C254 242, 258 186, 248 128 C236 58, 104 58, 92 128 Z"
                fill={`url(#${gradId})`}
            />
        );
    }
    return (
        <path
            d="M96 122 C94 62, 246 62, 244 122 L252 178 L230 198 L110 198 L88 178 Z"
            fill={`url(#${gradId})`}
        />
    );
}

function renderFrontHair(style: CharacterVisualProfile['hairStyle'], gradId: string, hasRibbon: boolean) {
    return (
        <g>
            {style === 'long_flowing' && (
                <>
                    <path d="M104 114 C96 175, 96 245, 112 315 C120 250, 120 180, 122 128 Z" fill={`url(#${gradId})`} />
                    <path d="M236 114 C244 175, 244 245, 228 315 C220 250, 220 180, 218 128 Z" fill={`url(#${gradId})`} />
                </>
            )}
            <path
                d="M104 118 C112 62, 228 62, 236 118 C218 96, 202 104, 194 132 C184 102, 168 100, 158 136 C146 102, 130 100, 120 132 C114 112, 108 112, 104 118 Z"
                fill={`url(#${gradId})`}
            />
            <path d="M132 88 Q170 76 208 88" stroke="rgba(255,255,255,0.22)" strokeWidth="5" fill="none" strokeLinecap="round" />
            {hasRibbon && (
                <g transform="translate(216, 88) rotate(18)">
                    <path d="M0 0 L-18 -10 L-16 10 Z" fill="#fff1f4" />
                    <path d="M0 0 L18 -10 L16 10 Z" fill="#fff1f4" />
                    <circle cx="0" cy="0" r="4.5" fill="#ff758f" />
                </g>
            )}
        </g>
    );
}

function renderBrowsAndEyes(emotion: CharacterEmotion, irisGradId: string, hairDark: string, hasGlasses: boolean) {
    const browTilt = emotion === 'possessive' ? 6 : emotion === 'sad' ? -6 : emotion === 'thinking' ? -4 : 0;
    const isClosedHappy = emotion === 'happy';
    const isGlitch = emotion === 'glitched' || emotion === 'broken';
    const pupilScale = emotion === 'possessive' ? 0.52 : emotion === 'shocked' ? 0.72 : 1;

    return (
        <g>
            <path d={`M122 ${126 - browTilt} Q138 ${120 - browTilt} 154 ${126 + browTilt}`} stroke={hairDark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d={`M186 ${126 + browTilt} Q202 ${120 - browTilt} 218 ${126 - browTilt}`} stroke={hairDark} strokeWidth="2.8" fill="none" strokeLinecap="round" />

            {isClosedHappy && (
                <g stroke="#2a1c26" strokeWidth="3.8" fill="none" strokeLinecap="round">
                    <path d="M124 148 Q140 135 156 148" />
                    <path d="M184 148 Q200 135 216 148" />
                </g>
            )}
            {isGlitch && (
                <g>
                    <rect x="118" y="138" width="42" height="16" fill="#0d0409" />
                    <rect x="180" y="140" width="42" height="14" fill="#0d0409" />
                    <rect x="122" y="143" width="36" height="4" fill="#ff0054" />
                    <rect x="184" y="145" width="34" height="4" fill="#00f5d4" />
                </g>
            )}
            {!isClosedHappy && !isGlitch && (
                <g>
                    {[140, 200].map((cx) => (
                        <g key={cx}>
                            <ellipse cx={cx} cy="147" rx="15" ry="13" fill="#ffffff" />
                            <ellipse cx={cx} cy="148" rx={10.5} ry={11.5} fill={emotion === 'possessive' ? '#ef233c' : `url(#${irisGradId})`} />
                            <circle cx={cx} cy="149" r={5.2 * pupilScale} fill="#140c18" />
                            <circle cx={cx - 4.2} cy="142.5" r="3.4" fill="#ffffff" />
                            <circle cx={cx + 3.5} cy="153.5" r="1.7" fill="#ffffff" opacity="0.85" />
                            <path d={`M${cx - 17} 142 Q${cx} 131 ${cx + 17} 142`} stroke="#1f1422" strokeWidth="3.6" fill="none" strokeLinecap="round" />
                        </g>
                    ))}
                </g>
            )}
            {hasGlasses && (
                <g stroke="#cbd5e1" strokeWidth="2.2" fill="rgba(255,255,255,0.08)">
                    <rect x="118" y="135" width="44" height="24" rx="5" />
                    <rect x="178" y="135" width="44" height="24" rx="5" />
                    <line x1="162" y1="145" x2="178" y2="145" />
                </g>
            )}
        </g>
    );
}

function renderMouth(emotion: CharacterEmotion) {
    if (emotion === 'happy') {
        return <path d="M158 184 Q170 198 182 184 Q170 187 158 184 Z" fill="#d96b7c" stroke="#7f3b49" strokeWidth="2" />;
    }
    if (emotion === 'smile') {
        return <path d="M158 185 Q170 194 182 185" stroke="#8d4b55" strokeWidth="2.8" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'shocked') {
        return <ellipse cx="170" cy="187" rx="6.5" ry="9" fill="#6b2d39" />;
    }
    if (emotion === 'sad' || emotion === 'broken') {
        return <path d="M159 191 Q170 183 181 191" stroke="#8d4b55" strokeWidth="2.6" fill="none" strokeLinecap="round" />;
    }
    if (emotion === 'possessive') {
        return <path d="M152 183 Q170 202 188 181" stroke="#b5173d" strokeWidth="3.2" fill="none" strokeLinecap="round" />;
    }
    return <path d="M161 186 Q170 188 179 186" stroke="#8d4b55" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
}

function slotTransform(slot: CharacterSlot): string {
    if (slot === 'left') return 'translateX(-300px)';
    if (slot === 'right') return 'translateX(300px)';
    return 'translateX(0px)';
}

export function CharacterPortrait({ character }: { character: CharacterStageState }) {
    const profile = CHARACTER_VISUALS[character.id];
    const hairGradId = `hair_${character.id}`;
    const irisGradId = `iris_${character.id}`;
    const shiftX = character.corruptionLevel > 0.45 ? 3 : 0;

    return (
        <div
            style={{
                position: 'absolute',
                bottom: 132,
                transform: `${slotTransform(character.slot)} ${character.highlighted ? 'scale(1.03)' : 'scale(0.94)'}`,
                filter: character.highlighted ? 'brightness(1)' : 'brightness(0.64)',
                transition: 'transform 0.25s ease, filter 0.25s ease',
                pointerEvents: 'none'
            }}
        >
            <svg width="340" height="440" viewBox="0 0 340 440" style={{ transform: `translateX(${shiftX}px)` }}>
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

                {renderBackHair(profile.hairStyle, hairGradId)}

                <path d="M68 440 L92 268 Q170 232 248 268 L272 440 Z" fill={profile.blazer} />
                <polygon points="134,248 170,322 206,248" fill={profile.shirt} />
                <polygon points="161,274 170,342 179,274" fill={profile.tieColor} />
                <path d="M134 248 L148 310 L122 288 Z" fill="#181826" opacity="0.5" />
                <path d="M206 248 L192 310 L218 288 Z" fill="#181826" opacity="0.5" />

                <rect x="153" y="202" width="34" height="52" rx="14" fill={profile.skin} />
                <polygon points="153,210 187,210 170,228" fill={profile.skinShadow} />

                <ellipse cx="115" cy="154" rx="8" ry="13" fill={profile.skinShadow} />
                <ellipse cx="225" cy="154" rx="8" ry="13" fill={profile.skinShadow} />
                <path
                    d="M116 118 C116 74, 224 74, 224 118 C224 166, 204 202, 170 212 C136 202, 116 166, 116 118 Z"
                    fill={profile.skin}
                />
                <ellipse cx="130" cy="166" rx="12" ry="5.5" fill="#ff8fa3" opacity="0.32" />
                <ellipse cx="210" cy="166" rx="12" ry="5.5" fill="#ff8fa3" opacity="0.32" />
                <path d="M170 160 L168 169 L172 170" stroke={profile.skinShadow} strokeWidth="2" fill="none" strokeLinecap="round" />

                {renderBrowsAndEyes(character.emotion, irisGradId, profile.hairDark, profile.hasGlasses)}
                {renderMouth(character.emotion)}
                {renderFrontHair(profile.hairStyle, hairGradId, profile.hasRibbon)}

                {character.emotion === 'possessive' && (
                    <rect x="112" y="75" width="116" height="58" fill="#090208" opacity="0.36" rx="30" />
                )}
                {character.corruptionLevel > 0.35 && (
                    <g opacity={character.corruptionLevel * 0.7}>
                        <rect x="52" y="144" width="236" height="5" fill="#ff0054" />
                        <rect x="78" y="260" width="184" height="3" fill="#00f5d4" />
                    </g>
                )}
            </svg>
        </div>
    );
}