import { useCallback, useEffect, useState } from 'react';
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

export function DialogueBox(props: DialogueBoxProps) {
    const resolvedText = props.rawText.replaceAll('{USERNAME}', props.osUsername);
    const [visibleChars, setVisibleChars] = useState(0);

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
                props.onTypeTick();
            }
        }, 18);
        return () => window.clearTimeout(timer);
    }, [visibleChars, resolvedText, props]);

    const handleInteract = useCallback(() => {
        if (props.isCrossExamIntro) {
            return;
        }
        if (visibleChars < resolvedText.length) {
            setVisibleChars(resolvedText.length);
            return;
        }
        props.onAdvance();
    }, [props, visibleChars, resolvedText.length]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                handleInteract();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleInteract]);

    const speakerLabel = props.speakerNameOverride ?? SPEAKER_NAMES[props.speakerId];

    return (
        <div className="dialogue-box" onClick={handleInteract}>
            <div className="speaker-tag">{speakerLabel}</div>
            <div className="dialogue-text">{resolvedText.slice(0, visibleChars)}</div>
            {!props.isCrossExamIntro && (
                <div className="dialogue-hint">
                    {visibleChars < resolvedText.length ? 'Клик — ускорить текст' : 'Клик или Пробел — далее ▶'}
                </div>
            )}
        </div>
    );
}
