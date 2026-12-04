import { useEffect, useState } from 'react';
import type { CharacterEmotion, CharacterStageState } from '../../domain/types/CharacterTypes';

interface SpritePortraitImageProps {
    src: string;
    id: CharacterStageState['id'];
    emotion: CharacterEmotion;
    corruptionLevel: number;
}

const failedSpriteUrls = new Set<string>();

const EMOTION_FALLBACKS: Record<CharacterEmotion, readonly CharacterEmotion[]> = {
    neutral: ['neutral', 'smile', 'happy', 'thinking'],
    happy: ['happy', 'smile', 'neutral'],
    smile: ['smile', 'happy', 'neutral'],
    thinking: ['thinking', 'neutral', 'smile', 'sad'],
    shocked: ['shocked', 'glitched', 'broken'],
    sad: ['sad', 'broken', 'thinking'],
    possessive: ['possessive', 'smile', 'glitched'],
    glitched: ['glitched', 'broken', 'shocked'],
    broken: ['broken', 'glitched', 'sad', 'shocked']
};

function loadImage(url: string): Promise<boolean> {
    if (failedSpriteUrls.has(url)) {
        return Promise.resolve(false);
    }
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => {
            failedSpriteUrls.add(url);
            resolve(false);
        };
        img.src = url;
    });
}

function buildSpriteFilter(emotion: CharacterEmotion, corruptionLevel: number): string {
    if (emotion === 'possessive') {
        return 'contrast(1.18) saturate(1.22) drop-shadow(0 0 18px rgba(239, 35, 60, 0.72))';
    }
    if (emotion === 'glitched' || emotion === 'broken' || corruptionLevel > 0.5) {
        return 'contrast(1.28) hue-rotate(-14deg) drop-shadow(4px 0 0 rgba(255, 0, 84, 0.8)) drop-shadow(-4px 0 0 rgba(0, 245, 212, 0.8))';
    }
    if (emotion === 'sad') {
        return 'saturate(0.75) brightness(0.92)';
    }
    return 'none';
}

export function useExternalSpriteSrc(
    id: CharacterStageState['id'],
    emotion: CharacterEmotion
): string | null {
    const [src, setSrc] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        const resolve = async () => {
            const candidates = EMOTION_FALLBACKS[emotion] ?? [emotion];
            for (const candidate of candidates) {
                const emotionUrl = './sprites/' + id + '_' + candidate + '.png';
                if (await loadImage(emotionUrl)) {
                    if (!cancelled) setSrc(emotionUrl);
                    return;
                }
            }
            const baseUrl = './sprites/' + id + '.png';
            if (await loadImage(baseUrl)) {
                if (!cancelled) setSrc(baseUrl);
                return;
            }
            if (!cancelled) setSrc(null);
        };
        void resolve();
        return () => {
            cancelled = true;
        };
    }, [id, emotion]);

    return src;
}

export function SpritePortraitImage(props: SpritePortraitImageProps) {
    const filter = buildSpriteFilter(props.emotion, props.corruptionLevel);
    return (
        <img
            src={props.src}
            alt={props.id}
            draggable={false}
            style={{
                height: '80vh',
                minHeight: 500,
                maxHeight: 820,
                maxWidth: '38vw',
                objectFit: 'contain',
                objectPosition: 'bottom center',
                filter,
                display: 'block'
            }}
        />
    );
}