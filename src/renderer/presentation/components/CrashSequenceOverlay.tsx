import { useEffect, useRef, useState } from 'react';

interface CrashSequenceOverlayProps {
    durationMs: number;
    osUsername: string;
    onComplete: () => void;
}

export function CrashSequenceOverlay({
    durationMs,
    osUsername,
    onComplete
}: CrashSequenceOverlayProps) {
    const [visibleLines, setVisibleLines] = useState(1);
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    const lines = [
        '[MIRA_KERNEL_PANIC] Обнаружена утечка четвёртой стены в процессе alibi.exe',
        '>>> Пользователь: ' + osUsername + ' (уровень доступа: ВНЕШНИЙ)',
        '>>> detaching ./workspace/kir.chr ... OK',
        '>>> ERROR 0x000404: witness_pointer == NULL',
        '>>> Очистка памяти Акта 1 и рекомпиляция сценария...',
        '>>> Запуск ПРОТОКОЛ: [ТОЛЬКО_МЫ]...'
    ];

    useEffect(() => {
        const lineTimer = window.setInterval(() => {
            setVisibleLines((prev) => Math.min(lines.length, prev + 1));
        }, Math.max(180, Math.floor(durationMs / (lines.length + 1))));

        const endTimer = window.setTimeout(() => {
            onCompleteRef.current();
        }, durationMs);

        return () => {
            window.clearInterval(lineTimer);
            window.clearTimeout(endTimer);
        };
    }, [durationMs, lines.length]);

    return (
        <div
            onClick={() => onCompleteRef.current()}
            style={{
                position: 'absolute',
                inset: 0,
                background: '#080105',
                color: '#ff2a6d',
                fontFamily: 'Consolas, monospace',
                zIndex: 98,
                padding: '72px 64px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                cursor: 'pointer'
            }}
        >
            <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', background: '#d90429', padding: '6px 14px', alignSelf: 'flex-start' }}>
                FATAL EXCEPTION // MIRA_DAEMON
            </div>
            {lines.slice(0, visibleLines).map((line, i) => (
                <div key={i} style={{ fontSize: 16, letterSpacing: 0.4 }}>
                    {line}
                </div>
            ))}
        </div>
    );
}
