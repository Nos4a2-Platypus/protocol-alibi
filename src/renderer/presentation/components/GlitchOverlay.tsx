interface GlitchOverlayProps {
    intensity: number;
}

export function GlitchOverlay({ intensity }: GlitchOverlayProps) {
    if (intensity <= 0.01) {
        return null;
    }

    return (
        <>
            <div className="scanlines" style={{ opacity: Math.min(1, intensity * 1.2) }} />
            {intensity > 0.45 && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        zIndex: 41,
                        boxShadow: `inset 0 0 ${Math.round(intensity * 120)}px rgba(255, 0, 84, 0.55)`
                    }}
                />
            )}
        </>
    );
}