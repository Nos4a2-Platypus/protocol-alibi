import type { SceneNode } from '../../domain/types/SceneTypes';

export const INVESTIGATION_SCENES: readonly SceneNode[] = [
    {
        id: 'inv_pro_hub',
        kind: 'inspect',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [],
        speakerId: 'mira',
        promptText: 'Кликай по предметам в комнате (окно слева, зелёная доска, парта с кружкой), чтобы осмотреть клуб!',
        hotspots: [
            {
                id: 'inspect_window',
                label: 'Окно на закат',
                xPct: 2,
                yPct: 12,
                widthPct: 28,
                heightPct: 46,
                nextSceneId: 'inv_pro_window',
                inspectedFlag: 'pro_inspected_window'
            },
            {
                id: 'inspect_board',
                label: 'Зелёная доска клуба',
                xPct: 42,
                yPct: 26,
                widthPct: 36,
                heightPct: 27,
                nextSceneId: 'inv_pro_board',
                inspectedFlag: 'pro_inspected_board'
            },
            {
                id: 'inspect_desk',
                label: 'Стол Лики (кружка и тетрадь)',
                xPct: 14,
                yPct: 65,
                widthPct: 21,
                heightPct: 16,
                nextSceneId: 'inv_pro_desk',
                inspectedFlag: 'pro_inspected_desk'
            }
        ],
        proceedChoice: {
            id: 'finish_pro_inv',
            label: 'Начать разминку с Ликой ▶',
            nextSceneId: 'pro_02b'
        }
    },
    {
        id: 'inv_pro_board',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        setFlags: ['pro_inspected_board'],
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
        setFlags: ['pro_inspected_desk'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Рядом с тетрадью стоит моя кружка. Пакетик заварки из запертого шкафа уже лежит внутри, а вода остыла ещё в 16:15. Запомни эту улику!',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'inv_pro_window',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.04,
        setFlags: ['pro_inspected_window'],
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
            { id: 'word_alibi', label: 'Тема: «Алиби» (нравится Мире)', nextSceneId: 'poem_act1_2', setFlags: ['topic_alibi'] },
            {
                id: 'word_logic',
                label: 'Тема: «Противоречие» (нравится Лике)',
                nextSceneId: 'poem_act1_2',
                forbiddenFlag: 'lika_deleted_flag',
                setFlags: ['topic_logic']
            },
            {
                id: 'word_logic_broken',
                label: 'Тема: «Пр0т1в0речие» (нр████тся [ОШИБКА: LIKA.CHR])',
                nextSceneId: 'poem_act1_2',
                requiredFlag: 'lika_deleted_flag',
                isMetaTampered: true,
                setFlags: ['topic_logic']
            },
            { id: 'word_shadow', label: 'Тема: «Свидетель» (нравится Киру)', nextSceneId: 'poem_act1_2', setFlags: ['topic_shadow'] }
        ]
    },
    {
        id: 'poem_act1_2',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.08,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'poem_act1_2_nolika' },
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        promptText: 'Сборка Протокола дня (шаг 2/2): какое ключевое слово впишем в финал сценария?',
        choices: [
            { id: 'word_eternity', label: 'Слово: «Навсегда»', nextSceneId: 'poem_act1_done', setFlags: ['key_eternity'] },
            { id: 'word_truth', label: 'Слово: «Правда»', nextSceneId: 'poem_act1_done', setFlags: ['key_truth'] },
            { id: 'word_escape', label: 'Слово: «Выход»', nextSceneId: 'poem_act1_done', setFlags: ['key_escape'] }
        ]
    },
    {
        id: 'poem_act1_2_nolika',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'unease',
        glitchIntensity: 0.16,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.15 }],
        speakerId: 'mira',
        promptText: 'Сборка Протокола дня (шаг 2/2): какое ключевое слово впишем в финал, {USERNAME}?',
        choices: [
            { id: 'word_eternity_nl', label: 'Слово: «Навсегда»', nextSceneId: 'poem_act1_done', setFlags: ['key_eternity'] },
            { id: 'word_truth_nl', label: 'Слово: «Правда»', nextSceneId: 'poem_act1_done', setFlags: ['key_truth'] },
            { id: 'word_escape_nl', label: 'Слово: «Выход»', nextSceneId: 'poem_act1_done', setFlags: ['key_escape'] }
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
        text: '«Алиби» — мой любимый выбор, {USERNAME}! Протокол записан. Выйдите на минутку в коридор, пока я подготовлю кабинет для Акта 1!',
        metaOverrides: [
            {
                requiredFlag: 'topic_logic',
                text: 'Тема «Противоречие»? Строго, как любит Лика! Протокол записан — выйдите на минутку в коридор, пока я подготовлю кабинет для Акта 1.'
            },
            {
                requiredFlag: 'topic_shadow',
                text: 'Выбрал тему «Свидетель»? Кир точно оценит, {USERNAME}! Выйдите на минутку в коридор, пока я подготовлю кабинет для Акта 1.'
            }
        ],
        nextSceneId: 'hallway_01'
    },
    {
        id: 'inv_act1_hub',
        kind: 'inspect',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.04,
        characters: [],
        speakerId: 'mira',
        promptText: 'Осмотри место происшествия «Дела №1» (часы и жёлтый мел на передней парте, черновик и окно), чтобы открыть допрос Кира.',
        hotspots: [
            {
                id: 'a1_window',
                label: 'Ночное окно и защёлка',
                xPct: 2,
                yPct: 11,
                widthPct: 25,
                heightPct: 47,
                nextSceneId: 'inv_a1_window',
                inspectedFlag: 'a1_found_window'
            },
            {
                id: 'a1_watch',
                label: 'Разбитые наручные часы',
                xPct: 16,
                yPct: 74,
                widthPct: 15,
                heightPct: 13,
                nextSceneId: 'inv_a1_watch',
                inspectedFlag: 'a1_found_watch'
            },
            {
                id: 'a1_chalk',
                label: 'Коробка жёлтого мела',
                xPct: 33,
                yPct: 74,
                widthPct: 11,
                heightPct: 12,
                nextSceneId: 'inv_a1_chalk',
                inspectedFlag: 'a1_found_chalk'
            },
            {
                id: 'a1_draft',
                label: 'Черновик пьесы Кира',
                xPct: 44,
                yPct: 79,
                widthPct: 14,
                heightPct: 10,
                nextSceneId: 'inv_a1_script',
                inspectedFlag: 'a1_found_script'
            }
        ],
        proceedChoice: {
            id: 'a1_start_ce',
            label: 'Перейти к перекрёстному допросу Кира ▶',
            nextSceneId: 'act1_02',
            requiredFlags: ['a1_found_watch', 'a1_found_chalk']
        }
    },
    {
        id: 'inv_a1_watch',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'inv_a1_watch_nolika' },
        addEvidenceIds: ['ev_watch_broken'],
        setFlags: ['a1_found_watch'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Стрелки замерли на 21:10. На стекле — отчётливая полоса свежего жёлтого мела. Эта деталь точно пригодится против алиби Кира.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_watch_nolika',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.08,
        addEvidenceIds: ['ev_watch_broken'],
        setFlags: ['a1_found_watch'],
        characters: [{ id: 'mira', emotion: 'neutral', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'mira',
        text: 'Стрелки замерли на 21:10, на стекле след жёлтого мела. Запишем это в инвентарь.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_chalk',
        kind: 'dialogue',
        act: 1,
        background: 'archive_room',
        music: 'hallway_twilight',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_chalk_receipt'],
        setFlags: ['a1_found_chalk'],
        characters: [{ id: 'mira', emotion: 'neutral', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Сверим коробку с журналом инвентаря в архиве: жёлтый мел принесли в кабинет только в 21:05. До этого часа доска пустовала.',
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
        setFlags: ['a1_found_window'],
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
        setFlags: ['a1_found_script'],
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'kir',
        text: 'Хм, странно... Я писал пьесу на трёх персонажей, но внизу страницы чужим почерком приписано: «АРБИТР {USERNAME} НЕ ДОЛЖЕН УЙТИ». И кстати — файлы в ./workspace/ можно ведь и скопировать на память?..',
        nextSceneId: 'inv_act1_hub'
    }
];
