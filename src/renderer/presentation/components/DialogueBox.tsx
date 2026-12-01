import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterId } from '../../domain/types/CharacterTypes';

interface DialogueBoxProps {
    speakerId: CharacterId;
    speakerNameOverride?: string;
    rawText: string;
    osUsername: string;
    isCrossExamIntro?: boolean;
    onAdvance: () => void;
    onTypeTick: () => void;
}

const SPEAKER_NAMES: Record<CharacterId, string> = {
    mira: 'Мира',
    lika: 'Лика',
    kir: 'Кир',
    system: 'СИСТЕМА',
    narrator: 'Рассказчик'
};

export function DialogueBox({
    speakerId,
    speakerNameOverride,
    rawText,
    osUsername,
    isCrossExamIntro,
    onAdvance,
    onTypeTick
}: DialogueBoxProps) {
    const resolvedText = rawText.replaceAll('{USERNAME}', osUsername);
    const [visibleChars, setVisibleChars] = useState(0);

    const onAdvanceRef = useRef(onAdvance);
    onAdvanceRef.current = onAdvance;
    const onTypeTickRef = useRef(onTypeTick);
    onTypeTickRef.current = onTypeTick;

    useEffect(() => {
        setVisibleChars(0);
    }, [resolvedText]);

    useEffect(() => {
        if (visibleChars >= resolvedText.length) {
            return;
        }
        const timer = window.setTimeout(() => {
            setVisibleChars((prev) => prev + 1);
            if (visibleChars % 3 === 0) {
                onTypeTickRef.current();
            }
        }, 18);
        return () => window.clearTimeout(timer);
    }, [visibleChars, resolvedText]);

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
            if (isCrossExamIntro) {
                return;
            }
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                handleInteract();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleInteract, isCrossExamIntro]);

    const speakerLabel = speakerNameOverride ?? SPEAKER_NAMES[speakerId];

    return (
        <div className="dialogue-box" onClick={handleInteract}>
            <div className="speaker-tag">{speakerLabel}</div>
            <div className="dialogue-text">{resolvedText.slice(0, visibleChars)}</div>
            {!isCrossExamIntro && (
                <div className="dialogue-hint">
                    {visibleChars < resolvedText.length ? 'Клик — ускорить текст' : 'Клик или Пробел — далее ▶'}
                </div>
            )}
        </div>
    );
}