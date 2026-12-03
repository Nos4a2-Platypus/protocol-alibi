interface SettingsModalProps  {
    isOpen: boolean;
    volume: number;
    textSpeedMs: number;
    autoPlay: boolean;
    onVolumeChange: (val: number) => void;
    onTextSpeedChange: (ms: number) => void;
    onToggleAutoPlay: () => void;
    onClose: () => void;
}

export function SettingsModal(props: SettingsModalProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.8)',
                zIndex: 64,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 460,
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: 20 }}>Настройки</h2>
                    <button className="btn" onClick={props.onClose}>Закрыть ✕</button>
                </div>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
                    <span>Громкость звука: {Math.round(props.volume * 100)}%</span>
                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(props.volume * 100)}
                        onChange={(e) => props.onVolumeChange(Number(e.target.value) / 100)}
                    />
                </label>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ fontSize: 14 }}>Скорость печати текста:</span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {[
                            { label: 'Медленно', ms: 32 },
                            { label: 'Обычно', ms: 18 },
                            { label: 'Быстро', ms: 6 },
                            { label: 'Мгновенно', ms: 0 }
                        ].map((opt) => (
                            <button
                                key={opt.ms}
                                className={`btn ${props.textSpeedMs === opt.ms ? 'btn-active' : ''}`}
                                onClick={() => props.onTextSpeedChange(opt.ms)}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14 }}>Автоматическое чтение диалогов:</span>
                    <button
                        className={`btn ${props.autoPlay ? 'btn-active' : ''}`}
                        onClick={props.onToggleAutoPlay}
                    >
                        {props.autoPlay ? 'Включено' : 'Выключено'}
                    </button>
                </div>
            </div>
        </div>
    );
}