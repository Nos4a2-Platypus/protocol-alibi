import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IMetaDirector } from '../../domain/contracts/IMetaDirector';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';
import { evaluateAchievementsOnScene } from '../services/AchievementService';

export interface SceneTransitionResult {
    gameState: IGameState;
    metaMemory: IMetaMemoryState;
    notification: string | null;
    objectionBanner?: string | null;
    glitchBurst?: boolean;
    completedEndingTitle?: string;
}

export function resolveSceneRawText(
    scene: SceneNode,
    meta: IMetaMemoryState,
    flags: readonly string[]
): string {
    let raw = '';
    if (scene.kind === 'dialogue') {
        raw = scene.text;
        if (scene.metaOverrides) {
            for (const rule of scene.metaOverrides) {
                const cycleOk = rule.minCycle === undefined || meta.cycleCount >= rule.minCycle;
                const endingOk =
                    rule.requiredEnding === undefined ||
                    meta.unlockedEndings.includes(rule.requiredEnding);
                const flagOk = rule.requiredFlag === undefined || flags.includes(rule.requiredFlag);
                if (cycleOk && endingOk && flagOk) {
                    raw = rule.text;
                    break;
                }
            }
        }
    } else if (scene.kind === 'choice' || scene.kind === 'inspect') {
        raw = scene.promptText;
    } else {
        raw = scene.introText;
    }

    if (meta.likaCorrupted && scene.speakerId === 'lika' && !scene.id.startsWith('ep0_')) {
        return '[LIKA.CHR // INTEGRITY=0.0]: ' + raw.toUpperCase();
    }
    return raw;
}

export class AdvanceDialogueUseCase {
    private readonly scenes: ISceneRepository;
    private readonly stateRepo: IGameStateRepository;
    private readonly metaDirector: IMetaDirector;
    private readonly audio: IAudioSynthesizer;
    private readonly ipc: IIpcBridge;

    constructor(
        scenes: ISceneRepository,
        stateRepo: IGameStateRepository,
        metaDirector: IMetaDirector,
        audio: IAudioSynthesizer,
        ipc: IIpcBridge
    ) {
        this.scenes = scenes;
        this.stateRepo = stateRepo;
        this.metaDirector = metaDirector;
        this.audio = audio;
        this.ipc = ipc;
    }

    public async execute(
        currentState: IGameState,
        currentMeta: IMetaMemoryState,
        username: string
    ): Promise<SceneTransitionResult> {
        const currentScene = this.scenes.getSceneById(currentState.currentSceneId);
        if (!currentScene || currentScene.kind !== 'dialogue') {
            return { gameState: currentState, metaMemory: currentMeta, notification: null };
        }
        if (!currentScene.nextSceneId) {
            const endedMeta = this.recordEnding(
                currentScene.endingTitle,
                currentMeta,
                !currentScene.id.startsWith('ep0_')
            );
            if (!currentScene.id.startsWith('ep0_')) {
                this.stateRepo.clearGameState();
            }
            return {
                gameState: { ...currentState, mode: 'menu' },
                metaMemory: endedMeta,
                notification: null,
                completedEndingTitle: currentScene.isEnding ? currentScene.endingTitle : undefined
            };
        }
        return this.transitionToScene(currentScene.nextSceneId, currentState, currentMeta, username);
    }

