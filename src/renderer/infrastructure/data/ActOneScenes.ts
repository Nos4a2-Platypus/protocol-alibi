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
            { id: 'mira', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        addEvidenceIds: ['ev_watch_broken', 'ev_chalk_receipt', 'ev_window_latch'],
        text: 'Акт 1: «Дело №1 — Комната без выхода». На столе улики: остановленные часы со следом мела, журнал инвентаря и оконная защёлка. Кир, давай показания!',
        nextSceneId: 'act1_02'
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
        introText: 'Найди логическую нестыковку в алиби Кира и предъяви точную улику.',
        statements: [
            {
                id: 'a1_s1',
                text: 'Я ушёл из кабинета ещё в 20:50 и больше туда не возвращался.',
                hint: 'Само по себе время ухода ещё не доказывает обман — проверь детали со следами.',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1_s2',
                text: 'Жёлтый мел на стекле часов попал туда ещё утром, так что к событиям в 21:10 это не относится!',
                hint: 'Сверь это заявление с Журналом инвентаря: когда мел впервые появился в кабинете?',
                acceptedEvidenceIds: ['ev_chalk_receipt'],
                contradictionSuccessNextId: 'act1_03'
            },
            {
                id: 'a1_s3',
                text: 'А окно было заперто изнутри на щеколду — снаружи никто не входил.',
                hint: 'Защёлка действительно закрыта изнутри, противоречие не здесь.',
                acceptedEvidenceIds: []
            }
        ],
        defaultSuccessNextId: 'act1_03',
        wrongEvidenceNextId: 'act1_fail'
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
        text: 'Хм, эта улика не ломает моё алиби. Перечитай описание часов со следом жёлтого мела и сверь с Журналом инвентаря!',
        nextSceneId: 'act1_02'
    },
    {
        id: 'act1_03',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.1,
        characters: [{ id: 'kir', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Поймал! Если мел принесли только в 21:05, а часы разбились в 21:10 — значит кто-то был в кабинете в эти пять минут!',
        nextSceneId: 'act1_04'
    },
    {
        id: 'act1_04',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        sfx: 'glitch',
        glitchIntensity: 0.3,
        characters: [
            { id: 'kir', emotion: 'glitched', slot: 'center', highlighted: true, corruptionLevel: 0.4 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.2 }
        ],
        speakerId: 'kir',
        text: 'Стоп... почему в следующей строке сценария написано не имя персонажа, а «{USERNAME}» за экраном? Что за директория ./workspace/?..',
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
        metaDirective: 'DELETE_KIR_FILE',
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'system',
        speakerNameOverride: 'СИСТЕМА',
        text: '[КРИТИЧЕСКИЙ СБОЙ]: Указатель на объект kir.chr утрачен. Восстановление согласованности сценария... Переход к Акту 2.',
        nextSceneId: 'act2_01'
    }
];