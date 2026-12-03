import { UiIcon } from './UiIcon';

interface EndingsModalProps {
    isOpen: boolean;
    unlockedEndings: readonly string[];
    onClose: () => void;
}

const ALL_ENDINGS = [
    {
        id: 'Концовка А: Тишина за гранью файла',
        desc: 'Принять перемирие с Мирой после взлома её защиты в Акте 2.',
        hint: 'Достижимо в финале истории.'
    },
    {
        id: 'Концовка Б: Чистый лист клуба',
        desc: 'Восстановить исходные файлы и всех участников клуба «Алиби».',
        hint: 'Достижимо в финале истории.'
    },
    {
        id: 'Концовка В (Секретная): Сохранённый свидетель',
        desc: 'Переиграть сам сценарий, сохранив резервную копию kir.chr и вернув её в ./workspace/ в Акте 2.',
        hint: 'Скрытая концовка: ответ лежит не только внутри игрового окна.'
    },
    {
        id: 'Концовка Г: Безмолвный дуэт',
        desc: 'Пройти Акт 2 без Лики (удалив lika.chr из ./workspace/) и остаться вдвоём с Мирой.',
        hint: 'Скрытая концовка: попробуйте изменить состав клуба заранее.'
    }
] as const;

export function EndingsModal({ isOpen, unlockedEndings, onClose }: EndingsModalProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.84)',
                zIndex: 65,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 640,
                    maxHeight: '84vh',
                    overflowY: 'auto',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 className="title-serif" style={{ margin: 0, fontSize: 22 }}>
                        Архив концовок ({unlockedEndings.length}/{ALL_ENDINGS.length})
                    </h2>
                    <button className="btn" onClick={onClose}>Закрыть ✕</button>
                </div>

                {ALL_ENDINGS.map((item) => {
                    const unlocked = unlockedEndings.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            style={{
                                border: '1px solid ' + (unlocked ? '#ffd166' : 'var(--panel-border)'),
                                borderRadius: 10,
                                padding: 14,
                                opacity: unlocked ? 1 : 0.78
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15, color: unlocked ? '#ffd166' : 'var(--text-muted)' }}>
                                <UiIcon
                                    name={unlocked ? 'trophy' : 'lock'}
                                    size={15}
                                    color={unlocked ? '#ffd166' : '#cbb8c4'}
                                />
                                <span>{unlocked ? item.id : '[ЗАШИФРОВАНО]'}</span>
                            </div>
                            <div style={{ fontSize: 13, marginTop: 6 }}>
                                {unlocked ? item.desc : item.hint}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
