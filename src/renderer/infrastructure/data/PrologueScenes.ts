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
        metaOverrides: [
            {
                minCycle: 2,
                text: 'С возвращением в наш клуб «Алиби»! Подожди... почему мне на секунду показалось, что ты уже сидел за этим столом, {USERNAME}?'
            }
        ],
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
        text: 'Нас трое: Мира придумывает сюжеты, Лика выверяет таймлайны, а я обычно отыгрываю главного подозреваемого. Вот наш Устав — осмотри комнату кликами по объектам!',
        metaOverrides: [
            {
                requiredEnding: 'Концовка В (Секретная): Сохранённый свидетель',
                text: 'Нас трое: Мира, Лика и я. И... странно тепло на душе, будто ты однажды уже спас меня от исчезновения, {USERNAME}. Осмотри комнату!'
            }
        ],
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'pro_02b',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Отлично, комната осмотрена! Кир, не подсказывай Арбитру заранее — Лика уже подготовила для него разминочную загадку.',
        nextSceneId: 'pro_03'
    },
    {
        id: 'pro_lika_deleted_shock',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'unease',
        sfx: 'glitch',
        glitchIntensity: 0.45,
        characters: [
            { id: 'mira', emotion: 'shocked', slot: 'left', highlighted: true, corruptionLevel: 0.25 },
            { id: 'kir', emotion: 'shocked', slot: 'right', highlighted: false, corruptionLevel: 0.2 }
        ],
        speakerId: 'mira',
        text: 'Постой... куда только что пропала Лика?! Файл lika.chr исчез прямо из ./workspace/... Без аналитика разминка отменяется, {USERNAME} — переходим сразу к сборке Протокола первого дела.',
        nextSceneId: 'poem_act1_1'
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
        introText: 'Листай мои показания, жми «Надавить» для уточнений или предъяви улику к ложной фразе!',
        statements: [
            {
                id: 'pro_s1',
                text: 'Я пришла в кабинет ровно в 16:00 и сразу села перечитывать сценарий.',
                hint: 'Пока ничего подозрительного — пролистай дальше.',
                pressDialogue: 'Лика: «У меня всё расписано по минутам! В 16:00 я ещё даже чайник не включала, честное слово.»',
                acceptedEvidenceIds: []
            },
            {
                id: 'pro_s2',
                text: 'Ключ от шкафа с чаем лежал у меня, поэтому никто не открывал шкаф до 16:30!',
                hint: 'Если шкаф не открывали до 16:30, сверь это со временем из заметки о её столе.',
                pressDialogue: 'Лика (смущённо): «Ну ладно, я забыла свою кружку на столе... но ведь заварка всё равно хранилась в запертом шкафу!»',
                acceptedEvidenceIds: ['ev_tea_cup'],
                contradictionSuccessNextId: 'pro_05'
            },
            {
                id: 'pro_s3',
                text: 'И только в 16:35 я впервые достала заварку на всех.',
                hint: 'Противоречие кроется на шаг раньше — проверь таймлайн заварки.',
                pressDialogue: 'Лика: «Если я ошиблась во второй фразе, то и эта рухнет следом.»',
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
        text: 'Мимо, Арбитр! Обрати внимание на время на моей кружке и когда я якобы открыла шкаф с заваркой. Попробуй ещё раз!',
        nextSceneId: 'pro_04'
    },
    {
        id: 'pro_05',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'pursuit',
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
        background: 'archive_room',
        music: 'hallway_twilight',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        setFlags: ['favored_lika'],
        text: 'Правильный выбор! Заглянем в архив — порядок в старых папках и замках спасёт, даже если кто-то начнёт подменять факты.',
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
        text: 'Постойте... почему в свежесозданном уставе в папке ./workspace/ уже записано имя пользователя «{USERNAME}»? Мира, это ты добавила? Ладно... давай сначала соберём Протокол дня.',
        nextSceneId: 'poem_act1_1'
    },
    {
        id: 'hallway_01',
        kind: 'dialogue',
        act: 0,
        background: 'hallway',
        music: 'hallway_twilight',
        glitchIntensity: 0.03,
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Слушай, {USERNAME}... Пока Мира готовит декорации в кабинете, хотел спросить наедине в коридоре. Ты не замечал, как странно она смотрит на тебя, когда ты молчишь?',
        nextSceneId: 'hallway_02'
    },
    {
        id: 'hallway_02',
        kind: 'dialogue',
        act: 0,
        background: 'hallway',
        music: 'unease',
        glitchIntensity: 0.08,
        characters: [{ id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Ладно, солнце уже садится, а я просто накручиваю себя перед ролью. Пойдём обратно в кабинет — Мира там приглушила свет, закрыла ставни и включила синюю лампу для «Дела №1»!',
        nextSceneId: 'act1_01'
    }
];
