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
        const timer = window.setTimeout(() => {
            setVisibleChars((prev) => prev + 1);
            if (visibleChars % 3 === 0) {
                onTypeTickRef.current(speakerId);
            }
        }, textSpeedMs);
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
        if (isCrossExamIntro) {
            return;
        }
        if (visibleChars < resolvedText.length) {
            setVisibleChars(resolvedText.length);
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
            style={compact ? { minHeight: 74, padding: '8px 18px', bottom: 10 } : undefined}
        >
            <div
                className="speaker-tag"
                style={compact ? { marginBottom: 4, fontSize: 12, padding: '2px 10px' } : undefined}
            >
                {speakerLabel}
            </div>
            <div
                className="dialogue-text"
                style={compact ? { fontSize: 15, lineHeight: 1.35, minHeight: 24 } : undefined}
            >
                {displayText}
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
    );
}
