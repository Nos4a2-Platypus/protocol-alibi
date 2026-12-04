import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CharacterId } from '../../domain/types/CharacterTypes';
import { UiIcon } from './UiIcon';

interface DialogueBoxProps {
    speakerId: CharacterId;
    speakerNameOverride?: string;
    rawText: string;
    osUsername: string;
    textSpeedMs: number;
    autoPlay: boolean;
    glitchIntensity?: number;
    compact?: boolean;
    isCrossExamIntro?: boolean;
    onAdvance: () => void;
    onTypeTick: (speakerId: CharacterId) => void;
}

const SPEAKER_NAMES: Record<CharacterId, string> = {
    mira: 'Мира',
    lika: 'Лика',
    kir: 'Кир',
    system: 'СИСТЕМА',
    narrator: 'Рассказчик'
};

const GLITCH_GLYPHS = ['█', '▓', '░', '?', '#'];

const KEYWORD_PATTERN =
    /(\[ТОЛЬКО_МЫ\]|\[УДАЛЕНО\]|\[ОШИБКА: LIKA\.CHR\]|MIRA_DAEMON|MIRA_PROTOCOL\.txt|mira\.chr|lika\.chr|kir\.chr|kir_last_note\.txt|lika_sos\.txt|archive_prev_arbiter\.log|404-АЛИБИ|\.\/workspace\/)/g;
const KEYWORD_EXACT =
    /^(?:\[ТОЛЬКО_МЫ\]|\[УДАЛЕНО\]|\[ОШИБКА: LIKA\.CHR\]|MIRA_DAEMON|MIRA_PROTOCOL\.txt|mira\.chr|lika\.chr|kir\.chr|kir_last_note\.txt|lika_sos\.txt|archive_prev_arbiter\.log|404-АЛИБИ|\.\/workspace\/)$/;

function computeCharDelay(prevChar: string, currentChar: string, baseMs: number): number {
    if (prevChar === ',' || prevChar === ';') {
        return baseMs + 105;
    }
    if (prevChar === '—') {
        return baseMs + 220;
    }
    if ((prevChar === '.' || prevChar === '!' || prevChar === '?') && currentChar !== '.') {
        return baseMs + 190;
    }
    return baseMs;
}

function renderHighlightedText(text: string) {
    const parts = text.split(KEYWORD_PATTERN);
    return parts.map((part, idx) => {
        if (!part) {
            return null;
        }
        if (part === '404-АЛИБИ') {
            return (
                <span key={idx} className="kw-code">
                    {part}
                </span>
            );
        }
        if (KEYWORD_EXACT.test(part)) {
            return (
                <span key={idx} className="kw-corrupt">
                    {part}
                </span>
            );
        }
        return part;
    });
}

