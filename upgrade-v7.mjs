import fs from 'node:fs';
import path from 'node:path';

const files = {};

files['src/renderer/domain/types/AchievementTypes.ts'] = `export interface AchievementDefinition {
    id: string;
    title: string;
    description: string;
    secret?: boolean;
}

export const ALL_ACHIEVEMENTS: readonly AchievementDefinition[] = [
    {
        id: 'clean_logic',
        title: 'Чистая логика',
        description: 'Пройти историю до финала без единой ошибки на допросах.'
    },
    {
        id: 'attentive_reader',
        title: 'Внимательный читатель',
        description: 'Осмотреть все интерактивные объекты на локациях во всех трёх актах.'
    },
    {
        id: 'press_master',
        title: 'Мастер допроса',
        description: 'Выудить скрытую реплику давлением и отбить обвинение против себя.',
        secret: true
    },
    {
        id: 'midnight_arbiter',
        title: 'Полуночный Арбитр',
        description: 'Оказаться в рассыпающемся клубе после полуночи по системным часам.',
        secret: true
    },
    {
        id: 'disobedient',
        title: 'Непослушный',
        description: 'Попытаться закрыть окно приложения вопреки воле Президента клуба.',
        secret: true
    },
    {
        id: 'self_taught_hacker',
        title: 'Хакер-самоучка',
        description: 'Переписать правила доступа за пределами интерфейса.',
        secret: true
    },
    {
        id: 'keeper',
        title: 'Хранитель',
        description: 'Спасти того, кто должен был исчезнуть в конце первого дела.',
        secret: true
    },
    {
        id: 'silent_duet_ach',
        title: 'Безмолвный дуэт',
        description: 'Дойти до финала вдвоём в абсолютно тихом классе.',
        secret: true
    },
    {
        id: 'memory_zero',
        title: 'Свидетель Цикла №0',
        description: 'Пройти бонусную главу об истоках клуба.',
        secret: true
    }
];
`;

files['src/renderer/domain/types/SceneTypes.ts'] = `import type { CharacterEmotion, CharacterId, CharacterStageState } from './CharacterTypes';

export type BackgroundId =
    | 'club_warm'
    | 'interrogation'
    | 'corrupted_void'
    | 'archive_room'
    | 'mira_space'
    | 'hallway';

export type MusicTrackId =
    | 'silent'
    | 'cozy_club'
    | 'investigation'
    | 'pursuit'
    | 'unease'
    | 'act2_drone'
    | 'music_box'
    | 'distorted_menu';

export type SfxId = 'type' | 'select' | 'press' | 'objection' | 'penalty' | 'glitch' | 'file_write' | 'page';

export type MetaDirectiveType =
    | 'NONE'
    | 'INIT_WORKSPACE'
    | 'WRITE_KIR_NOTE'
    | 'WRITE_LIKA_SOS'
    | 'WRITE_ARCHIVE_LOG'
    | 'DELETE_KIR_FILE'
    | 'WRITE_MIRA_PROTOCOL'
    | 'RESET_WORKSPACE';

export interface MetaTextOverride {
    minCycle?: number;
    requiredEnding?: string;
    requiredFlag?: string;
    text: string;
}

export interface BaseSceneNode {
    id: string;
    act: 0 | 1 | 2;
    background: BackgroundId;
    music: MusicTrackId;
    sfx?: SfxId;
    glitchIntensity: number;
    terminalCrashMs?: number;
    cgOverride?: string;
    redirectIfFlag?: { flag: string; targetSceneId: string };
    characters: readonly CharacterStageState[];
    speakerId: CharacterId;
    speakerNameOverride?: string;
    speakerEmotion?: CharacterEmotion;
    windowTitle?: string;
    addEvidenceIds?: readonly string[];
    setFlags?: readonly string[];
    metaDirective?: MetaDirectiveType;
}

export interface DialogueSceneNode extends BaseSceneNode {
    kind: 'dialogue';
    text: string;
    metaOverrides?: readonly MetaTextOverride[];
    nextSceneId: string | null;
    isEnding?: boolean;
    endingTitle?: string;
}

export interface ChoiceOption {
    id: string;
    label: string;
    nextSceneId: string;
    isMetaTampered?: boolean;
    requiredFlag?: string;
    requiredFlags?: readonly string[];
    forbiddenFlag?: string;
    setFlags?: readonly string[];
}

export interface ChoiceSceneNode extends BaseSceneNode {
    kind: 'choice';
    promptText: string;
    choices: readonly ChoiceOption[];
}

export interface InspectHotspot {
    id: string;
    label: string;
    xPct: number;
    yPct: number;
    widthPct: number;
    heightPct: number;
    nextSceneId: string;
    inspectedFlag?: string;
    corruptedShift?: boolean;
}

export interface InspectSceneNode extends BaseSceneNode {
    kind: 'inspect';
    promptText: string;
    hotspots: readonly InspectHotspot[];
    proceedChoice?: ChoiceOption;
}

export interface CrossExamStatement {
    id: string;
    text: string;
    hint: string;
    requiredFlag?: string;
    pressDialogue?: string;
    pressSetsFlag?: string;
    acceptedEvidenceIds: readonly string[];
    requiresDeletedFile?: string;
    contradictionSuccessNextId?: string;
}

export interface CrossExamSceneNode extends BaseSceneNode {
    kind: 'cross_exam';
    title: string;
    introText: string;
    statements: readonly CrossExamStatement[];
    defaultSuccessNextId: string;
    wrongEvidenceNextId: string;
    exhaustedStabilityNextId?: string;
}

export type SceneNode = DialogueSceneNode | ChoiceSceneNode | InspectSceneNode | CrossExamSceneNode;

export interface ContradictionResult {
    matched: boolean;
    missingDiskDeletion?: string;
    nextSceneId?: string;
    feedbackMessage: string;
}
`;

