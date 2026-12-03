import type { HistoryLogEntry } from '../../domain/types/GameStateTypes';

interface BacklogModalProps {
    isOpen: boolean;
    isActTwo: boolean;
    osUsername: string;
    history: readonly HistoryLogEntry[];
    onClose: () => void;
}

const SPEAKER_LABELS: Record<string, string> = {
    mira: 'Мира',
    lika: 'Лика',
    kir: 'Кир',
    system: 'СИСТЕМА',
    narrator: 'Рассказчик'
};

export function BacklogModal(props: BacklogModalProps) {
    if (!props.isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.82)',
                zIndex: 62,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 760,
                    maxHeight: '80vh',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: 20 }}>
                        {props.isActTwo ? 'Протокол памяти [ПЕРЕПИСАНО]' : 'Журнал диалогов'}
                    </h2>
                    <button className="btn" onClick={props.onClose}>Закрыть ✕</button>
                </div>

                <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 6 }}>
                    {props.history.length === 0 && (
                        <span style={{ color: 'var(--text-muted)' }}>Записей пока нет.</span>
                    )}
                    {props.history.map((entry, index) => {
                        const rawName = SPEAKER_LABELS[entry.speaker] ?? entry.speaker;
                        const corruptedKir = props.isActTwo && entry.speaker === 'kir';
                        const label = corruptedKir ? '[УДАЛЕНО]' : rawName;
                        const text = entry.text.replaceAll('{USERNAME}', props.osUsername);
                        return (
                            <div
                                key={`${index}_${entry.speaker}`}
                                style={{
                                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                                    paddingBottom: 8
                                }}
                            >
                                <strong style={{ color: corruptedKir ? '#ff0054' : 'var(--accent)', fontSize: 13 }}>
                                    {label}
                                </strong>
                                <div style={{ fontSize: 14, marginTop: 3, opacity: corruptedKir ? 0.65 : 1 }}>
                                    {text}
                                </div>
                            </div>
                        );
                    })}
                    {props.isActTwo && (
                        <div style={{ color: '#ff0054', fontSize: 13, fontStyle: 'italic', marginTop: 4 }}>
                            Мира: «Зачем ты оглядываешься на прошлые файлы, {props.osUsername}? Смотри только вперёд.»
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}