export function DialogueBox({
    speakerId,
    speakerNameOverride,
    rawText,
    osUsername,
    textSpeedMs,
    autoPlay,
    glitchIntensity = 0,
    compact,
    isCrossExamIntro,
    onAdvance,
    onTypeTick
}: DialogueBoxProps) {
    const resolvedText = rawText.replaceAll('{USERNAME}', osUsername);
    const [visibleChars, setVisibleChars] = useState(0);
    const [ctrlHeld, setCtrlHeld] = useState(false);
    const [glitchPatch, setGlitchPatch] = useState<{ index: number; char: string } | null>(null);

    const onAdvanceRef = useRef(onAdvance);
    onAdvanceRef.current = onAdvance;
    const onTypeTickRef = useRef(onTypeTick);
    onTypeTickRef.current = onTypeTick;
    const textSpeedRef = useRef(textSpeedMs);
    textSpeedRef.current = textSpeedMs;

    useEffect(() => {
        setVisibleChars(textSpeedRef.current === 0 ? resolvedText.length : 0);
        setGlitchPatch(null);
    }, [resolvedText]);

    useEffect(() => {
        if (visibleChars >= resolvedText.length) {
            return;
        }
        if (textSpeedMs === 0 || ctrlHeld) {
            setVisibleChars(resolvedText.length);
            return;
        }
        const prevChar = visibleChars > 0 ? (resolvedText[visibleChars - 1] ?? '') : '';
        const currentChar = resolvedText[visibleChars] ?? '';
        const delay = computeCharDelay(prevChar, currentChar, textSpeedMs);
        const timer = window.setTimeout(() => {
            setVisibleChars((prev) => prev + 1);
            if (visibleChars % 3 === 0) {
                onTypeTickRef.current(speakerId);
            }
        }, delay);
        return () => window.clearTimeout(timer);
    }, [visibleChars, resolvedText, textSpeedMs, speakerId, ctrlHeld]);

    useEffect(() => {
        if (glitchIntensity < 0.6 || visibleChars < resolvedText.length || resolvedText.length < 8) {
            setGlitchPatch(null);
            return;
        }
        let restoreTimer: number | null = null;
        const intervalId = window.setInterval(() => {
            const idx = Math.floor(Math.random() * resolvedText.length);
            if (resolvedText[idx] === ' ') {
                return;
            }
            const glyph = GLITCH_GLYPHS[Math.floor(Math.random() * GLITCH_GLYPHS.length)];
            setGlitchPatch({ index: idx, char: glyph });
            restoreTimer = window.setTimeout(() => {
                setGlitchPatch(null);
            }, 140);
        }, 850);

        return () => {
            window.clearInterval(intervalId);
            if (restoreTimer !== null) {
                window.clearTimeout(restoreTimer);
            }
        };
    }, [glitchIntensity, visibleChars, resolvedText]);

    useEffect(() => {
        if (isCrossExamIntro) {
            return;
        }
        if (ctrlHeld) {
            const skipTimer = window.setTimeout(() => {
                onAdvanceRef.current();
            }, 95);
            return () => window.clearTimeout(skipTimer);
        }
        if (!autoPlay || visibleChars < resolvedText.length) {
            return;
        }
        const timer = window.setTimeout(() => {
            onAdvanceRef.current();
        }, 1350);
        return () => window.clearTimeout(timer);
    }, [autoPlay, ctrlHeld, isCrossExamIntro, visibleChars, resolvedText.length]);

    const handleInteract = useCallback(() => {
        if (visibleChars < resolvedText.length) {
            setVisibleChars(resolvedText.length);
            return;
        }
        if (isCrossExamIntro) {
            return;
        }
        onAdvanceRef.current();
    }, [isCrossExamIntro, visibleChars, resolvedText.length]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Control') {
                setCtrlHeld(true);
            }
            if (isCrossExamIntro) {
                return;
            }
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                handleInteract();
            }
        };
        const onKeyUp = (event: KeyboardEvent) => {
            if (event.key === 'Control') {
                setCtrlHeld(false);
            }
        };
        const onBlur = () => setCtrlHeld(false);

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        window.addEventListener('blur', onBlur);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
        };
    }, [handleInteract, isCrossExamIntro]);

    const displayText = useMemo(() => {
        const slice = resolvedText.slice(0, visibleChars);
        if (!glitchPatch || glitchPatch.index >= slice.length) {
            return slice;
        }
        return (
            slice.slice(0, glitchPatch.index) +
            glitchPatch.char +
            slice.slice(glitchPatch.index + 1)
        );
    }, [resolvedText, visibleChars, glitchPatch]);

    const speakerLabel = speakerNameOverride ?? SPEAKER_NAMES[speakerId];

    return (
        <div
            className="dialogue-box"
            onClick={handleInteract}
            style={compact ? { bottom: 10 } : undefined}
        >
            <div className="dialogue-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="speaker-tag">{speakerLabel}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {glitchIntensity > 0.45 ? '● STREAM_UNSTABLE' : '● REC // АРБИТР'}
                    </span>
                </div>
                <span className="widget-dots">
                    <i />
                    <i />
                    <i />
                </span>
            </div>
            <div
                className="dialogue-content"
                style={compact ? { padding: '6px 16px 8px' } : undefined}
            >
                <div
                    className="dialogue-text"
                    style={compact ? { fontSize: 14, lineHeight: 1.32, minHeight: 20 } : undefined}
                >
                    {renderHighlightedText(displayText)}
                </div>
                {!isCrossExamIntro && (
                    <div className="dialogue-hint" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
                        {ctrlHeld ? (
                            <>
                                <UiIcon name="auto" size={12} color="#38bdf8" />
                                <span style={{ color: '#38bdf8' }}>Пропуск (Ctrl)</span>
                            </>
                        ) : visibleChars < resolvedText.length ? (
                            <span>Клик — ускорить текст</span>
                        ) : autoPlay ? (
                            <>
                                <UiIcon name="auto" size={12} />
                                <span>Авто-чтение активно</span>
                            </>
                        ) : (
                            <>
                                <span>Клик, Пробел или Ctrl (пропуск)</span>
                                <UiIcon name="next" size={12} />
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
