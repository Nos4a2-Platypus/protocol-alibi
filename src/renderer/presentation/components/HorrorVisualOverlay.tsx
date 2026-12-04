import { useEffect, useState } from 'react';
import type { HorrorEffectType } from '../../domain/types/SceneTypes';

interface HorrorVisualOverlayProps {
    effect?: HorrorEffectType;
    osUsername: string;
    sceneId: string;
}

export function HorrorVisualOverlay({ effect, osUsername, sceneId }: HorrorVisualOverlayProps) {
    const [eyesVisible, setEyesVisible] = useState(false);
    const [stareText, setStareText] = useState<string | null>(null);

    useEffect(() => {
        if (effect !== 'eyes_flash') {
            setEyesVisible(false);
            return;
        }
        setEyesVisible(true);
        const timer = window.setTimeout(() => setEyesVisible(false), 210);
        return () => window.clearTimeout(timer);
    }, [effect, sceneId]);

    useEffect(() => {
        if (effect !== 'watcher_stare') {
            setStareText(null);
            return;
        }
        const phrases = [
            'Я ВИЖУ ТЕБЯ, ' + osUsername.toUpperCase(),
            'НЕ ЗАКРЫВАЙ ЭТО ОКНО',
            'ТЫ ВСЁ ЕЩЁ СНАРУЖИ?'
        ];
        let hideTimer: number | null = null;
        const interval = window.setInterval(() => {
            const pick = phrases[Math.floor(Math.random() * phrases.length)];
            setStareText(pick);
            if (hideTimer !== null) {
                window.clearTimeout(hideTimer);
            }
            hideTimer = window.setTimeout(() => {
                hideTimer = null;
                setStareText(null);
            }, 220);
        }, 6800);
        return () => {
            window.clearInterval(interval);
            if (hideTimer !== null) {
                window.clearTimeout(hideTimer);
            }
        };
    }, [effect, osUsername, sceneId]);

    return (
        <>
            {eyesVisible && (
                <div className="horror-eyes-flash">
                    <svg width="520" height="220" viewBox="0 0 520 220">
                        <ellipse cx="150" cy="110" rx="82" ry="44" fill="#ffffff" />
                        <ellipse cx="370" cy="110" rx="82" ry="44" fill="#ffffff" />
                        <circle cx="150" cy="110" r="14" fill="#050004" />
                        <circle cx="370" cy="110" r="14" fill="#050004" />
                        <circle cx="150" cy="110" r="3" fill="#ff0054" />
                        <circle cx="370" cy="110" r="3" fill="#ff0054" />
                    </svg>
                </div>
            )}
            {stareText && (
                <div className="horror-subliminal">
                    {stareText}
                </div>
            )}
        </>
    );
}
