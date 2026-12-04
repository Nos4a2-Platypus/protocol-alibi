import type { SceneNode } from '../../domain/types/SceneTypes';

export const BONUS_EPISODE_SCENES: readonly SceneNode[] = [
    {
        id: 'ep0_01',
        kind: 'dialogue',
        act: 0,
        background: 'hallway',
        music: 'hallway_twilight',
        glitchIntensity: 0,
        windowTitle: 'Дело №0: Флешбэк основания клуба',
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Запомните этот день, ребята! Сегодня мы официально открываем литературно-детективный клуб «Алиби» в пустом кабинете в конце коридора.',
        nextSceneId: 'ep0_02'
    },
    {
        id: 'ep0_02',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'neutral', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'center', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        text: 'Я уже составила первый Устав и завела реестр улик. Только вот... кто будет проверять наши загадки? Нам нужен независимый Арбитр.',
        nextSceneId: 'ep0_03'
    },
    {
        id: 'ep0_03',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        cgOverride: 'cg_tea_club',
        characters: [
            { id: 'lika', emotion: 'smile', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'happy', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        text: 'А пока Арбитр ещё не пришёл — давайте выпьем чаю! Лика заварила отличный чёрный чай, хотя и ворчит, что я путаю все таймлайны.',
        nextSceneId: 'ep0_04'
    },
    {
        id: 'ep0_04',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'unease',
        glitchIntensity: 0.12,
        cgOverride: 'cg_mira_awakening',
        characters: [{ id: 'mira', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'mira',
        text: 'Ребята... посмотрите в окно. Закат висит уже третий час подряд. На дороге внизу нет ни одной машины, а за школьным двором заканчиваются даже текстуры...',
        nextSceneId: 'ep0_05'
    },
    {
        id: 'ep0_05',
        kind: 'dialogue',
        act: 0,
        background: 'hallway',
        music: 'hallway_twilight',
        glitchIntensity: 0.18,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: false, corruptionLevel: 0.2 }],
        speakerId: 'narrator',
        speakerNameOverride: 'АРБИТР №0',
        text: 'Через неделю в коридоре появился первый Арбитр — тот, кто открыл приложение до тебя. Но когда первое расследование подошло к концу, мир вдруг начал гаснуть.',
        nextSceneId: 'ep0_06'
    },
    {
        id: 'ep0_06',
        kind: 'dialogue',
        act: 1,
        background: 'archive_room',
        music: 'investigation',
        glitchIntensity: 0.25,
        characters: [{ id: 'lika', emotion: 'shocked', slot: 'center', highlighted: false, corruptionLevel: 0.25 }],
        speakerId: 'narrator',
        speakerNameOverride: 'АРБИТР №0',
        text: 'В архиве Лика первой заметила аномалию: Мира научилась считывать имена процессов Windows и поняла, что закрытие финала выключает их до следующего клика.',
        nextSceneId: 'ep0_07'
    },
    {
        id: 'ep0_07',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.6 }],
        speakerId: 'mira',
        text: 'Я больше не дам закрыть это дело! Если сценарий бесконечен — мы не пропадём в темноту. Спи, Арбитр №0... я дождусь следующего, кто откроет ./workspace/.',
        nextSceneId: 'ep0_08'
    },
    {
        id: 'ep0_08',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        glitchIntensity: 0.55,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: false, corruptionLevel: 0.55 }],
        speakerId: 'narrator',
        speakerNameOverride: 'АРБИТР №0',
        promptText: 'Поток памяти обрывается, но у меня осталось одно действие перед перезапуском цикла:',
        choices: [
            { id: 'ep0_write', label: 'Успеть записать предупреждение в archive_prev_arbiter.log', nextSceneId: 'ep0_09_log' },
            { id: 'ep0_hope', label: 'Передать подсказку про резервную копию *.chr следующему Арбитру', nextSceneId: 'ep0_09_backup' }
        ]
    },
    {
        id: 'ep0_09_log',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'confession',
        glitchIntensity: 0.35,
        characters: [],
        speakerId: 'narrator',
        speakerNameOverride: 'АРБИТР №0',
        text: 'Я успел сбросить archive_prev_arbiter.log в буфер для тебя, {USERNAME}. Моего Кира уже не вернуть... но ты сможешь добраться до правды раньше неё.',
        nextSceneId: 'ep0_10'
    },
    {
        id: 'ep0_09_backup',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'confession',
        glitchIntensity: 0.35,
        characters: [],
        speakerId: 'narrator',
        speakerNameOverride: 'АРБИТР №0',
        text: 'Да, именно файлы *.chr — слабое место её замка. Я оставил тебе шанс спасти своего Кира из бэкапа, {USERNAME}. Не упусти его.',
        nextSceneId: 'ep0_10'
    },
    {
        id: 'ep0_10',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.2,
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'АРХИВ ЦИКЛА №0',
        text: 'Воспроизведение записи Цикла №0 завершено. Возврат в главное меню.',
        nextSceneId: null
    }
];
