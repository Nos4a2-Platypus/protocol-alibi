import type { SceneNode } from '../../domain/types/SceneTypes';

export const ACT_TWO_EXTENDED_SCENES: readonly SceneNode[] = [
    {
        id: 'act2_ext_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.45,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0.35 }],
        speakerId: 'mira',
        text: 'Ну вот и началось «Дело №2»! Здесь больше нет лишнего шума, {USERNAME}. Можешь осмотреть нашу новую комнату перед финальной репетицией.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_act2_hub',
        kind: 'inspect',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.52,
        characters: [],
        speakerId: 'mira',
        promptText: '«Дело №2 — Убийство, которого не было». Кликай по аномалиям в разрушенном классе, {USERNAME}.',
        hotspots: [
            {
                id: 'a2_clock',
                label: 'Часы над доской',
                xPct: 55,
                yPct: 14,
                widthPct: 8,
                heightPct: 12,
                nextSceneId: 'inv_a2_clock',
                inspectedFlag: 'a2_found_clock'
            },
            {
                id: 'a2_mirror',
                label: 'Разбитое окно клуба',
                xPct: 2,
                yPct: 12,
                widthPct: 28,
                heightPct: 46,
                nextSceneId: 'inv_a2_mirror',
                inspectedFlag: 'a2_found_mirror',
                corruptedShift: true
            },
            {
                id: 'a2_chair',
                label: 'Опрокинутый стул свидетеля',
                xPct: 64,
                yPct: 53,
                widthPct: 11,
                heightPct: 18,
                nextSceneId: 'inv_a2_chair',
                inspectedFlag: 'a2_found_chair'
            }
        ],
        proceedChoice: {
            id: 'a2_continue',
            label: 'Продолжить сценарий Миры ▶',
            nextSceneId: 'act2_ext_02'
        }
    },
    {
        id: 'inv_a2_clock',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.58,
        addEvidenceIds: ['ev_corrupted_clock'],
        setFlags: ['a2_found_clock'],
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'mira',
        text: 'Стрелки больше не спешат, {USERNAME}. Они отсчитывают время назад — к моменту, когда ты впервые открыл наш файл.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_a2_mirror',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.78,
        metaDirective: 'WRITE_ARCHIVE_LOG',
        addEvidenceIds: ['ev_arbiter_log'],
        setFlags: ['a2_found_mirror', 'found_archive_log'],
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'ЭХО ЦИКЛА №0',
        text: '[Помеха за разбитым стеклом]: «...он тоже думал, что файлы *.chr нельзя вынести из ./workspace/. Я сбросил archive_prev_arbiter.log, пока Мира отвернулась...»',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_a2_chair',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.62,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'inv_a2_chair_nolika' },
        setFlags: ['a2_found_chair'],
        characters: [{ id: 'lika', emotion: 'broken', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'lika',
        text: '[ОТЧЁТ_ТАЙМЛАЙНА]: Место свидетеля пусто. Указатель kir.chr отсутствует. Если в ./workspace/ не вернуть копию — индекс останется нулевым навсегда.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_a2_chair_nolika',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.72,
        setFlags: ['a2_found_chair'],
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'СИСТЕМА',
        text: '[ПУСТОЙ_КЛАСС]: Указатели kir.chr и lika.chr отсутствуют. Помощь аналитика недоступна.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'act2_ext_02',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'act2_ext_03' },
        metaDirective: 'WRITE_LIKA_SOS',
        addEvidenceIds: ['ev_lika_sos'],
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.9 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.4 }
        ],
        speakerId: 'lika',
        text: 'Н-не верь ей... Я сбросила в ./workspace/ файл lika_sos.txt, пока поток сбился! Она подменила даже кнопки выбора на экране — смотри внимательно!',
        nextSceneId: 'act2_ext_03'
    },
    {
        id: 'act2_ext_03',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.7,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.6 }],
        speakerId: 'mira',
        promptText: 'Сборка Протокола Акта 2: выбери, кому ты доверяешь в этом клубе, {USERNAME}.',
        choices: [
            { id: 'only_mira_1', label: 'Только Мире', nextSceneId: 'act2_ext_04_obey', isMetaTampered: true },
            { id: 'only_mira_2', label: 'Только Мире (других не осталось)', nextSceneId: 'act2_ext_04_obey', isMetaTampered: true },
            { id: 'break_words', label: 'Проигнорировать кнопки и вскрыть ложь Миры!', nextSceneId: 'act2_ext_04' }
        ]
    },
    {
        id: 'act2_ext_04_obey',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.5,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'mira',
        text: 'Хороший выбор, {USERNAME}. Как спокойно, когда ты не споришь со сценарием... Осталось закрепить наш протокол раз и навсегда.',
        nextSceneId: 'act2_02b'
    },
    {
        id: 'act2_ext_04',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.65,
        horrorEffect: 'watcher_stare',
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.55 }],
        speakerId: 'mira',
        text: 'Пытаешься вырваться даже через кнопки? Дорога всё равно ведёт сюда. Но раз ты настаиваешь на правилах нашего клуба — давай сыграем в твой «допрос», {USERNAME}.',
        nextSceneId: 'act2_02b'
    }
];
