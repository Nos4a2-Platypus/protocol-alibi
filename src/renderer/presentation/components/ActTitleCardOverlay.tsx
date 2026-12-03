import { useEffect, useRef } from 'react';

export interface ActCardInfo {
    code: string;
    title: string;
    subtitle: string;
    corrupted?: boolean;
}

interface ActTitleCardOverlayProps {
    card: ActCardInfo;
    onComplete: () => void;
}

export function ActTitleCardOverlay({ card, onComplete }: ActTitleCardOverlayProps) {
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    useEffect(() => {
        const timer = window.setTimeout(() => {
            onCompleteRef.current();
        }, 1900);
        return () => window.clearTimeout(timer);
    }, [card.code, card.title]);

    return (
        <div
            className="act-title-card"
            onClick={() => onCompleteRef.current()}
            style={{
                background: card.corrupted
                    ? 'radial-gradient(circle, #2a0411 0%, #050104 85%)'
                    : 'radial-gradient(circle, #24162c 0%, #09050c 85%)'
            }}
        >
            <div
                style={{
                    fontSize: 14,
                    letterSpacing: 4,
                    fontWeight: 700,
                    color: card.corrupted ? '#ff2a6d' : '#ffd166',
                    textTransform: 'uppercase'
                }}
            >
                {card.code}
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: 1, textAlign: 'center' }}>
                {card.title}
            </div>
            <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>
                {card.subtitle}
            </div>
        </div>
    );
}