files['src/renderer/application/usecases/MakeChoiceUseCase.ts'] = `import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { ChoiceOption } from '../../domain/types/SceneTypes';
import type { AdvanceDialogueUseCase, SceneTransitionResult } from './AdvanceDialogueUseCase';

export class MakeChoiceUseCase {
    private readonly scenes: ISceneRepository;
    private readonly advanceUseCase: AdvanceDialogueUseCase;
    private readonly audio: IAudioSynthesizer;

    constructor(
        scenes: ISceneRepository,
        advanceUseCase: AdvanceDialogueUseCase,
        audio: IAudioSynthesizer
    ) {
        this.scenes = scenes;
        this.advanceUseCase = advanceUseCase;
        this.audio = audio;
    }

    public async execute(
        choiceId: string,
        state: IGameState,
        meta: IMetaMemoryState,
        username: string
    ): Promise<SceneTransitionResult> {
        const scene = this.scenes.getSceneById(state.currentSceneId);
        if (!scene) {
            return { gameState: state, metaMemory: meta, notification: null };
        }

        if (scene.kind === 'inspect') {
            const hotspot = scene.hotspots.find((item) => item.id === choiceId);
            if (hotspot) {
                this.audio.playSfx('select');
                return this.advanceUseCase.transitionToScene(hotspot.nextSceneId, state, meta, username);
            }
            if (scene.proceedChoice && scene.proceedChoice.id === choiceId && this.isOptionUnlocked(scene.proceedChoice, state.flags)) {
                this.audio.playSfx('select');
                return this.advanceUseCase.transitionToScene(scene.proceedChoice.nextSceneId, state, meta, username);
            }
            return { gameState: state, metaMemory: meta, notification: null };
        }

        if (scene.kind !== 'choice') {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        const choice = scene.choices.find(
            (item) => item.id === choiceId && this.isOptionUnlocked(item, state.flags)
        );
        if (!choice) {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        this.audio.playSfx('select');
        const nextFlags = choice.setFlags
            ? [...new Set([...state.flags, ...choice.setFlags])]
            : state.flags;
        const flaggedState: IGameState = { ...state, flags: nextFlags };
        return this.advanceUseCase.transitionToScene(choice.nextSceneId, flaggedState, meta, username);
    }

    private isOptionUnlocked(option: ChoiceOption, flags: readonly string[]): boolean {
        const singleOk = !option.requiredFlag || flags.includes(option.requiredFlag);
        const multiOk =
            !option.requiredFlags || option.requiredFlags.every((flag) => flags.includes(flag));
        const notForbidden = !option.forbiddenFlag || !flags.includes(option.forbiddenFlag);
        return singleOk && multiOk && notForbidden;
    }
}
`;

files['src/renderer/application/usecases/SyncWorkspaceEventsUseCase.ts'] = `import type { WorkspaceWatchEvent } from '../../../shared/dto/MetaFileDto';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { AdvanceDialogueUseCase, SceneTransitionResult } from './AdvanceDialogueUseCase';

export class SyncWorkspaceEventsUseCase {
    private readonly advanceUseCase: AdvanceDialogueUseCase;
    private readonly stateRepo: IGameStateRepository;
    private readonly audio: IAudioSynthesizer;

    constructor(
        advanceUseCase: AdvanceDialogueUseCase,
        stateRepo: IGameStateRepository,
        audio: IAudioSynthesizer
    ) {
        this.advanceUseCase = advanceUseCase;
        this.stateRepo = stateRepo;
        this.audio = audio;
    }

    public async execute(
        event: WorkspaceWatchEvent,
        state: IGameState,
        meta: IMetaMemoryState,
        username: string
    ): Promise<SceneTransitionResult> {
        let updatedMeta: IMetaMemoryState = {
            ...meta,
            playerInspectedWorkspace: true
        };

        const isBonus = state.currentSceneId.startsWith('ep0_');
        const isTerminalScreen =
            state.currentSceneId.startsWith('end_') ||
            state.currentSceneId.startsWith('ce_gameover');
        const isPlayableMain = state.mode === 'playing' && !isTerminalScreen && !isBonus;
        const isActTwoActive = isPlayableMain && state.act === 2;

        const kirFile = event.files.find((file) => file.name.toLowerCase() === 'kir.chr');
        if (isActTwoActive && kirFile && updatedMeta.kirDeleted && !updatedMeta.kirSavedByPlayer) {
            updatedMeta = {
                ...updatedMeta,
                kirSavedByPlayer: true,
                kirDeleted: false
            };
            this.audio.playSfx('objection');
            const transition = await this.advanceUseCase.transitionToScene(
                'act2_secret_kir_return',
                state,
                updatedMeta,
                username
            );
            return {
                ...transition,
                objectionBanner: 'КИР ВОССТАНОВЛЕН ИЗ БЭКАПА!',
                notification: 'ОБНАРУЖЕНО ВОССТАНОВЛЕНИЕ kir.chr В ./workspace/!'
            };
        }

        const likaFile = event.files.find((file) => file.name.toLowerCase() === 'lika.chr');
        if (isPlayableMain && !likaFile && !updatedMeta.likaDeleted) {
            updatedMeta = { ...updatedMeta, likaDeleted: true };
            const flaggedState: IGameState = {
                ...state,
                flags: [...new Set([...state.flags, 'lika_deleted_flag'])]
            };
            if (state.act === 0 && !state.currentSceneId.startsWith('poem_') && !state.currentSceneId.startsWith('hallway_')) {
                this.audio.playSfx('glitch');
                const transition = await this.advanceUseCase.transitionToScene(
                    'pro_lika_deleted_shock',
                    flaggedState,
                    updatedMeta,
                    username
                );
                return {
                    ...transition,
                    glitchBurst: true,
                    notification: 'СБОЙ: файл lika.chr удалён!'
                };
            }
            this.stateRepo.saveGameState(flaggedState);
            this.stateRepo.saveMetaMemory(updatedMeta);
            this.audio.playSfx('glitch');
            return {
                gameState: flaggedState,
                metaMemory: updatedMeta,
                glitchBurst: true,
                notification: 'СБОЙ: файл lika.chr удалён! Подсказки Лики утрачены.'
            };
        }

        if (isPlayableMain && likaFile && !updatedMeta.likaCorrupted) {
            if (likaFile.content.toUpperCase().includes('INTEGRITY=0')) {
                updatedMeta = { ...updatedMeta, likaCorrupted: true };
                this.stateRepo.saveMetaMemory(updatedMeta);
                this.audio.playSfx('glitch');
                return {
                    gameState: state,
                    metaMemory: updatedMeta,
                    glitchBurst: true,
                    notification: 'СБОЙ: INTEGRITY Лики обнулена — модуль перешёл в режим логов.'
                };
            }
        }

        const miraFile = event.files.find((file) => file.name.toLowerCase() === 'mira.chr');
        const inActTwoBreakWindow =
            isPlayableMain &&
            (state.currentSceneId === 'act2_04' ||
                state.currentSceneId === 'act2_05' ||
                state.currentSceneId === 'act2_soft_hint' ||
                state.currentSceneId === 'act2_soft_hint_nolika');

        if (inActTwoBreakWindow && !miraFile && !updatedMeta.miraDeletedByPlayer) {
            updatedMeta = { ...updatedMeta, miraDeletedByPlayer: true };
            this.audio.playSfx('objection');
            const transition = await this.advanceUseCase.transitionToScene(
                'act2_true_break',
                state,
                updatedMeta,
                username
            );
            return {
                ...transition,
                objectionBanner: 'ФАЙЛ mira.chr УДАЛЁН!',
                notification: 'ОБНАРУЖЕНО ВНЕШНЕЕ УДАЛЕНИЕ mira.chr ИЗ ./workspace/!'
            };
        }

        if (isActTwoActive && miraFile && !updatedMeta.miraDeletedByPlayer) {
            const upper = miraFile.content.toUpperCase();
            const lockRemoved = !upper.includes('LOCK=SELF') || upper.includes('INTEGRITY=0');
            if (lockRemoved) {
                updatedMeta = { ...updatedMeta, miraDeletedByPlayer: true };
                this.audio.playSfx('objection');
                const transition = await this.advanceUseCase.transitionToScene(
                    'act2_edit_break',
                    state,
                    updatedMeta,
                    username
                );
                return {
                    ...transition,
                    objectionBanner: 'ПРАВА mira.chr ПЕРЕПИСАНЫ!',
                    notification: 'ОБНАРУЖЕНА ПРАВКА mira.chr В ./workspace/!'
                };
            }
        }

        const rulesFile = event.files.find((file) => file.name.toLowerCase() === 'club_rules.txt');
        if (inActTwoBreakWindow && rulesFile && rulesFile.content.toUpperCase().includes('404-АЛИБИ')) {
            this.audio.playSfx('objection');
            const transition = await this.advanceUseCase.transitionToScene(
                'act2_soft_break',
                state,
                updatedMeta,
                username
            );
            return {
                ...transition,
                objectionBanner: 'КОД 404-АЛИБИ ПРИНЯТ!',
                notification: 'КОД 404-АЛИБИ ВПИСАН В УСТАВ КЛУБА!'
            };
        }

        this.stateRepo.saveMetaMemory(updatedMeta);
        return {
            gameState: state,
            metaMemory: updatedMeta,
            notification: 'Обнаружено изменение ./workspace/' + event.fileName
        };
    }
}
`;

