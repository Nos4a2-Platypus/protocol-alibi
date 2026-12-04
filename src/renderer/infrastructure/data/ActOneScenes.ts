import type { SceneNode } from '../../domain/types/SceneTypes';

export const ACT_ONE_SCENES: readonly SceneNode[] = [
    {
        id: 'act1_01',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        characters: [
            { id: 'mira', emotion: 'neutral', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Акт 1: «Дело №1 — Комната без выхода». Осмотри кабинет и изучи все вещественные доказательства перед допросом Кира!',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'act1_02',
        kind: 'cross_exam',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.04,
        characters: [{ id: 'kir', emotion: 'neutral', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        title: 'Дело №1: Показания Кира',
        introText: 'Моё алиби железное, Арбитр! Попробуй найти в нём хоть одну нестыковку и предъявить улику.',
        statements: [
            {
                id: 'a1_s1',
                text: 'Я ушёл из кабинета ещё в 20:50 и больше туда не возвращался.',
                hint: 'Правда ли он не возвращался? Попробуй уточнить или проверь детали дальше.',
                pressDialogue: 'Кир (проговаривается): «Ладно, в 21:00 я забегал за тетрадкой! Добавь это к протоколу, но мел всё равно принесли ещё утром!»',
                pressSetsFlag: 'kir_pressed_time',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1_s2',
                text: 'Жёлтый мел на стекле часов попал туда ещё утром, так что к событиям в 21:10 это не относится!',
                hint: 'Жёлтый мел на часах и слова об утре... Что в кабинете может проверить время появления реквизита?',
                pressDialogue: 'Кир (нервно усмехается): «Ну да, жёлтый мел же всегда тут валялся... Или нет?»',
                acceptedEvidenceIds: ['ev_chalk_receipt'],
                contradictionSuccessNextId: 'act1_03'
            },
            {
                id: 'a1_s3',
                text: 'А окно было заперто изнутри на щеколду — снаружи никто не входил.',
                hint: 'С окном всё сходится с осмотром комнаты.',
                pressDialogue: 'Кир: «Я сам проверял щеколду! Проблема точно не в окне.»',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1_s4',
                text: 'Ладно, я заходил в 21:00 за тетрадкой — но коробку жёлтого мела тогда ещё даже не приносили, и след на часах оставил не я!',
                hint: 'Он назвал точное время — 21:00. Проверь архивные данные по мелу.',
                requiredFlag: 'kir_pressed_time',
                pressDialogue: 'Кир (вспотел): «Ой... то есть я хотел сказать, что мел БЫЛ там ещё с утра!»',
                acceptedEvidenceIds: ['ev_chalk_receipt'],
                contradictionSuccessNextId: 'act1_03'
            }
        ],
        defaultSuccessNextId: 'act1_03',
        wrongEvidenceNextId: 'act1_fail',
        exhaustedStabilityNextId: 'ce_gameover_1a'
    },
    {
        id: 'ce_gameover_1a',
        kind: 'choice',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.4,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.2 }],
        speakerId: 'system',
        speakerNameOverride: 'АРБИТРАЖ ПРОВАЛЕН',
        promptText: 'Три ошибки подряд! Мира закрывает папку с Делом №1 — алиби Кира не удалось опровергнуть.',
        choices: [
            { id: 'retry_a1a', label: 'Перезапустить допрос Дела №1 (Доверие 3/3)', nextSceneId: 'act1_02' },
            { id: 'reinvestigate_a1a', label: 'Вернуться к осмотру кабинета Дела №1', nextSceneId: 'inv_act1_hub' },
            { id: 'abort_a1a', label: 'Прервать заседание и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act1_fail',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.08,
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Хм, эта улика не ломает моё алиби. Пересмотри бумаги про время появления жёлтого мела.',
        nextSceneId: 'act1_02'
    },
    {
        id: 'act1_03',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'pursuit',
        glitchIntensity: 0.1,
        addEvidenceIds: ['ev_door_keycard'],
        characters: [{ id: 'kir', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Поймал! Я действительно возвращался в 21:06... Но подожди! На столе лежит ещё одна распечатка — «Лог электронного замка», откуда она здесь?!',
        nextSceneId: 'act1_03_tension'
    },
    {
        id: 'act1_03_tension',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.15,
        characters: [
            { id: 'mira', emotion: 'neutral', slot: 'left', highlighted: true, corruptionLevel: 0.1 },
            { id: 'kir', emotion: 'thinking', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Продолжай показания, Кир. Если кто-то открывал дверь снаружи — Арбитр должен это проверить.',
        nextSceneId: 'act1_03b'
    },
    {
        id: 'act1_03b',
        kind: 'cross_exam',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.2,
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.2 }],
        speakerId: 'kir',
        title: 'Дело №1 (Часть 2): Запертая дверь',
        introText: 'Я правда не понимаю, откуда взялся этот лог... Проверь мои слова — дверь ведь точно не открывали!',
        statements: [
            {
                id: 'a1b_s1',
                text: 'Когда я зашёл в 21:06, окно уже было наглухо закрыто изнутри на задвижку.',
                hint: 'Состояние окна совпадает с осмотром.',
                pressDialogue: 'Кир: «Никто не влезал в окно, клянусь! Но что-то не так именно с дверью...»',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1b_s2',
                text: 'А ровно в 21:08 дверь никто не мог открыть снаружи — электронный замок вообще не срабатывал!',
                hint: 'Дверь не открывалась? Вспомни, что только что появилось на столе.',
                pressDialogue: 'Кир (шёпотом): «Предъяви мне эту свежую распечатку со стола... Посмотри, ЧЬЁ имя там!»',
                acceptedEvidenceIds: ['ev_door_keycard'],
                contradictionSuccessNextId: 'act1_04'
            }
        ],
        defaultSuccessNextId: 'act1_04',
        wrongEvidenceNextId: 'act1_fail_b',
        exhaustedStabilityNextId: 'ce_gameover_1b'
    },
    {
        id: 'act1_fail_b',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.25,
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.2 }],
        speakerId: 'kir',
        text: 'Нет... проверь моё утверждение про электронный замок в 21:08!',
        nextSceneId: 'act1_03b'
    },
    {
        id: 'ce_gameover_1b',
        kind: 'choice',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.5,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.4 }],
        speakerId: 'system',
        speakerNameOverride: 'АРБИТРАЖ ПРОВАЛЕН',
        promptText: 'Доверие исчерпано! Пока ты ошибался, реальный текст лога начал исчезать с экрана...',
        choices: [
            { id: 'retry_a1b', label: 'Повторить вторую часть допроса (Доверие 3/3)', nextSceneId: 'act1_03b' },
            { id: 'abort_a1b', label: 'Выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act1_04',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        sfx: 'glitch',
        glitchIntensity: 0.38,
        horrorEffect: 'eyes_flash',
        characters: [
            { id: 'kir', emotion: 'glitched', slot: 'center', highlighted: true, corruptionLevel: 0.45 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.25 }
        ],
        speakerId: 'kir',
        text: 'Стоп... почему в логе электронного замка в 21:08 записан не мой ключ, а «{USERNAME}» за экраном?! Мира, что такое ./workspace/?..',
        nextSceneId: 'act1_05'
    },
    {
        id: 'act1_05',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.65,
        metaDirective: 'WRITE_KIR_NOTE',
        addEvidenceIds: ['ev_kir_note'],
        characters: [
            { id: 'kir', emotion: 'broken', slot: 'left', highlighted: true, corruptionLevel: 0.75 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.3 }
        ],
        speakerId: 'kir',
        text: '{USERNAME}, слышишь меня?! Я сбросил тебе файл kir_last_note.txt в ./workspace/! Мира переписывает память процесса — не позволяй ей закрыть это де—',
        nextSceneId: 'act1_06'
    },
    {
        id: 'act1_06',
        kind: 'dialogue',
        act: 1,
        background: 'corrupted_void',
        music: 'silent',
        sfx: 'glitch',
        glitchIntensity: 0.95,
        terminalCrashMs: 2400,
        cgOverride: 'cg_kir_erase',
        metaDirective: 'DELETE_KIR_FILE',
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'system',
        speakerNameOverride: 'СИСТЕМА',
        text: '[КРИТИЧЕСКИЙ СБОЙ]: Указатель на объект kir.chr утрачен. Восстановление согласованности сценария... Переход к Акту 2.',
        nextSceneId: 'act2_01'
    }
];
