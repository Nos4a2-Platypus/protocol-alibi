import type { SceneNode } from '../../domain/types/SceneTypes';

export const PROLOGUE_SCENES: readonly SceneNode[] = [
    {
        id: 'pro_01',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        windowTitle: 'Клуб детективных историй «Алиби»',
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Добро пожаловать в наш литературно-детективный клуб «Алиби»! За окном тёплый закат, на доске — новое дело, а ты — наш долгожданный Арбитр.',
        nextSceneId: 'pro_02'
    },
    {
        id: 'pro_02',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'center', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        addEvidenceIds: ['ev_club_charter'],
        text: 'Нас трое: Мира придумывает сюжеты, Лика выверяет таймлайны, а я обычно отыгрываю главного подозреваемого. Вот наш Устав — можешь осмотреть комнату!',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'pro_03',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'thinking', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        addEvidenceIds: ['ev_tea_cup'],
        text: 'Прежде чем начнём настоящее дело, проверим твою наблюдательность! Сейчас мы проведём тренировочный допрос о пропавшем ключе от шкафа.',
        nextSceneId: 'pro_04'
    },
    {
        id: 'pro_04',
        kind: 'cross_exam',
        act: 0,
        background: 'club_warm',
        music: 'investigation',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        title: 'Разминка: Пропавший ключ от шкафа',
        introText: 'Листай мои показания, открой панель «Улики» и предъяви доказательство к ложной фразе!',
        statements: [
            {
                id: 'pro_s1',
                text: 'Я пришла в кабинет ровно в 16:00 и сразу села перечитывать сценарий.',
                hint: 'Время прихода здесь ничему не противоречит.',
                acceptedEvidenceIds: []
            },
            {
                id: 'pro_s2',
                text: 'Ключ от шкафа с чаем лежал у меня, поэтому никто не открывал шкаф до 16:30!',
                hint: 'Посмотри на стол Лики — что уже успело произойти с её чаем к 16:15?',
                acceptedEvidenceIds: ['ev_tea_cup'],
                contradictionSuccessNextId: 'pro_05'
            },
            {
                id: 'pro_s3',
                text: 'И только в 16:35 я впервые достала заварку на всех.',
                hint: 'Это следствие предыдущей фразы — ищи ошибку чуть раньше.',
                acceptedEvidenceIds: []
            }
        ],
        defaultSuccessNextId: 'pro_05',
        wrongEvidenceNextId: 'pro_fail',
        exhaustedStabilityNextId: 'ce_gameover_0'
    },
    {
        id: 'ce_gameover_0',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'unease',
        glitchIntensity: 0.25,
        characters: [{ id: 'lika', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'system',
        speakerNameOverride: 'АРБИТРАЖ ПРОВАЛЕН',
        promptText: 'Все 3 попытки доверия исчерпаны! Лика расстроена — похоже, логическая цепочка распалась.',
        choices: [
            { id: 'retry_pro', label: 'Пересмотреть улики и повторить допрос (Доверие 3/3)', nextSceneId: 'pro_04' },
            { id: 'abort_pro', label: 'Завершить сессию и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'pro_fail',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'investigation',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Мимо, Арбитр! Обрати внимание на то, во сколько остыла кружка и когда я якобы открыла шкаф с заваркой. Попробуй ещё раз!',
        nextSceneId: 'pro_04'
    },
    {
        id: 'pro_05',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Возражение принято! Кружка остыла уже в 16:15, значит шкаф открывали раньше. Отличный старт, Арбитр!',
        nextSceneId: 'pro_06'
    },
    {
        id: 'pro_06',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'neutral', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        promptText: 'Осталось подготовить реквизит к первому серьёзному делу. Кому поможешь перед репетицией?',
        choices: [
            { id: 'help_mira', label: 'Помочь Мире со сценарием', nextSceneId: 'pro_07_mira' },
            { id: 'help_lika', label: 'Проверить архив с Ликой', nextSceneId: 'pro_07_lika' }
        ]
    },
    {
        id: 'pro_07_mira',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        setFlags: ['favored_mira'],
        text: 'Спасибо! Мне так важно, чтобы именно ты запомнил идеальную версию нашей истории.',
        nextSceneId: 'pro_08'
    },
    {
        id: 'pro_07_lika',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        setFlags: ['favored_lika'],
        text: 'Правильный выбор! Порядок в уликах спасёт, даже если кто-то начнёт подменять факты.',
        nextSceneId: 'pro_08'
    },
   {
        id: 'pro_08',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        sfx: 'file_write',
        glitchIntensity: 0.06,
        metaDirective: 'INIT_WORKSPACE',
        characters: [
            { id: 'lika', emotion: 'shocked', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        text: 'Постойте... почему в свежесозданном уставе в папке ./workspace/ уже записано имя пользователя «{USERNAME}»? Мира, это ты добавила? Ладно... давай сначала соберём Протокол дня перед Актом 1.',
        nextSceneId: 'poem_act1_1'
    }
];