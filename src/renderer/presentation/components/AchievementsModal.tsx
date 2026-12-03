import { ALL_ACHIEVEMENTS } from '../../domain/types/AchievementTypes';
import { UiIcon } from './UiIcon';

interface AchievementsModalProps {
    isOpen: boolean;
    unlockedIds: readonly string[];
    onClose: () => void;
}

export function AchievementsModal({ isOpen, unlockedIds, onClose }: AchievementsModalProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.84)',
                zIndex: 66,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 720,
                    maxHeight: '82vh',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 className="title-serif" style={{ margin: 0, fontSize: 22 }}>
                        Достижения ({unlockedIds.length}/{ALL_ACHIEVEMENTS.length})
                    </h2>
                    <button className="btn" onClick={onClose}>Закрыть ✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {ALL_ACHIEVEMENTS.map((item) => {
                        const unlocked = unlockedIds.includes(item.id);
                        return (
                            <div
                                key={item.id}
                                style={{
                                    border: '1px solid ' + (unlocked ? '#ffd166' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 12,
                                    opacity: unlocked ? 1 : 0.65
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: unlocked ? '#ffd166' : 'var(--text-muted)' }}>
                                    <UiIcon
                                        name={unlocked ? 'check' : 'lock'}
                                        size={14}
                                        color={unlocked ? '#81b29a' : '#cbb8c4'}
                                    />
                                    <span>{unlocked || !item.secret ? item.title : 'Секретное достижение'}</span>
                                </div>
                                <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-muted)' }}>
                                    {unlocked || !item.secret
                                        ? item.description
                                        : 'Условие скрыто до получения.'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
