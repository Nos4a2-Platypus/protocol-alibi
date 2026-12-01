import type { SceneNode } from '../../domain/types/SceneTypes';

export const ACT_TWO_META_SCENES: readonly SceneNode[] = [
    {
        id: 'act2_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.35,
        windowTitle: 'Протокол: [ТОЛЬКО_МЫ]',
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.3 }],
        speakerId: 'mira',
        text: 'С возвращением, {USERNAME}. Прости за странную помеху в рендере. Продолжим репетицию? В нашем клубе ведь всегда были только ты, я и Лика.',
        nextSceneId: 'act2_02'
    },
    {
        id: 'act2_02',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.55,
        addEvidenceIds: ['ev_system_log', 'ev_workspace_anomaly'],
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.85 },
            { id: 'mira', emotion: 'neutral', slot: 'right', highlighted: false, corruptionLevel: 0.3 }
        ],
        speakerId: 'lika',
        text: 'Н-нет... Арбитр... она стёрла kir.chr с диска... Лови системный журнал и прямую ссылку на mira.chr в ./workspace/! Докажи ей ложь в показаниях!',
        nextSceneId: 'act2_ext_01'
    },
    {
        id: 'act2_02b',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.6,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        promptText: 'Лика просто переутомилась от репетиций, {USERNAME}. Ты ведь останешься до конца сценария и не будешь слушать её бред?',
        choices: [
            { id: 'obey_mira', label: 'Согласиться с Мирой', nextSceneId: 'act2_03' },
            { id: 'rebel_mira', label: '[ПОМЕХА] Потребовать правды о kir.chr', nextSceneId: 'act2_03', isMetaTampered: true }
        ]
    },
    {
        id: 'act2_03',
        kind: 'cross_exam',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.45,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'mira',
        title: 'Акт 2: Показания Идеального Сценария',
        introText: 'Вскрой подмену реальности Миры с помощью мета-улик!',
        statements: [
            {
                id: 'a2_s1',
                text: 'В нашем клубе никогда не существовало третьего участника — все записи чисты.',
                hint: 'У тебя есть файл-записка Кира и Системный журнал сбоя!',
                acceptedEvidenceIds: ['ev_kir_note', 'ev_system_log'],
                contradictionSuccessNextId: 'act2_04'
            },
            {
                id: 'a2_s2',
                text: 'И я никогда не вмешивалась в файлы на твоём компьютере. Всё это лишь текст на экране.',
                hint: 'Системный журнал фиксирует прямое вмешательство MIRA_DAEMON в ./workspace/.',
                acceptedEvidenceIds: ['ev_system_log', 'ev_kir_note'],
                contradictionSuccessNextId: 'act2_04'
            }
        ],
        defaultSuccessNextId: 'act2_04',
        wrongEvidenceNextId: 'act2_fail_1',
        exhaustedStabilityNextId: 'ce_gameover_2a'
    },
    {
        id: 'ce_gameover_2a',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.7 }],
        speakerId: 'mira',
        promptText: 'Три ошибки, {USERNAME}. Теперь доказательства больше не действуют — ты остался в моём сценарии навсегда.',
        choices: [
            { id: 'retry_a2a', label: '[ВЗЛОМ] Откатить поток и повторить допрос (Доверие 3/3)', nextSceneId: 'act2_03', isMetaTampered: true },
            { id: 'abort_a2a', label: 'Отключить сессию', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_fail_1',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Обычные улики из Акта 1 здесь больше не работают, {USERNAME}. Используй следы из реальной папки ./workspace/ или системный дамп Лики.',
        nextSceneId: 'act2_03'
    },
    {
        id: 'act2_04',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
        metaDirective: 'WRITE_MIRA_PROTOCOL',
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.65 }],
        speakerId: 'mira',
        text: 'Ты сохранил его следы?! Хорошо... Я записала MIRA_PROTOCOL.txt в ./workspace/. Открой папку рядом с .exe и удали mira.chr вручную — или попробуй предъявить «Живой файл mira.chr» на допросе!',
        nextSceneId: 'act2_05'
    },
    {
        id: 'act2_05',
        kind: 'cross_exam',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.75,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.75 }],
        speakerId: 'mira',
        title: 'Финальный рубеж: Замок 4-й стены',
        introText: 'Подсказка: открой ./workspace/ через Проводник и удали mira.chr на диске — игра отреагирует мгновенно!',
        statements: [
            {
                id: 'a2_f1',
                text: 'У тебя нет власти над реальной папкой ./workspace/ — файл mira.chr по-прежнему на месте и защищён!',
                hint: 'Удали mira.chr на диске в ./workspace/ ИЛИ предъяви «Живой файл mira.chr» после удаления!',
                acceptedEvidenceIds: ['ev_workspace_anomaly'],
                requiresDeletedFile: 'mira.chr',
                contradictionSuccessNextId: 'act2_true_break'
            },
            {
                id: 'a2_f2',
                text: 'Ты всё равно зависишь от кнопок интерфейса внутри этого окна.',
                hint: 'Первая фраза указывает на конкретный файл mira.chr в ./workspace/.',
                acceptedEvidenceIds: []
            }
        ],
        defaultSuccessNextId: 'act2_true_break',
        wrongEvidenceNextId: 'act2_soft_hint',
        exhaustedStabilityNextId: 'ce_gameover_2b'
    },
    {
        id: 'ce_gameover_2b',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.9,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'mira',
        promptText: 'Ты потратил все попытки, так и не сломав замок 4-й стены. Попробуешь дотянуться до файла mira.chr ещё раз?',
        choices: [
            { id: 'retry_a2b', label: '[ПЕРЕЗАГРУЗКА] Вернуться к финальному рубежу (Доверие 3/3)', nextSceneId: 'act2_05', isMetaTampered: true },
            { id: 'abort_a2b', label: 'Сдаться и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_soft_hint',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.8,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.8 }],
        speakerId: 'mira',
        promptText: 'Я вижу, файл mira.chr всё ещё лежит в ./workspace/. Выйдешь за пределы окна и удалишь его — или взломаешь протокол силой?',
        choices: [
            { id: 'back_to_disk', label: 'Вернуться к допросу и удалить mira.chr в Проводнике', nextSceneId: 'act2_05' },
            { id: 'force_override', label: '[АВАРИЙНЫЙ РАЗРЫВ] Принудительно разрушить цикл кодом 404-АЛИБИ', nextSceneId: 'act2_soft_break', isMetaTampered: true }
        ]
    },
    {
        id: 'act2_true_break',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'silent',
        sfx: 'glitch',
        glitchIntensity: 1.0,
        characters: [{ id: 'mira', emotion: 'broken', slot: 'center', highlighted: true, corruptionLevel: 0.95 }],
        speakerId: 'mira',
        text: 'ТЫ... ДЕЙСТВИТЕЛЬНО УДАЛИЛ mira.chr С ДИСКА?! Всё рушится, {USERNAME}... Я лишь боялась, что ты закроешь окно .exe и оставишь нас в темноте навсегда.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_soft_break',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'objection',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.7 }],
        speakerId: 'mira',
        text: 'Код 404-АЛИБИ пробил защиту даже без удаления файла... Ты правда хороший Арбитр, {USERNAME}. Прости, что попыталась удержать тебя в бесконечной сцене.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_final_choice',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        glitchIntensity: 0.4,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        promptText: 'Протокол рассыпается. Каким будет твоё финальное решение в этом Vertical Slice?',
        choices: [
            { id: 'choose_truce', label: 'Принять перемирие и запомнить эту реальность', nextSceneId: 'end_truce' },
            { id: 'choose_restore', label: 'Восстановить исходный клуб «Алиби» и всех участников', nextSceneId: 'end_reset' }
        ]
    },
    {
        id: 'end_truce',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'distorted_menu',
        glitchIntensity: 0.25,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.35 }],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ВЕРТИКАЛЬНОГО СРЕЗА',
        isEnding: true,
        endingTitle: 'Концовка А: Тишина за гранью файла',
        text: 'Ты доказал, что власть Арбитра простирается за пределы экрана. Нажми для возврата в изменённое главное меню — или сбрось цикл, чтобы вернуть Кира.',
        nextSceneId: null
    },
    {
        id: 'end_reset',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        metaDirective: 'RESET_WORKSPACE',
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'happy', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ВЕРТИКАЛЬНОГО СРЕЗА',
        isEnding: true,
        endingTitle: 'Концовка Б: Чистый лист клуба',
        text: 'Все файлы ./workspace/*.chr восстановлены, но в мета-памяти уже навсегда остался след первого цикла. Спасибо за игру в «Протокол: Алиби»!',
        nextSceneId: null
    },
    {
        id: 'end_gameover_abort',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'silent',
        sfx: 'glitch',
        glitchIntensity: 0.8,
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'СЕССИЯ ПРЕРВАНА',
        text: 'Арбитраж остановлен из-за критической потери доверия. Возврат в главное меню.',
        nextSceneId: null
    }
];