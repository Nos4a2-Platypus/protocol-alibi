export interface AchievementDefinition {
    id: string;
    title: string;
    description: string;
    secret?: boolean;
}

export const ALL_ACHIEVEMENTS: readonly AchievementDefinition[] = [
    {
        id: 'clean_logic',
        title: 'Чистая логика',
        description: 'Пройти историю до финала без единой ошибки на допросах.'
    },
    {
        id: 'attentive_reader',
        title: 'Внимательный читатель',
        description: 'Осмотреть все интерактивные объекты на локациях во всех трёх актах.'
    },
    {
        id: 'press_master',
        title: 'Мастер допроса',
        description: 'Выудить скрытую реплику давлением и отбить обвинение против себя.',
        secret: true
    },
    {
        id: 'midnight_arbiter',
        title: 'Полуночный Арбитр',
        description: 'Оказаться в рассыпающемся клубе после полуночи по системным часам.',
        secret: true
    },
    {
        id: 'disobedient',
        title: 'Непослушный',
        description: 'Попытаться закрыть окно приложения вопреки воле Президента клуба.',
        secret: true
    },
    {
        id: 'self_taught_hacker',
        title: 'Хакер-самоучка',
        description: 'Переписать правила доступа за пределами интерфейса.',
        secret: true
    },
    {
        id: 'keeper',
        title: 'Хранитель',
        description: 'Спасти того, кто должен был исчезнуть в конце первого дела.',
        secret: true
    },
    {
        id: 'silent_duet_ach',
        title: 'Безмолвный дуэт',
        description: 'Дойти до финала вдвоём в абсолютно тихом классе.',
        secret: true
    },
    {
        id: 'memory_zero',
        title: 'Свидетель Цикла №0',
        description: 'Пройти бонусную главу об истоках клуба.',
        secret: true
    }
];
