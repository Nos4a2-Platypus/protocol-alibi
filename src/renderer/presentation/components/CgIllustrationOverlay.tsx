import { useEffect, useState } from 'react';

interface CgIllustrationOverlayProps {
    cgId?: string;
}

const failedCgUrls = new Set<string>();

function loadCg(url: string): Promise<boolean> {
    if (failedCgUrls.has(url)) {
        return Promise.resolve(false);
    }
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => {
            failedCgUrls.add(url);
            resolve(false);
        };
        img.src = url;
    });
}

export function CgIllustrationOverlay({ cgId }: CgIllustrationOverlayProps) {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!cgId) {
            setUrl(null);
            return;
        }
        let cancelled = false;
        const resolve = async () => {
            for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
                const candidate = './cg/' + cgId + '.' + ext;
                if (await loadCg(candidate)) {
                    if (!cancelled) setUrl(candidate);
                    return;
                }
            }
            if (!cancelled) setUrl(null);
        };
        void resolve();
        return () => {
            cancelled = true;
        };
    }, [cgId]);

    if (!url) {
        return null;
    }

    return (
        <img
            src={url}
            alt={cgId ?? 'cg'}
            draggable={false}
            className="bg-fade-in"
            style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                pointerEvents: 'none',
                zIndex: 15
            }}
        />
    );
}