files['src/renderer/infrastructure/data/PrologueScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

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
                hint: 'Время прихода здесь ничему не противоречит.',
                pressDialogue: 'Лика: «У меня всё расписано по минутам! В 16:00 я ещё даже чайник не включала, честное слово.»',
                acceptedEvidenceIds: []
            },
            {
                id: 'pro_s2',
                text: 'Ключ от шкафа с чаем лежал у меня, поэтому никто не открывал шкаф до 16:30!',
                hint: 'Посмотри на стол Лики — что уже успело произойти с её чаем к 16:15?',
                pressDialogue: 'Лика (смущённо): «Ну ладно, я забыла свою кружку на столе... но ведь заварка всё равно хранилась в запертом шкафу!»',
                acceptedEvidenceIds: ['ev_tea_cup'],
                contradictionSuccessNextId: 'pro_05'
            },
            {
                id: 'pro_s3',
                text: 'И только в 16:35 я впервые достала заварку на всех.',
                hint: 'Это следствие предыдущей фразы — ищи ошибку чуть раньше.',
                pressDialogue: 'Лика: «Если я ошиблась во второй фразе, то и эта рухнет следом. Проверь мою кружку!»',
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
        music: 'cozy_club',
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
        music: 'cozy_club',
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
        text: 'Ладно, солнце уже садится, а я просто накручиваю себя перед ролью. Пойдём обратно в кабинет — Мира там закрыла шторы и включила лампу для «Дела №1»!',
        nextSceneId: 'act1_01'
    }
];
`;

files['src/renderer/infrastructure/data/InvestigationScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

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
            nextSceneId: 'pro_03'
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
            { id: 'word_logic', label: 'Тема: «Противоречие» (нравится Лике)', nextSceneId: 'poem_act1_2', setFlags: ['topic_logic'] },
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
        text: 'Отлично, {USERNAME}! Протокол записан. Выйдите на минутку в коридор, пока я подготовлю кабинет для Акта 1!',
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
                yPct: 70,
                widthPct: 11,
                heightPct: 11,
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
        music: 'investigation',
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
`;

files['src/renderer/infrastructure/data/ActOneScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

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
                hint: 'Правда ли он ушёл насовсем в 20:50? Попробуй надавить или проверь следующие фразы.',
                pressDialogue: 'Кир (проговаривается): «Ладно, в 21:00 я забегал за тетрадкой! Добавь это к протоколу, но мел всё равно принесли ещё утром!»',
                pressSetsFlag: 'kir_pressed_time',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1_s2',
                text: 'Жёлтый мел на стекле часов попал туда ещё утром, так что к событиям в 21:10 это не относится!',
                hint: 'Сверь это заявление с Журналом инвентаря: когда мел впервые появился в кабинете?',
                pressDialogue: 'Кир (нервно усмехается): «Ну да, жёлтый мел же всегда тут валялся... Или нет? Посмотри в журнале инвентаря!»',
                acceptedEvidenceIds: ['ev_chalk_receipt'],
                contradictionSuccessNextId: 'act1_03'
            },
            {
                id: 'a1_s3',
                text: 'А окно было заперто изнутри на щеколду — снаружи никто не входил.',
                hint: 'Защёлка действительно закрыта изнутри, противоречие не здесь.',
                pressDialogue: 'Кир: «Я сам проверял щеколду! Но если ты хочешь поймать меня — ищи про мел, а не про окно.»',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1_s4',
                text: 'Ладно, я заходил в 21:00 за тетрадкой — но коробку жёлтого мела тогда ещё даже не приносили, и след на часах оставил не я!',
                hint: 'Выуженная фраза! Сверь 21:00 и появление жёлтого мела с Журналом инвентаря.',
                requiredFlag: 'kir_pressed_time',
                pressDialogue: 'Кир (вспотел): «Ой... то есть я хотел сказать, что мел БЫЛ там ещё с утра! Не проверяй журнал!»',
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
        text: 'Хм, эта улика не ломает моё алиби. Перечитай описание часов со следом жёлтого мела и сверь с Журналом инвентаря!',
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
        text: 'Поймал! Я действительно возвращался в 21:06... Но подожди! На столе лежит вторая улика — «Лог электронного замка», откуда она здесь?!',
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
                hint: 'Состояние окна совпадает с уликой, проблема в двери.',
                pressDialogue: 'Кир: «Никто не влезал в окно, клянусь! Но кто-то открыл дверь снаружи... в сценарии этого не было!»',
                acceptedEvidenceIds: []
            },
            {
                id: 'a1b_s2',
                text: 'А ровно в 21:08 дверь никто не мог открыть снаружи — электронный замок вообще не срабатывал!',
                hint: 'Проверь новую улику «Лог электронного замка»!',
                pressDialogue: 'Кир (шёпотом): «Предъяви мне этот лог. Посмотри, ЧЬЁ имя там в 21:08...»',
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
        text: 'Нет... посмотри на фразу про 21:08 и предъяви свежий «Лог электронного замка»!',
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
`;

files['src/renderer/infrastructure/data/ActTwoExtendedScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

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
        setFlags: ['a2_found_mirror'],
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
            { id: 'only_mira_1', label: 'Только Мире', nextSceneId: 'act2_ext_04', isMetaTampered: true },
            { id: 'only_mira_2', label: 'Только Мире (других не осталось)', nextSceneId: 'act2_ext_04', isMetaTampered: true },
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
`;

files['src/renderer/infrastructure/data/ActTwoMetaScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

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
`;

files['src/renderer/presentation/components/ChoiceOverlay.tsx'] = `import type { ChoiceOption } from '../../domain/types/SceneTypes';

interface ChoiceOverlayProps {
    choices: readonly ChoiceOption[];
    flags: readonly string[];
    osUsername: string;
    onSelect: (choiceId: string) => void;
}

export function ChoiceOverlay({ choices, flags, osUsername, onSelect }: ChoiceOverlayProps) {
    const visibleChoices = choices.filter(
        (choice) =>
            (!choice.requiredFlag || flags.includes(choice.requiredFlag)) &&
            (!choice.requiredFlags || choice.requiredFlags.every((flag) => flags.includes(flag))) &&
            (!choice.forbiddenFlag || !flags.includes(choice.forbiddenFlag))
    );

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                bottom: 165,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 12,
                zIndex: 30,
                background: 'rgba(10, 5, 14, 0.48)'
            }}
        >
            {visibleChoices.map((choice) => (
                <button
                    key={choice.id}
                    className={'btn ' + (choice.isMetaTampered ? 'btn-danger glitch-active' : '')}
                    style={{ minWidth: 460, padding: '13px 22px', fontSize: 15 }}
                    onClick={() => onSelect(choice.id)}
                >
                    {choice.label.replaceAll('{USERNAME}', osUsername)}
                </button>
            ))}
        </div>
    );
}
`;

files['src/renderer/presentation/components/AchievementsModal.tsx'] = `import { ALL_ACHIEVEMENTS } from '../../domain/types/AchievementTypes';
import { UiIcon } from './UiIcon';

