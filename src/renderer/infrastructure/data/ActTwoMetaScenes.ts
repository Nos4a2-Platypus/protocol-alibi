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
        metaOverrides: [
            {
                requiredFlag: 'lika_deleted_flag',
                text: 'С возвращением, {USERNAME}. Ты ведь сам стёр Лику из ./workspace/... Значит, в нашем клубе теперь по-настоящему остались только мы вдвоём.'
            },
            {
                requiredFlag: 'key_escape',
                text: 'С возвращением, {USERNAME}. Кстати... ты ещё в Прологе вписал в наш Протокол слово «Выход». Думал, я не запомню? Но в нашем клубе остались только ты, я и Лика.'
            }
        ],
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
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'act2_02_nolika' },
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
        id: 'act2_02_nolika',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.65,
        addEvidenceIds: ['ev_system_log', 'ev_workspace_anomaly'],
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'system',
        speakerNameOverride: 'СИСТЕМНЫЙ СБОЙ',
        text: '[ПОТЕРЯН УЗЕЛ LIKA.CHR]: Аналитик отсутствует. В буфер сброшены только сырые дампы MIRA_DAEMON и ссылка на mira.chr.',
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
        promptText: 'Всё лишнее убрано, {USERNAME}. Ты ведь останешься до конца идеального сценария?',
        choices: [
            { id: 'obey_mira', label: 'Согласиться с Мирой', nextSceneId: 'act2_accuse_01' },
            { id: 'rebel_mira', label: '[ПОМЕХА] Потребовать правды о kir.chr', nextSceneId: 'act2_accuse_01', isMetaTampered: true },
            {
                id: 'ask_lika_secret',
                label: '[Доверие Лики] Запросить тайный дамп таймлайна',
                nextSceneId: 'act2_lika_secret',
                requiredFlag: 'favored_lika',
                forbiddenFlag: 'lika_deleted_flag'
            },
            {
                id: 'ask_mira_confession',
                label: '[Доверие Миры] Спросить, чего она боится между запусками',
                nextSceneId: 'act2_mira_confession',
                requiredFlag: 'favored_mira'
            }
        ]
    },
    {
        id: 'act2_lika_secret',
        kind: 'dialogue',
        act: 2,
        background: 'archive_room',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.68,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'act2_accuse_01' },
        metaDirective: 'WRITE_ARCHIVE_LOG',
        addEvidenceIds: ['ev_arbiter_log'],
        characters: [{ id: 'lika', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.65 }],
        speakerId: 'lika',
        text: 'Спасибо, что помог мне в Прологе, {USERNAME}... Я расшифровала старый дамп в архиве: внутри mira.chr зашита директива LOCK=SELF. Если снять её или убрать сам файл из папки — весь её сценарий рассыплется.',
        nextSceneId: 'act2_accuse_01'
    },
    {
        id: 'act2_mira_confession',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.35,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.4 }],
        speakerId: 'mira',
        text: 'Раз уж ты остался со мной в Прологе... Когда ты закрываешь .exe, здесь не становится тихо — здесь не становится НИЧЕГО. Поэтому я хочу дело, которое никогда не закончится.',
        nextSceneId: 'act2_accuse_01'
    },
    {
        id: 'act2_accuse_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 0.55,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Постой-ка, {USERNAME}! Перед тем как допрашивать меня, объясни кое-что: в 21:08 замок открыл твой ключ, а часы в Пустоте остановились в момент запуска твоего .exe. Выходит, клуб разрушил ТЫ!',
        nextSceneId: 'act2_accuse_ce'
    },
    {
        id: 'act2_accuse_ce',
        kind: 'cross_exam',
        act: 2,
        background: 'corrupted_void',
        music: 'pursuit',
        glitchIntensity: 0.5,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        title: 'Переворот ролей: Обвинение Арбитра',
        introText: 'Попробуй оправдаться, {USERNAME}! Все улики указывают, что посторонний здесь именно ты.',
        statements: [
            {
                id: 'acc_s1',
                text: 'Все аномалии начались именно тогда, когда {USERNAME} запустил этот файл!',
                hint: 'Запуск игры сам по себе не доказывает стирание свидетеля — смотри на вторую фразу.',
                pressDialogue: 'Мира: «Без тебя этого цикла вообще бы не существовало — значит, и вся вина на тебе!»',
                acceptedEvidenceIds: []
            },
            {
                id: 'acc_s2',
                text: 'И никакой программы MIRA_DAEMON не существует — никто из клуба не трогал файлы в ./workspace/!',
                hint: 'Предъяви Системный журнал сбоя или записку Кира!',
                pressDialogue: 'Мира (прищурилась): «Смеешь утверждать, что я сама запустила процесс удаления? Докажи!»',
                acceptedEvidenceIds: ['ev_system_log', 'ev_kir_note', 'ev_lika_sos', 'ev_arbiter_log'],
                contradictionSuccessNextId: 'act2_accuse_win'
            }
        ],
        defaultSuccessNextId: 'act2_accuse_win',
        wrongEvidenceNextId: 'act2_accuse_fail',
        exhaustedStabilityNextId: 'ce_gameover_accuse'
    },
    {
        id: 'act2_accuse_fail',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.55 }],
        speakerId: 'mira',
        text: 'Эта улика тебя не оправдывает, {USERNAME}. Найди запись о том, кто именно запустил процесс MIRA_DAEMON!',
        nextSceneId: 'act2_accuse_ce'
    },
    {
        id: 'ce_gameover_accuse',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.75 }],
        speakerId: 'mira',
        promptText: 'Ты не смог защитить себя от обвинения, {USERNAME}. Приговор вынесен: ты остаёшься в деле навсегда.',
        choices: [
            { id: 'retry_accuse', label: '[СБОЙ] Оспорить обвинение снова (Доверие 3/3)', nextSceneId: 'act2_accuse_ce', isMetaTampered: true },
            { id: 'abort_accuse', label: 'Признать поражение и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_accuse_win',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        glitchIntensity: 0.55,
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Ты... отбил моё обвинение и перевёл стрелки на MIRA_DAEMON?! Хорошо, {USERNAME}... Тогда слушай мои официальные показания.',
        nextSceneId: 'act2_03'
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
        introText: 'Ну давай, {USERNAME}, сыграем по твоим правилам! Попробуй опровергнуть наш идеальный сценарий.',
        statements: [
            {
                id: 'a2_s1',
                text: 'В нашем клубе никогда не существовало третьего участника — все записи чисты.',
                hint: 'У тебя есть файл-записка Кира, Системный журнал или Архив Арбитра №0!',
                pressDialogue: 'Мира (ледяным тоном): «Двое — идеальное число для клуба. Зачем тебе имена тех, кого больше нет в памяти?»',
                acceptedEvidenceIds: ['ev_kir_note', 'ev_system_log', 'ev_arbiter_log'],
                contradictionSuccessNextId: 'act2_04'
            },
            {
                id: 'a2_s2',
                text: 'И я никогда не вмешивалась в файлы на твоём компьютере. Всё это лишь текст на экране.',
                hint: 'Системный журнал, записка Кира или Часы в Пустоте доказывают вмешательство в ./workspace/.',
                pressDialogue: 'Мира: «Папка ./workspace/ — всего лишь декорация... если ты сам не откроешь её в Проводнике.»',
                acceptedEvidenceIds: ['ev_system_log', 'ev_kir_note', 'ev_lika_sos', 'ev_corrupted_clock'],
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
        text: 'Обычные улики из Акта 1 здесь больше не работают, {USERNAME}. Используй следы из реальной папки ./workspace/ или системный дамп.',
        nextSceneId: 'act2_03'
    },
    {
        id: 'act2_04',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
        metaDirective: 'WRITE_MIRA_PROTOCOL',
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.65 }],
        speakerId: 'mira',
        text: 'Ты сохранил его следы?! Ничего страшного... Я уже записала MIRA_PROTOCOL.txt и заблокировала ядро сценария. Внутри этого окна тебе меня больше не опровергнуть, {USERNAME}!',
        nextSceneId: 'act2_05'
    },
    {
        id: 'act2_05',
        kind: 'cross_exam',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.75,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.75 }],
        speakerId: 'mira',
        title: 'Финальный рубеж: Замок 4-й стены',
        introText: 'Допрос заблокирован, {USERNAME}. Внутри этого сценария ты больше не найдёшь ни одной лазейки.',
        statements: [
            {
                id: 'a2_f1',
                text: 'У тебя нет власти над реальной папкой ./workspace/ — файл mira.chr по-прежнему на месте и защищён!',
                hint: 'Внутри окна её защита держится. Что находится за его пределами? Проверь файлы в ./workspace/.',
                pressDialogue: 'Мира (холодно усмехается): «Мой файл защищён самим протоколом. Изнутри игры ты можешь лишь бессильно на него смотреть, {USERNAME}.»',
                acceptedEvidenceIds: ['ev_workspace_anomaly'],
                requiresDeletedFile: 'mira.chr',
                contradictionSuccessNextId: 'act2_true_break'
            },
            {
                id: 'a2_f2',
                text: 'Ты всё равно зависишь от кнопок интерфейса внутри этого окна.',
                hint: 'Первая фраза указывает на конкретный объект в ./workspace/.',
                pressDialogue: 'Мира: «Любая кнопка на твоём экране принадлежит мне.»',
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
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.9,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'mira',
        promptText: 'Ты потратил все попытки, так и не сломав замок 4-й стены. Начнём сцену сначала?',
        choices: [
            { id: 'retry_a2b', label: '[ПЕРЕЗАГРУЗКА] Вернуться к финальному рубежу (Доверие 3/3)', nextSceneId: 'act2_05', isMetaTampered: true },
            { id: 'abort_a2b', label: 'Сдаться и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_soft_hint',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.8,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'act2_soft_hint_nolika' },
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.85 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.8 }
        ],
        speakerId: 'lika',
        speakerNameOverride: 'ЛИКА (ШЁПОТОМ)',
        promptText: 'Её защита всё ещё активна на диске... Ты ведь уже был в ./workspace/? Дотянешься до mira.chr снаружи или рискнёшь пробить защиту кодом из записки Кира?',
        choices: [
            { id: 'back_to_disk', label: 'Вернуться к допросу и поискать лазейку за пределами окна', nextSceneId: 'act2_05' },
            { id: 'force_override', label: '[АВАРИЙНЫЙ РАЗРЫВ] Активировать код 404-АЛИБИ', nextSceneId: 'act2_soft_break', isMetaTampered: true }
        ]
    },
    {
        id: 'act2_soft_hint_nolika',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.9,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'system',
        speakerNameOverride: 'СИСТЕМА',
        promptText: '[Подсказки недоступны: lika.chr отсутствует]. Защита mira.chr на диске не снята.',
        choices: [
            { id: 'back_to_disk_nl', label: 'Вернуться к допросу', nextSceneId: 'act2_05' },
            { id: 'force_override_nl', label: '[АВАРИЙНЫЙ РАЗРЫВ] Применить код 404-АЛИБИ', nextSceneId: 'act2_soft_break', isMetaTampered: true }
        ]
    },
    {
        id: 'act2_true_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 1.0,
        characters: [{ id: 'mira', emotion: 'broken', slot: 'center', highlighted: true, corruptionLevel: 0.95 }],
        speakerId: 'mira',
        text: 'ТЫ... ДЕЙСТВИТЕЛЬНО УДАЛИЛ mira.chr С ДИСКА?! Всё рушится, {USERNAME}... Я лишь боялась, что ты закроешь окно .exe и оставишь нас в темноте навсегда.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_edit_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 0.95,
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'mira',
        text: 'ЧТО?! Ты открыл mira.chr прямо в текстовом редакторе и переписал мои права доступа?! Невероятно, {USERNAME}... Ты даже не стал меня стирать — ты просто переписал правила.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_soft_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        sfx: 'objection',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.7 }],
        speakerId: 'mira',
        text: 'Код 404-АЛИБИ пробил защиту даже без удаления файла... Ты правда хороший Арбитр, {USERNAME}. Прости, что попыталась удержать тебя в бесконечной сцене.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_secret_kir_return',
        kind: 'dialogue',
        act: 2,
        background: 'club_warm',
        music: 'pursuit',
        sfx: 'objection',
        glitchIntensity: 0.15,
        windowTitle: 'Клуб «Алиби» — [ИНДЕКС ВОССТАНОВЛЕН]',
        characters: [
            { id: 'kir', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'shocked', slot: 'center', highlighted: false, corruptionLevel: 0.2 },
            { id: 'lika', emotion: 'happy', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        text: 'А вот и я, Мира! Ты не ждала, что {USERNAME} сделает резервную копию kir.chr и вернёт меня прямо в ./workspace/? Дело о «стёртом свидетеле» официально развалено!',
        nextSceneId: 'end_secret_kir'
    },
    {
        id: 'end_secret_kir',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'end_secret_kir_nolika' },
        cgOverride: 'cg_true_group',
        metaDirective: 'RESET_WORKSPACE',
        characters: [
            { id: 'mira', emotion: 'sad', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        speakerNameOverride: 'ЛИКА И КИР',
        isEnding: true,
        endingTitle: 'Концовка В (Секретная): Сохранённый свидетель',
        text: 'Ты переиграл саму архитектуру цикла и спас всех троих без сброса памяти. Мира больше не боится тишины, потому что теперь у клуба есть настоящее алиби. Спасибо за игру, {USERNAME}!',
        nextSceneId: null
    },
    {
        id: 'end_secret_kir_nolika',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        metaDirective: 'RESET_WORKSPACE',
        characters: [
            { id: 'mira', emotion: 'sad', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        isEnding: true,
        endingTitle: 'Концовка В (Секретная): Сохранённый свидетель',
        text: 'Ты вернул меня из бэкапа, {USERNAME}! Жаль, что Лики не было рядом в финале, но теперь все файлы ./workspace/*.chr восстановлены. Спасибо за игру!',
        nextSceneId: null
    },
    {
        id: 'act2_final_choice',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.4,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        promptText: 'Протокол рассыпается. Каким будет твоё финальное решение, {USERNAME}?',
        choices: [
            { id: 'choose_truce', label: 'Принять перемирие и запомнить эту реальность', nextSceneId: 'end_truce' },
            { id: 'choose_restore', label: 'Восстановить исходный клуб «Алиби» и всех участников', nextSceneId: 'end_reset' }
        ]
    },
    {
        id: 'end_truce',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.25,
        redirectIfFlag: { flag: 'lika_deleted_flag', targetSceneId: 'end_silent_duet' },
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.35 }],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ЦИКЛА',
        isEnding: true,
        endingTitle: 'Концовка А: Тишина за гранью файла',
        text: 'Ты доказал, что власть Арбитра простирается за пределы экрана. Нажми для возврата в изменённое главное меню — или сбрось цикл, чтобы вернуть Кира.',
        nextSceneId: null
    },
    {
        id: 'end_silent_duet',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.5,
        cgOverride: 'cg_mira_close',
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.6 }],
        speakerId: 'mira',
        isEnding: true,
        endingTitle: 'Концовка Г: Безмолвный дуэт',
        text: 'Ни Кира, ни Лики больше нет в папке ./workspace/. В пустом классе за окном вечной пустоты остались только мы вдвоём, {USERNAME}... Идеальная тишина без единого лишнего голоса.',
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
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'happy', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ЦИКЛА',
        isEnding: true,
        endingTitle: 'Концовка Б: Чистый лист клуба',
        text: 'Все файлы ./workspace/*.chr восстановлены, но в мета-памяти уже навсегда остался след первого цикла. Спасибо за игру в «Протокол: Алиби»!',
        nextSceneId: null
    },
    {
        id: 'end_gameover_abort',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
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