    public async transitionToScene(
        targetSceneId: string,
        state: IGameState,
        meta: IMetaMemoryState,
        username: string
    ): Promise<SceneTransitionResult> {
        let nextScene = this.scenes.getSceneById(targetSceneId);
        if (!nextScene) {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        const effectiveFlags =
            meta.likaDeleted && !state.flags.includes('lika_deleted_flag')
                ? [...state.flags, 'lika_deleted_flag']
                : state.flags;
        if (nextScene.redirectIfFlag && effectiveFlags.includes(nextScene.redirectIfFlag.flag)) {
            const redirected = this.scenes.getSceneById(nextScene.redirectIfFlag.targetSceneId);
            if (redirected) {
                nextScene = redirected;
            }
        }

        const isBonus = nextScene.id.startsWith('ep0_');
        const metaAfterEffects = await this.applyMetaEffects(nextScene, meta, username);
        const metaWithEnding =
            nextScene.kind === 'dialogue' && nextScene.isEnding
                ? this.recordEnding(nextScene.endingTitle, metaAfterEffects, !isBonus)
                : metaAfterEffects;

        const updatedState = this.mergeSceneIntoState(nextScene, state, metaWithEnding);
        const achRes = evaluateAchievementsOnScene(nextScene, updatedState, metaWithEnding);
        const updatedMeta = achRes.meta;

        if (nextScene.id === 'act1_06' || nextScene.id === 'act2_true_break') {
            this.audio.triggerTapeStop();
        }
        this.audio.setDistortion(nextScene.glitchIntensity);
        this.audio.setRainAmbience(nextScene.background === 'interrogation');
        this.audio.playTrack(nextScene.music);
        if (nextScene.sfx) {
            this.audio.playSfx(nextScene.sfx);
        }
        if (nextScene.metaDirective === 'DELETE_KIR_FILE') {
            await this.ipc.flashWindow();
        }
        if (nextScene.windowTitle) {
            await this.ipc.setWindowTitle(nextScene.windowTitle);
        }

        if (!isBonus) {
            const isTerminalOrFailure =
                nextScene.id.startsWith('ce_gameover') ||
                nextScene.id === 'end_gameover_abort' ||
                (nextScene.kind === 'dialogue' && Boolean(nextScene.isEnding));
            if (isTerminalOrFailure) {
                this.stateRepo.clearGameState();
            } else {
                this.stateRepo.saveGameState(updatedState);
            }
        }
        this.stateRepo.saveMetaMemory(updatedMeta);

        const newlyAddedCount = updatedState.evidenceIds.length - state.evidenceIds.length;
        const notification =
            achRes.unlockedTitle ?? (newlyAddedCount > 0 ? 'Получена новая улика в инвентарь' : null);

        return {
            gameState: updatedState,
            metaMemory: updatedMeta,
            notification,
            glitchBurst: nextScene.sfx === 'glitch'
        };
    }

    private async applyMetaEffects(
        scene: SceneNode,
        meta: IMetaMemoryState,
        username: string
    ): Promise<IMetaMemoryState> {
        let nextMeta: IMetaMemoryState = {
            ...meta,
            actReached: Math.max(meta.actReached, scene.act) as 0 | 1 | 2
        };
        if (scene.metaDirective && scene.metaDirective !== 'NONE') {
            const directiveResult = await this.metaDirector.executeDirective(
                scene.metaDirective,
                username,
                nextMeta
            );
            if (scene.metaDirective === 'RESET_WORKSPACE') {
                nextMeta = {
                    ...nextMeta,
                    actReached: 0,
                    kirDeleted: false,
                    miraDeletedByPlayer: false,
                    likaDeleted: false,
                    likaCorrupted: false
                };
            } else {
                nextMeta = {
                    ...nextMeta,
                    kirDeleted: nextMeta.kirDeleted || directiveResult.kirDeleted,
                    miraDeletedByPlayer:
                        nextMeta.miraDeletedByPlayer || directiveResult.miraDeletedByPlayer,
                    actReached: Math.max(nextMeta.actReached, directiveResult.actReached) as 0 | 1 | 2
                };
            }
        }
        return nextMeta;
    }

    private mergeSceneIntoState(
        scene: SceneNode,
        state: IGameState,
        meta: IMetaMemoryState
    ): IGameState {
        let baseEvidenceIds = state.evidenceIds;
        if (scene.act === 1 && state.act === 0 && !scene.id.startsWith('ep0_')) {
            baseEvidenceIds = [];
        } else if (scene.act === 2 && state.act !== 2 && !scene.id.startsWith('ep0_')) {
            baseEvidenceIds = state.evidenceIds.filter((id) => id === 'ev_kir_note');
        }
        const evidenceIds = [...new Set([...baseEvidenceIds, ...(scene.addEvidenceIds ?? [])])];
        const extraFlags = meta.likaDeleted ? ['lika_deleted_flag'] : [];
        const flags = [...new Set([...state.flags, ...extraFlags, ...(scene.setFlags ?? [])])];
        const entryText = resolveSceneRawText(scene, meta, flags);
        const speakerLabel = scene.speakerNameOverride ?? scene.speakerId;
        const wrongScene =
            scene.kind === 'cross_exam' ? this.scenes.getSceneById(scene.wrongEvidenceNextId) : null;
        const isRetryFromPenalty =
            scene.kind === 'cross_exam' &&
            (state.currentSceneId === scene.wrongEvidenceNextId ||
                wrongScene?.redirectIfFlag?.targetSceneId === state.currentSceneId);
        const isStartingNewCrossExam = scene.kind === 'cross_exam' && !isRetryFromPenalty;
        const restoredStability =
            state.stability <= 0 || scene.act !== state.act || isStartingNewCrossExam
                ? 3
                : state.stability;
        return {
            ...state,
            currentSceneId: scene.id,
            act: scene.act,
            stability: restoredStability,
            evidenceIds,
            flags,
            historyLog: [
                ...state.historyLog.slice(-40),
                { speaker: speakerLabel, text: entryText, act: scene.act }
            ]
        };
    }

    private recordEnding(
        endingTitle: string | undefined,
        meta: IMetaMemoryState,
        markCompleted = false
    ): IMetaMemoryState {
        const nextEndings =
            endingTitle && !meta.unlockedEndings.includes(endingTitle)
                ? [...meta.unlockedEndings, endingTitle]
                : meta.unlockedEndings;
        const nextCompleted = markCompleted ? true : meta.cycleCompleted;
        if (nextEndings === meta.unlockedEndings && nextCompleted === meta.cycleCompleted) {
            return meta;
        }
        const updated: IMetaMemoryState = {
            ...meta,
            unlockedEndings: nextEndings,
            cycleCompleted: nextCompleted
        };
        this.stateRepo.saveMetaMemory(updated);
        return updated;
    }
}