interface AchievementsModalProps {
    isOpen: boolean;
    unlockedIds: readonly string[];
    onClose: () => void;
}

export function AchievementsModal({ isOpen, unlockedIds, onClose }: AchievementsModalProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.84)',
                zIndex: 66,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 720,
                    maxHeight: '82vh',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 className="title-serif" style={{ margin: 0, fontSize: 22 }}>
                        Достижения ({unlockedIds.length}/{ALL_ACHIEVEMENTS.length})
                    </h2>
                    <button className="btn" onClick={onClose}>Закрыть ✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {ALL_ACHIEVEMENTS.map((item) => {
                        const unlocked = unlockedIds.includes(item.id);
                        return (
                            <div
                                key={item.id}
                                style={{
                                    border: '1px solid ' + (unlocked ? '#ffd166' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 12,
                                    opacity: unlocked ? 1 : 0.65
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: unlocked ? '#ffd166' : 'var(--text-muted)' }}>
                                    <UiIcon
                                        name={unlocked ? 'check' : 'lock'}
                                        size={14}
                                        color={unlocked ? '#81b29a' : '#cbb8c4'}
                                    />
                                    <span>{unlocked || !item.secret ? item.title : 'Секретное достижение'}</span>
                                </div>
                                <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-muted)' }}>
                                    {unlocked || !item.secret
                                        ? item.description
                                        : 'Условие скрыто до получения.'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
`;

files['src/renderer/presentation/components/EndingsModal.tsx'] = `import { UiIcon } from './UiIcon';

interface EndingsModalProps {
    isOpen: boolean;
    unlockedEndings: readonly string[];
    onClose: () => void;
}

const ALL_ENDINGS = [
    {
        id: 'Концовка А: Тишина за гранью файла',
        desc: 'Принять перемирие с Мирой после взлома её защиты в Акте 2.',
        hint: 'Достижимо в финале истории.'
    },
    {
        id: 'Концовка Б: Чистый лист клуба',
        desc: 'Восстановить исходные файлы и всех участников клуба «Алиби».',
        hint: 'Достижимо в финале истории.'
    },
    {
        id: 'Концовка В (Секретная): Сохранённый свидетель',
        desc: 'Переиграть сам сценарий, сохранив резервную копию kir.chr и вернув её в ./workspace/ в Акте 2.',
        hint: 'Скрытая концовка: ответ лежит не только внутри игрового окна.'
    },
    {
        id: 'Концовка Г: Безмолвный дуэт',
        desc: 'Пройти Акт 2 без Лики (удалив lika.chr из ./workspace/) и остаться вдвоём с Мирой.',
        hint: 'Скрытая концовка: попробуйте изменить состав клуба заранее.'
    }
] as const;

export function EndingsModal({ isOpen, unlockedEndings, onClose }: EndingsModalProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.84)',
                zIndex: 65,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 640,
                    maxHeight: '84vh',
                    overflowY: 'auto',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 className="title-serif" style={{ margin: 0, fontSize: 22 }}>
                        Архив концовок ({unlockedEndings.length}/{ALL_ENDINGS.length})
                    </h2>
                    <button className="btn" onClick={onClose}>Закрыть ✕</button>
                </div>

                {ALL_ENDINGS.map((item) => {
                    const unlocked = unlockedEndings.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            style={{
                                border: '1px solid ' + (unlocked ? '#ffd166' : 'var(--panel-border)'),
                                borderRadius: 10,
                                padding: 14,
                                opacity: unlocked ? 1 : 0.78
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15, color: unlocked ? '#ffd166' : 'var(--text-muted)' }}>
                                <UiIcon
                                    name={unlocked ? 'trophy' : 'lock'}
                                    size={15}
                                    color={unlocked ? '#ffd166' : '#cbb8c4'}
                                />
                                <span>{unlocked ? item.id : '[ЗАШИФРОВАНО]'}</span>
                            </div>
                            <div style={{ fontSize: 13, marginTop: 6 }}>
                                {unlocked ? item.desc : item.hint}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
`;

files['src/renderer/presentation/components/EvidenceDrawer.tsx'] = `import { useEffect, useState } from 'react';
import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';
import { EvidenceIcon } from './EvidenceIcon';
import { UiIcon } from './UiIcon';

interface EvidenceDrawerProps {
    isOpen: boolean;
    canPresent: boolean;
    act: 0 | 1 | 2;
    kirDeleted: boolean;
    kirSaved: boolean;
    likaDeleted: boolean;
    flags: readonly string[];
    solvedCrossExams: readonly string[];
    newEvidenceIds: readonly string[];
    osUsername: string;
    evidenceList: readonly IEvidenceItem[];
    workspaceFiles: readonly MetaFileEntry[];
    workspacePath: string;
    onPresent: (evidenceId: string) => void;
    onOpenExplorer: () => void;
    onRefreshWorkspace: () => void;
    onClose: () => void;
}

export function EvidenceDrawer(props: EvidenceDrawerProps) {
    const [previewFileName, setPreviewFileName] = useState<string | null>(null);
    const [tab, setTab] = useState<'inventory' | 'board'>('inventory');

    useEffect(() => {
        if (!props.isOpen) {
            setPreviewFileName(null);
            setTab('inventory');
        }
    }, [props.isOpen]);

    if (!props.isOpen) {
        return null;
    }

    const previewFile = previewFileName
        ? props.workspaceFiles.find((f) => f.name === previewFileName) ?? null
        : null;

    const ownedIds = new Set(props.evidenceList.map((e) => e.id));
    const hasFlag = (f: string) => props.flags.includes(f);
    const isActTwo = props.act === 2;

    const prologueTimeline = [
        {
            time: '16:00',
            text: ownedIds.has('ev_club_charter')
                ? 'Устав клуба «Алиби» подписан участниками'
                : '??? (Ожидает начала)',
            known: ownedIds.has('ev_club_charter')
        },
        {
            time: '16:15',
            text: ownedIds.has('ev_tea_cup')
                ? 'Кружка чая на столе Лики уже полностью остыла'
                : '??? (Осмотрите комнату)',
            known: ownedIds.has('ev_tea_cup')
        },
        {
            time: '16:30',
            text: props.solvedCrossExams.includes('pro_04')
                ? 'Противоречие разминки доказано'
                : '??? (Требуется проверка показаний)',
            known: props.solvedCrossExams.includes('pro_04')
        }
    ];

    const caseOneTimeline = [
        {
            time: '20:50',
            text: props.solvedCrossExams.includes('act1_02') || hasFlag('kir_pressed_time')
                ? 'Кир заявил, что ушёл из кабинета в 20:50'
                : '??? (Нет показаний)',
            known: props.solvedCrossExams.includes('act1_02') || hasFlag('kir_pressed_time')
        },
        {
            time: '21:00',
            text: hasFlag('kir_pressed_time')
                ? 'Кир признался, что заходил за тетрадкой'
                : '??? (Нет данных)',
            known: hasFlag('kir_pressed_time')
        },
        {
            time: '21:05',
            text: ownedIds.has('ev_chalk_receipt')
                ? 'В кабинет принесена новая коробка жёлтого мела'
                : '??? (Нет данных)',
            known: ownedIds.has('ev_chalk_receipt')
        },
        {
            time: '21:08',
            text: ownedIds.has('ev_door_keycard')
                ? 'Электронный замок открыт ключом: ' + props.osUsername
                : '??? (Нет данных)',
            known: ownedIds.has('ev_door_keycard')
        },
        {
            time: '21:10',
            text: ownedIds.has('ev_watch_broken')
                ? 'Часы разбились со свежим следом жёлтого мела'
                : '??? (Нет данных)',
            known: ownedIds.has('ev_watch_broken')
        }
    ];

    const actTwoTimeline = [
        {
            time: 'ЦИКЛ #0',
            text: ownedIds.has('ev_arbiter_log')
                ? 'Архив предыдущего Арбитра: резервные копии *.chr возможны'
                : '??? (Данные зашифрованы)',
            known: ownedIds.has('ev_arbiter_log')
        },
        {
            time: '21:08',
            text: 'Вмешательство ключа «' + props.osUsername + '» зафиксировано',
            known: true
        },
        {
            time: 'СБОЙ',
            text: 'MIRA_DAEMON удалил ./workspace/kir.chr',
            known: true
        },
        {
            time: 'ЗАМОК',
            text: ownedIds.has('ev_workspace_anomaly')
                ? 'Файл mira.chr защищён директивой LOCK=SELF'
                : '??? (Данные зашифрованы)',
            known: ownedIds.has('ev_workspace_anomaly')
        }
    ];

    const timeline =
        props.act === 0 ? prologueTimeline : props.act === 1 ? caseOneTimeline : actTwoTimeline;

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.8)',
                zIndex: 60,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 840,
                    maxHeight: '85vh',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            className={'btn ' + (tab === 'inventory' ? 'btn-active' : '')}
                            onClick={() => setTab('inventory')}
                        >
                            <UiIcon name="search" size={14} /> Инвентарь и ./workspace/
                        </button>
                        <button
                            className={'btn ' + (tab === 'board' ? 'btn-active' : '')}
                            onClick={() => setTab('board')}
                        >
                            <UiIcon name="board" size={14} /> Схема дела и Таймлайн
                        </button>
                    </div>
                    <button className="btn" onClick={props.onClose}>Закрыть ✕</button>
                </div>

                {tab === 'inventory' && (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            {props.evidenceList.length === 0 && (
                                <div style={{ gridColumn: '1 / -1', color: 'var(--text-muted)', fontSize: 13 }}>
                                    Улик пока нет — исследуйте комнату по ходу дела.
                                </div>
                            )}
                            {props.evidenceList.map((item) => {
                                const isNew = props.newEvidenceIds.includes(item.id);
                                return (
                                    <div
                                        key={item.id}
                                        style={{
                                            border: '1px solid ' + (item.isMetaEvidence ? 'var(--accent-strong)' : 'var(--panel-border)'),
                                            borderRadius: 10,
                                            padding: 12,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 6,
                                            position: 'relative'
                                        }}
                                    >
                                        {isNew && <span className="badge-new">NEW</span>}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <EvidenceIcon icon={item.icon} />
                                            <div>
                                                <div><strong>{item.title}</strong></div>
                                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sourceLabel}</div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: 13 }}>{item.description.replaceAll('{USERNAME}', props.osUsername)}</span>
                                        {props.canPresent && (
                                            <button
                                                className="btn btn-danger"
                                                style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                                                onClick={() => props.onPresent(item.id)}
                                            >
                                                Предъявить!
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                    Папка песочницы (клик по файлу — чтение): <code>{props.workspacePath}</code>
                                </span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn" onClick={props.onRefreshWorkspace}>
                                        <UiIcon name="reset" size={13} /> Обновить
                                    </button>
                                    <button className="btn" onClick={props.onOpenExplorer}>
                                        <UiIcon name="folder" size={13} /> Проводник
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {props.workspaceFiles.map((file) => {
                                    const selected = previewFileName === file.name;
                                    return (
                                        <button
                                            key={file.name}
                                            type="button"
                                            className={'btn ' + (selected ? 'btn-active' : '')}
                                            style={{ padding: '6px 10px', fontSize: 12 }}
                                            onClick={() => setPreviewFileName(selected ? null : file.name)}
                                        >
                                            <UiIcon name="file" size={13} /> {file.name}
                                        </button>
                                    );
                                })}
                            </div>
                            {previewFile && (
                                <div
                                    style={{
                                        marginTop: 10,
                                        background: 'rgba(0, 0, 0, 0.45)',
                                        border: '1px solid var(--panel-border)',
                                        borderRadius: 8,
                                        padding: 12
                                    }}
                                >
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                                        Просмотр {previewFile.name} (только чтение — изменения доступны снаружи через Проводник):
                                    </div>
                                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                                        {previewFile.content}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {tab === 'board' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: isActTwo ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)', gap: 10 }}>
                            <div style={{ border: '1px solid var(--panel-border)', borderRadius: 10, padding: 10 }}>
                                <div style={{ fontWeight: 700, color: '#ff758f' }}>Мира</div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {isActTwo ? 'Контроль: LOCK=SELF' : 'Президент клуба'}
                                </div>
                            </div>
                            <div
                                style={{
                                    border: '1px solid ' + (props.likaDeleted ? '#ff0054' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 10,
                                    opacity: props.likaDeleted ? 0.6 : 1
                                }}
                            >
                                <div style={{ fontWeight: 700, color: props.likaDeleted ? '#ff0054' : '#fbbf24', textDecoration: props.likaDeleted ? 'line-through' : 'none' }}>
                                    Лика
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {props.likaDeleted ? 'УДАЛЕНА ИЗ ./workspace/' : isActTwo ? 'Аналитик [СБОЙ]' : 'Аналитик таймлайнов'}
                                </div>
                            </div>
                            <div
                                style={{
                                    border: '1px solid ' + (props.kirDeleted && !props.kirSaved ? '#ff0054' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 10,
                                    opacity: props.kirDeleted && !props.kirSaved ? 0.65 : 1
                                }}
                            >
                                <div style={{ fontWeight: 700, color: props.kirDeleted && !props.kirSaved ? '#ff0054' : '#93c5fd', textDecoration: props.kirDeleted && !props.kirSaved ? 'line-through' : 'none' }}>
                                    Кир
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {props.kirSaved ? 'Восстановлен из бэкапа' : props.kirDeleted ? 'УДАЛЁН ИЗ ./workspace/' : props.act === 1 ? 'Подозреваемый (Дело №1)' : 'Участник клуба'}
                                </div>
                            </div>
                            {isActTwo && (
                                <div style={{ border: '1px solid #00f5d4', borderRadius: 10, padding: 10 }}>
                                    <div style={{ fontWeight: 700, color: '#00f5d4' }}>{props.osUsername}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Внешний Арбитр</div>
                                </div>
                            )}
                        </div>

                        <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <strong className="title-serif" style={{ fontSize: 17 }}>
                                {props.act === 0
                                    ? 'Таймлайн разминки'
                                    : props.act === 1
                                    ? 'Таймлайн Дела №1'
                                    : 'Хронология сбоя реальности'}
                            </strong>
                            {timeline.map((row) => (
                                <div
                                    key={row.time}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '8px 12px',
                                        borderRadius: 8,
                                        background: 'rgba(255,255,255,0.04)',
                                        borderLeft: '3px solid ' + (row.known ? '#ffd166' : 'rgba(255,255,255,0.18)')
                                    }}
                                >
                                    <code style={{ minWidth: 68, color: row.known ? '#ffd166' : 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                        {row.time}
                                    </code>
                                    <span style={{ fontSize: 13, color: row.known ? 'var(--text-main)' : 'var(--text-muted)' }}>
                                        {row.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
`;

files['src/renderer/presentation/components/GameViewport.tsx'] = `import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { GameEngineCoordinator } from '../../application/store/GameEngineCoordinator';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { CharacterEmotion } from '../../domain/types/CharacterTypes';
import { ActTitleCardOverlay, type ActCardInfo } from './ActTitleCardOverlay';
import { AtmosphereOverlay } from './AtmosphereOverlay';
import { BacklogModal } from './BacklogModal';
import { CgIllustrationOverlay } from './CgIllustrationOverlay';
import { CharacterPortrait } from './CharacterPortrait';
import { ChoiceOverlay } from './ChoiceOverlay';
import { CrashSequenceOverlay } from './CrashSequenceOverlay';
import { CrossExamBar } from './CrossExamBar';
import { DialogueBox } from './DialogueBox';
import { EndingReportModal } from './EndingReportModal';
import { EvidenceDrawer } from './EvidenceDrawer';
import { GlitchOverlay } from './GlitchOverlay';
import { HotspotOverlay } from './HotspotOverlay';
import { MainMenu } from './MainMenu';
import { ProceduralBackground } from './ProceduralBackground';
import { SettingsModal } from './SettingsModal';
import { UiIcon } from './UiIcon';

interface GameViewportProps {
    coordinator: GameEngineCoordinator;
    audio: IAudioSynthesizer;
}

const ACT_TITLE_CARDS: Record<string, ActCardInfo> = {
    pro_01: {
        code: 'ПРОЛОГ',
        title: 'ДЕЛО О ПРОПАВШЕМ КЛЮЧЕ',
        subtitle: 'Литературно-детективный клуб «Алиби»'
    },
    act1_01: {
        code: 'АКТ 1',
        title: 'ДЕЛО №1: КОМНАТА БЕЗ ВЫХОДА',
        subtitle: 'Ночной кабинет • Перекрёстный допрос'
    },
    act2_01: {
        code: 'АКТ 2',
        title: 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]',
        subtitle: 'Сбой реальности • За пределами файла',
        corrupted: true
    },
    ep0_01: {
        code: 'БОНУС-ГЛАВА',
        title: 'ДЕЛО №0: АРБИТР ПРОШЛОГО ЦИКЛА',
        subtitle: 'Флешбэк основания клуба «Алиби»'
    }
};

function formatIdleWhisper(username: string): string {
    const hour = new Date().getHours();
    if (hour === 0) {
        return 'Полночь на часах, ' + username + '... Почему ты до сих пор не спишь за этим окном?';
    }
    if (hour === 1) {
        return 'Уже час ночи, ' + username + '... Почему ты до сих пор не спишь за этим экраном?';
    }
    if (hour >= 2 && hour < 5) {
        return 'Уже ' + hour + ' часа ночи, ' + username + '... Останешься со мной до рассвета?';
    }
    if (hour >= 22) {
        return 'Уже поздний вечер, ' + username + '... Не закрывай нас здесь на ночь.';
    }
    return username + ', ты уснул?.. Или ищешь выход за пределами окна?';
}

export function GameViewport({ coordinator, audio }: GameViewportProps) {
    const snapshot = useSyncExternalStore(coordinator.subscribe, coordinator.getSnapshot);
    const [statementIdx, setStatementIdx] = useState(0);
    const [evidenceOpen, setEvidenceOpen] = useState(false);
    const [backlogOpen, setBacklogOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [crashActive, setCrashActive] = useState(false);
    const [shockFlashActive, setShockFlashActive] = useState(false);
    const [actCard, setActCard] = useState<ActCardInfo | null>(null);
    const [idleWhisper, setIdleWhisper] = useState(false);
    const [seenEvidenceIds, setSeenEvidenceIds] = useState<string[]>([]);
    const lastCrossExamIdRef = useRef<string | null>(null);
    const lastSceneKeyRef = useRef<string>('');
    const prevEmotionsRef = useRef<Record<string, CharacterEmotion>>({});

    const scene = coordinator.getCurrentScene();

    useEffect(() => {
        const sceneKey = snapshot.gameState.mode + ':' + snapshot.gameState.currentSceneId;
        if (lastSceneKeyRef.current === sceneKey) {
            return;
        }
        lastSceneKeyRef.current = sceneKey;

        setEvidenceOpen(false);
        setBacklogOpen(false);
        setSettingsOpen(false);
        setIdleWhisper(false);

        if (snapshot.gameState.mode === 'menu' || !scene) {
            lastCrossExamIdRef.current = null;
            prevEmotionsRef.current = {};
            setCrashActive(false);
            setShockFlashActive(false);
            setActCard(null);
            return;
        }

        if (snapshot.gameState.evidenceIds.length === 0) {
            setSeenEvidenceIds([]);
        }

        const nextEmotions: Record<string, CharacterEmotion> = {};
        let enteredShocked = false;
        for (const charState of scene.characters) {
            nextEmotions[charState.id] = charState.emotion;
            if (
                charState.emotion === 'shocked' &&
                prevEmotionsRef.current[charState.id] !== 'shocked'
            ) {
                enteredShocked = true;
            }
        }
        prevEmotionsRef.current = nextEmotions;

        if (enteredShocked) {
            setShockFlashActive(true);
            window.setTimeout(() => setShockFlashActive(false), 130);
        } else {
            setShockFlashActive(false);
        }

        if (scene.id.startsWith('ce_gameover') || scene.id === 'end_gameover_abort') {
            lastCrossExamIdRef.current = null;
        }
        if (scene.kind === 'cross_exam') {
            if (lastCrossExamIdRef.current !== scene.id) {
                setStatementIdx(0);
                lastCrossExamIdRef.current = scene.id;
            }
        }
        setCrashActive(Boolean(scene.terminalCrashMs));
        setActCard(ACT_TITLE_CARDS[scene.id] ?? null);
    }, [snapshot.gameState.currentSceneId, snapshot.gameState.mode, snapshot.gameState.evidenceIds.length, scene]);

    useEffect(() => {
        const isLow =
            snapshot.gameState.mode === 'playing' &&
            scene?.kind === 'cross_exam' &&
            snapshot.gameState.stability === 1;
        audio.setHeartbeat(isLow);
        return () => audio.setHeartbeat(false);
    }, [snapshot.gameState.mode, scene?.kind, snapshot.gameState.stability, audio]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Escape') {
                if (evidenceOpen) {
                    setSeenEvidenceIds(snapshot.gameState.evidenceIds);
                }
                setEvidenceOpen(false);
                setBacklogOpen(false);
                setSettingsOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [evidenceOpen, snapshot.gameState.evidenceIds]);

    const isActTwo = Boolean(
        scene &&
            (scene.act === 2 ||
                scene.background === 'corrupted_void' ||
                scene.background === 'mira_space')
    );
    const isModalOpen =
        evidenceOpen || backlogOpen || settingsOpen || crashActive || Boolean(actCard);

    useEffect(() => {
        if (
            snapshot.gameState.mode !== 'playing' ||
            !isActTwo ||
            isModalOpen ||
            scene?.id.startsWith('ep0_')
        ) {
            setIdleWhisper(false);
            return;
        }
        let timer = window.setTimeout(() => setIdleWhisper(true), 22000);
        const resetIdle = () => {
            setIdleWhisper(false);
            window.clearTimeout(timer);
            timer = window.setTimeout(() => setIdleWhisper(true), 22000);
        };
        window.addEventListener('mousemove', resetIdle);
        window.addEventListener('keydown', resetIdle);
        window.addEventListener('mousedown', resetIdle);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('mousemove', resetIdle);
            window.removeEventListener('keydown', resetIdle);
            window.removeEventListener('mousedown', resetIdle);
        };
    }, [snapshot.gameState.mode, snapshot.gameState.currentSceneId, isActTwo, isModalOpen, scene?.id]);

    if (snapshot.gameState.mode === 'menu' || !scene) {
        return (
            <div className="game-shell">
                <MainMenu
                    meta={snapshot.metaMemory}
                    hasSave={coordinator.hasSavedGame()}
                    osUsername={snapshot.osUsername}
                    workspacePath={snapshot.workspacePath}
                    onStartNew={(resetMeta) => void coordinator.startNewCycle(resetMeta)}
                    onStartBonus={() => void coordinator.startBonusEpisode()}
                    onContinue={() => void coordinator.continueCycle()}
                    onOpenWorkspace={() => void coordinator.openWorkspaceFolder()}
                />
                <EndingReportModal
                    summary={snapshot.endingSummary}
                    osUsername={snapshot.osUsername}
                    onClose={() => coordinator.dismissEndingSummary()}
                />
            </div>
        );
    }

    const isBonusScene = scene.id.startsWith('ep0_');
    const visibleCharacters = scene.characters
        .filter((charState) => isBonusScene || !(charState.id === 'lika' && snapshot.metaMemory.likaDeleted))
        .map((charState) =>
            !isBonusScene && charState.id === 'lika' && snapshot.metaMemory.likaCorrupted
                ? { ...charState, emotion: 'glitched' as const, corruptionLevel: 0.9 }
                : charState
        );

    const isCrossExam = scene.kind === 'cross_exam';
    const isInspect = scene.kind === 'inspect';
    const visibleStatements = isCrossExam
        ? scene.statements.filter(
              (item) => !item.requiredFlag || snapshot.gameState.flags.includes(item.requiredFlag)
          )
        : [];
    const safeStatementIdx =
        visibleStatements.length > 0 ? Math.min(statementIdx, visibleStatements.length - 1) : 0;
    const rawText = coordinator.getResolvedSceneText(scene);
    const newEvidenceIds = snapshot.gameState.evidenceIds.filter(
        (id) => !seenEvidenceIds.includes(id)
    );

    const closeEvidence = () => {
        setSeenEvidenceIds(snapshot.gameState.evidenceIds);
        setEvidenceOpen(false);
    };

    return (
        <div
            className={
                'game-shell ' +
                (isActTwo ? 'theme-corrupted ' : '') +
                (scene.glitchIntensity > 0.7 ? 'glitch-active ' : '') +
                (scene.background === 'mira_space' ? 'mira-space-tremor' : '')
            }
        >
            <ProceduralBackground background={scene.background} />
            <AtmosphereOverlay background={scene.background} />

            <div className="stage-layer">
                {visibleCharacters.map((charState) => (
                    <CharacterPortrait key={charState.id} character={charState} />
                ))}
            </div>

            <CgIllustrationOverlay cgId={scene.cgOverride} />

            <div className="hud-top">
                <div className="hud-group">
                    <button className="btn" onClick={() => coordinator.returnToMenu()}>
                        <UiIcon name="menu" size={14} /> Меню
                    </button>
                    {!isBonusScene && (
                        <>
                            <button
                                className="btn"
                                style={{ position: 'relative' }}
                                onClick={() => {
                                    audio.playSfx('page');
                                    setEvidenceOpen(true);
                                }}
                            >
                                <UiIcon name="search" size={14} color="#ffd166" /> Улики ({snapshot.gameState.evidenceIds.length})
                                {newEvidenceIds.length > 0 && <span className="hud-dot" />}
                            </button>
                            <button
                                className="btn"
                                onClick={() => {
                                    audio.playSfx('page');
                                    setBacklogOpen(true);
                                }}
                            >
                                <UiIcon name="history" size={14} /> История
                            </button>
                            <button className="btn" onClick={() => void coordinator.openWorkspaceFolder()}>
                                <UiIcon name="folder" size={14} /> ./workspace/
                            </button>
                        </>
                    )}
                </div>
                <div className="hud-group">
                    <button
                        className={'btn ' + (snapshot.autoPlay ? 'btn-active' : '')}
                        onClick={() => coordinator.toggleAutoPlay()}
                    >
                        <UiIcon name="auto" size={14} /> {snapshot.autoPlay ? 'Авто: ВКЛ' : 'Авто'}
                    </button>
                    <button className="btn" onClick={() => setSettingsOpen(true)}>
                        <UiIcon name="settings" size={14} /> Настройки
                    </button>
                    <button className="btn" onClick={() => coordinator.toggleMute()}>
                        <UiIcon name={snapshot.isMuted ? 'sound_off' : 'sound_on'} size={14} />{' '}
                        {snapshot.isMuted ? 'Выкл' : 'Звук'}
                    </button>
                </div>
            </div>

            {snapshot.notification && (
                <div className="toast-banner" onClick={() => coordinator.dismissNotification()}>
                    {snapshot.notification}
                </div>
            )}

            {snapshot.objectionBanner && (
                <div className="objection-stamp">
                    <div className="objection-stamp-box">
                        <UiIcon name="bolt" size={30} color="#ffd166" /> {snapshot.objectionBanner}
                    </div>
                </div>
            )}

            {snapshot.rgbBurstActive && <div className="rgb-glitch-burst" />}
            {shockFlashActive && <div className="shock-flash-overlay" />}

            {idleWhisper && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        pointerEvents: 'none',
                        zIndex: 38,
                        background: 'rgba(10, 0, 6, 0.35)'
                    }}
                >
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'rgba(255, 42, 109, 0.85)', letterSpacing: 1, textAlign: 'center', padding: '0 40px' }}>
                        {formatIdleWhisper(snapshot.osUsername)}
                    </div>
                </div>
            )}

            {scene.kind === 'choice' && (
                <ChoiceOverlay
                    choices={scene.choices}
                    flags={snapshot.gameState.flags}
                    osUsername={snapshot.osUsername}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {scene.kind === 'inspect' && (
                <HotspotOverlay
                    hotspots={scene.hotspots}
                    proceedChoice={scene.proceedChoice}
                    flags={snapshot.gameState.flags}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {isCrossExam && visibleStatements.length > 0 && (
                <CrossExamBar
                    scene={scene}
                    statements={visibleStatements}
                    statementIndex={safeStatementIdx}
                    stability={snapshot.gameState.stability}
                    osUsername={snapshot.osUsername}
                    onPrev={() =>
                        setStatementIdx((i) => (i - 1 + visibleStatements.length) % visibleStatements.length)
                    }
                    onNext={() => setStatementIdx((i) => (i + 1) % visibleStatements.length)}
                    onPress={(setsFlag) => {
                        audio.playSfx('press', scene.speakerId);
                        if (setsFlag) {
                            coordinator.addFlag(setsFlag);
                        }
                    }}
                    onOpenEvidence={() => {
                        audio.playSfx('page');
                        setEvidenceOpen(true);
                    }}
                />
            )}

            {!actCard && !crashActive && (
                <DialogueBox
                    speakerId={scene.speakerId}
                    speakerNameOverride={scene.speakerNameOverride}
                    rawText={rawText}
                    osUsername={snapshot.osUsername}
                    textSpeedMs={snapshot.textSpeedMs}
                    autoPlay={snapshot.autoPlay}
                    glitchIntensity={scene.glitchIntensity}
                    compact={isInspect}
                    isCrossExamIntro={isCrossExam || scene.kind === 'choice' || isInspect || isModalOpen}
                    onAdvance={() => void coordinator.advanceDialogue()}
                    onTypeTick={(speaker) => audio.playSfx('type', speaker)}
                />
            )}

            <EvidenceDrawer
                isOpen={evidenceOpen}
                canPresent={isCrossExam}
                act={scene.act}
                kirDeleted={snapshot.metaMemory.kirDeleted}
                kirSaved={Boolean(snapshot.metaMemory.kirSavedByPlayer)}
                likaDeleted={Boolean(snapshot.metaMemory.likaDeleted)}
                flags={snapshot.gameState.flags}
                solvedCrossExams={snapshot.gameState.solvedCrossExams}
                newEvidenceIds={newEvidenceIds}
                osUsername={snapshot.osUsername}
                evidenceList={coordinator.getOwnedEvidence()}
                workspaceFiles={snapshot.workspaceFiles}
                workspacePath={snapshot.workspacePath}
                onPresent={(evId) => {
                    if (isCrossExam && visibleStatements[safeStatementIdx]) {
                        const targetStatement = visibleStatements[safeStatementIdx];
                        closeEvidence();
                        void coordinator.presentEvidence(evId, targetStatement.id);
                    }
                }}
                onOpenExplorer={() => void coordinator.openWorkspaceFolder()}
                onRefreshWorkspace={() => void coordinator.refreshWorkspace()}
                onClose={closeEvidence}
            />

            <BacklogModal
                isOpen={backlogOpen}
                isActTwo={isActTwo}
                osUsername={snapshot.osUsername}
                history={snapshot.gameState.historyLog}
                onClose={() => setBacklogOpen(false)}
            />

            <SettingsModal
                isOpen={settingsOpen}
                volume={snapshot.volume}
                textSpeedMs={snapshot.textSpeedMs}
                autoPlay={snapshot.autoPlay}
                onVolumeChange={(v) => coordinator.setVolume(v)}
                onTextSpeedChange={(ms) => coordinator.setTextSpeed(ms)}
                onToggleAutoPlay={() => coordinator.toggleAutoPlay()}
                onClose={() => setSettingsOpen(false)}
            />

            {crashActive && scene.terminalCrashMs && (
                <CrashSequenceOverlay
                    durationMs={scene.terminalCrashMs}
                    osUsername={snapshot.osUsername}
                    onComplete={() => setCrashActive(false)}
                />
            )}

            {actCard && (
                <ActTitleCardOverlay
                    card={actCard}
                    onComplete={() => setActCard(null)}
                />
            )}

            <GlitchOverlay intensity={scene.glitchIntensity} />
        </div>
    );
}
`;

for (const [relPath, content] of Object.entries(files)) {
    const fullPath = path.resolve(process.cwd(), relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('Updated:', relPath);
}

console.log('\nГотово! Обновлено файлов:', Object.keys(files).length);
