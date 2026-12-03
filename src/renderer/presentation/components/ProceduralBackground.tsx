import { useEffect, useRef, useState } from 'react';
import type { BackgroundId } from '../../domain/types/SceneTypes';

interface ProceduralBackgroundProps {
    background: BackgroundId;
}

const failedBackgroundUrls = new Set<string>();

function ClubWarmScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#3a2030" />
            <rect x="70" y="90" width="320" height="310" fill="#feb47b" opacity="0.7" />
            <rect x="520" y="180" width="460" height="200" fill="#1e3a30" stroke="#8d6e63" strokeWidth="10" />
            <rect x="0" y="540" width="1280" height="180" fill="#5a3426" />
        </svg>
    );
}

function HallwayScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <linearGradient id="hallGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6a3644" />
                    <stop offset="60%" stopColor="#3c1e2e" />
                    <stop offset="100%" stopColor="#1b0e18" />
                </linearGradient>
            </defs>
            <rect width="1280" height="720" fill="url(#hallGrad)" />
            <polygon points="0,40 420,160 420,520 0,680" fill="#ff9e6d" opacity="0.35" />
            <line x1="0" y1="540" x2="1280" y2="540" stroke="#9e6252" strokeWidth="4" />
            <rect x="860" y="150" width="150" height="370" fill="#4f2d26" stroke="#2c1713" strokeWidth="6" />
        </svg>
    );
}

function InterrogationScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#0d1522" />
            <rect x="520" y="180" width="460" height="200" fill="#132230" stroke="#475569" strokeWidth="8" />
            <rect x="0" y="530" width="1280" height="190" fill="#1e293b" />
        </svg>
    );
}

function CorruptedVoidScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#1b0510" />
            <line x1="0" y1="200" x2="1280" y2="215" stroke="#ff0054" strokeWidth="2" opacity="0.4" />
            <line x1="0" y1="480" x2="1280" y2="465" stroke="#00f5d4" strokeWidth="2" opacity="0.3" />
        </svg>
    );
}

function loadBackgroundImage(url: string): Promise<boolean> {
    if (failedBackgroundUrls.has(url)) {
        return Promise.resolve(false);
    }
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => {
            failedBackgroundUrls.add(url);
            resolve(false);
        };
        img.src = url;
    });
}

export function ProceduralBackground({ background }: ProceduralBackgroundProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [prevImageUrl, setPrevImageUrl] = useState<string | null>(null);
    const activeUrlRef = useRef<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        const resolve = async () => {
            for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
                const candidate = './backgrounds/' + background + '.' + ext;
                if (await loadBackgroundImage(candidate)) {
                    if (!cancelled) {
                        if (activeUrlRef.current && activeUrlRef.current !== candidate) {
                            setPrevImageUrl(activeUrlRef.current);
                        }
                        activeUrlRef.current = candidate;
                        setImageUrl(candidate);
                    }
                    return;
                }
            }
            if (!cancelled) {
                activeUrlRef.current = null;
                setPrevImageUrl(null);
                setImageUrl(null);
            }
        };
        void resolve();
        return () => {
            cancelled = true;
        };
    }, [background]);

    if (imageUrl) {
        return (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                {prevImageUrl && prevImageUrl !== imageUrl && (
                    <img
                        src={prevImageUrl}
                        alt=""
                        draggable={false}
                        style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                        }}
                    />
                )}
                <img
                    key={imageUrl}
                    src={imageUrl}
                    alt={background}
                    draggable={false}
                    className="bg-fade-in"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                    }}
                />
            </div>
        );
    }

    if (background === 'club_warm' || background === 'archive_room') return <ClubWarmScene />;
    if (background === 'hallway') return <HallwayScene />;
    if (background === 'interrogation') return <InterrogationScene />;
    return <CorruptedVoidScene />;
}
