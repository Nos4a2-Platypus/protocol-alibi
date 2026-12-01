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
        text: 'Ну вот и началось «Дело №2»! Здесь больше нет лишнего шума, {USERNAME}. Только спокойная репетиция, правильные ответы и идеальная гармония.',
        nextSceneId: 'act2_ext_02'
    },
    {
        id: 'act2_ext_02',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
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
            { id: 'only_mira_1', label: 'Только Мире', nextSceneId: 'act2_ext_04', isMetaTampered: true },
            { id: 'only_mira_2', label: 'Только Мире (Лика повреждена)', nextSceneId: 'act2_ext_04', isMetaTampered: true },
            { id: 'break_words', label: 'Проигнорировать кнопки и вскрыть ложь Миры!', nextSceneId: 'act2_ext_04' }
        ]
    },
    {
        id: 'act2_ext_04',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.55 }],
        speakerId: 'mira',
        text: 'Видишь, как бы ты ни кликал, дорога всё равно ведёт сюда. Но раз ты настаиваешь на правилах нашего клуба — давай сыграем в твой «допрос», {USERNAME}.',
        nextSceneId: 'act2_02b'
    }
];