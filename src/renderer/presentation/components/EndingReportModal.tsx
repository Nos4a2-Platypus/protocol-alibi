import type { EndingSummary } from '../../domain/types/GameStateTypes';
import { UiIcon } from './UiIcon';

interface EndingReportModalProps {
    summary: EndingSummary | null;
    osUsername: string;
    onClose: () => void;
}

export function EndingReportModal({ summary, osUsername, onClose }: EndingReportModalProps) {
    if (!summary) {
        return null;
    }

    const intervened =
        summary.flags.includes('workspace_intervened') ||
        summary.flags.includes('lika_deleted_flag') ||
        summary.meta.miraDeletedByPlayer ||
        Boolean(summary.meta.kirSavedByPlayer) ||
        Boolean(summary.meta.likaDeleted) ||
        Boolean(summary.meta.likaCorrupted);

    const checks = [
        {
            label: 'Выужена скрытая реплика Кира давлением (21:00)',
            done: summary.flags.includes('kir_pressed_time')
        },
        {
            label: 'Обнаружен архив Цикла №0 (archive_prev_arbiter.log)',
            done: summary.flags.includes('found_archive_log') || summary.flags.includes('a2_found_mirror')
        },
        {
            label: 'Идеальный допрос без ошибок',
            done: summary.mistakesCount === 0
        },
        {
            label: 'Прямое вмешательство в ./workspace/',
            done: intervened
        }
    ];

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 3, 10, 0.86)',
                zIndex: 80,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 600,
                    background: 'var(--panel-bg)',
                    border: '2px solid #ffd166',
                    borderRadius: 14,
                    padding: 26,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.85)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ffd166' }}>
                    <UiIcon name="trophy" size={22} color="#ffd166" />
                    <span style={{ fontSize: 13, letterSpacing: 2, fontWeight: 700 }}>
                        ОТЧЁТ АРБИТРА // ДЕЛО ЗАКРЫТО
                    </span>
                </div>

                <h2 className="title-serif" style={{ margin: 0, fontSize: 26 }}>
                    {summary.endingTitle}
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <div style={{ border: '1px solid var(--panel-border)', borderRadius: 8, padding: 10 }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Арбитр</div>
                        <strong style={{ fontSize: 15 }}>{osUsername}</strong>
                    </div>
                    <div style={{ border: '1px solid var(--panel-border)', borderRadius: 8, padding: 10 }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Ошибок на допросах</div>
                        <strong style={{ fontSize: 15 }}>{summary.mistakesCount}</strong>
                    </div>
                    <div style={{ border: '1px solid var(--panel-border)', borderRadius: 8, padding: 10 }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Концовки</div>
                        <strong style={{ fontSize: 15 }}>{summary.meta.unlockedEndings.length}/4</strong>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <strong style={{ fontSize: 13, color: 'var(--text-muted)' }}>Секреты цикла:</strong>
                    {checks.map((item) => (
                        <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, opacity: item.done ? 1 : 0.55 }}>
                            <UiIcon
                                name={item.done ? 'check' : 'lock'}
                                size={15}
                                color={item.done ? '#81b29a' : '#cbb8c4'}
                            />
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>

                <button className="btn btn-danger" style={{ alignSelf: 'flex-end', marginTop: 6 }} onClick={onClose}>
                    <UiIcon name="play" size={14} /> В главное меню
                </button>
            </div>
        </div>
    );
}
