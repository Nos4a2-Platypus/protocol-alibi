import type { SceneNode } from '../../domain/types/SceneTypes';

export const INVESTIGATION_SCENES: readonly SceneNode[] = [
    {
        id: 'inv_pro_hub',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        promptText: 'Осмотри клубную комнату перед тренировочным допросом, Арбитр — улики скрыты в деталях!',
        choices: [
            { id: 'inspect_board', label: 'Осмотреть зелёную доску клуба', nextSceneId: 'inv_pro_board' },
            { id: 'inspect_desk', label: 'Заглянуть на стол Лики (чайный сервис)', nextSceneId: 'inv_pro_desk' },
            { id: 'inspect_window', label: 'Подойти к окну на закат', nextSceneId: 'inv_pro_window' },
            { id: 'finish_pro_inv', label: 'Начать разминку с Ликой ▶', nextSceneId: 'pro_03' }
        ]
    },
    {
        id: 'inv_pro_board',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'На доске начерчена схема «Идеального Алиби». Мира сама выводила каждую стрелку перед твоим приходом — она готовилась к этому дню целую неделю.',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'inv_pro_desk',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_tea_cup'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'На столе стоит керамическая кружка. Пакетик заварки из запертого шкафа уже лежит внутри, а сама вода остыла ещё в 16:15. Запомни эту улику!',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'inv_pro_window',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.04,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Странный закат, правда? Такое чувство, будто за стеклом нет ни города, ни улицы — только свет ровно настолько, чтобы мы видели друг друга.',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'poem_act1_1',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.05,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        promptText: 'Сборка Протокола дня (шаг 1/2): выбери главную тему завтрашнего расследования.',
        choices: [
            { id: 'word_alibi', label: 'Тема: «Алиби» (нравится Мире)', nextSceneId: 'poem_act1_2' },
            { id: 'word_logic', label: 'Тема: «Противоречие» (нравится Лике)', nextSceneId: 'poem_act1_2' },
            { id: 'word_shadow', label: 'Тема: «Свидетель» (нравится Киру)', nextSceneId: 'poem_act1_2' }
        ]
    },
    {
        id: 'poem_act1_2',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.08,
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        promptText: 'Сборка Протокола дня (шаг 2/2): какое ключевое слово впишем в финал сценария?',
        choices: [
            { id: 'word_eternity', label: 'Слово: «Навсегда»', nextSceneId: 'poem_act1_done' },
            { id: 'word_truth', label: 'Слово: «Правда»', nextSceneId: 'poem_act1_done' },
            { id: 'word_escape', label: 'Слово: «Выход»', nextSceneId: 'poem_act1_done' }
        ]
    },
    {
        id: 'poem_act1_done',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.05,
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Отлично, {USERNAME}! Протокол записан. Погасим тёплый свет, включим лампу допросной — и начнём Акт 1!',
        nextSceneId: 'act1_01'
    },
    {
        id: 'inv_act1_hub',
        kind: 'choice',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.04,
        characters: [
            { id: 'mira', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        promptText: 'Перед началом допроса Кира изучи все точки места происшествия в «Деле №1».',
        choices: [
            { id: 'a1_watch', label: 'Изучить разбитые наручные часы на столе', nextSceneId: 'inv_a1_watch' },
            { id: 'a1_chalk', label: 'Проверить журнал выдачи жёлтого мела', nextSceneId: 'inv_a1_chalk' },
            { id: 'a1_window', label: 'Осмотреть оконную раму и щеколду', nextSceneId: 'inv_a1_window' },
            { id: 'a1_draft', label: 'Прочесть черновик пьесы Кира', nextSceneId: 'inv_a1_script' },
            { id: 'a1_start_ce', label: 'Перейти к перекрёстному допросу Кира ▶', nextSceneId: 'act1_02' }
        ]
    },
    {
        id: 'inv_a1_watch',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_watch_broken'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Стрелки замерли на 21:10. На стекле — отчётливая полоса свежего жёлтого мела. Эта деталь точно пригодится против алиби Кира.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_chalk',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_chalk_receipt'],
        characters: [{ id: 'mira', emotion: 'neutral', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'В журнале инвентаря чёрным по белому: коробку жёлтого мела принесли в кабинет только в 21:05. До этого часа доска пустовала.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_window',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_window_latch'],
        characters: [{ id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Оконная защёлка заперта изнутри, снаружи ни царапины. Отличный фокус с запертой комнатой, правда?',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_script',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.14,
        addEvidenceIds: ['ev_script_draft'],
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'kir',
        text: 'Хм, странно... Я писал пьесу на трёх персонажей, но внизу страницы чьим-то чужим почерком приписано: «АРБИТР {USERNAME} НЕ ДОЛЖЕН УЙТИ». Это твоя шутка, Мира?',
        nextSceneId: 'inv_act1_hub'
    }
];