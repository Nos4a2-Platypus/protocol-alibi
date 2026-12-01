import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IMetaDirector } from '../../domain/contracts/IMetaDirector';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';

export interface SceneTransitionResult {
    gameState: IGameState;
    metaMemory: IMetaMemoryState;
    notification: string | null;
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
            const endedMeta = this.recordEnding(currentScene.endingTitle, currentMeta);
            this.stateRepo.clearGameState();
            return {
                gameState: { ...currentState, mode: 'menu' },
                metaMemory: endedMeta,
                notification: null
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
        const nextScene = this.scenes.getSceneById(targetSceneId);
        if (!nextScene) {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        const updatedMeta = await this.applyMetaEffects(nextScene, meta, username);
        const updatedState = this.mergeSceneIntoState(nextScene, state);
        this.audio.playTrack(nextScene.music);
        if (nextScene.sfx) {
            this.audio.playSfx(nextScene.sfx);
        }
        if (nextScene.windowTitle) {
            await this.ipc.setWindowTitle(nextScene.windowTitle);
        }
        const isFailureScreen =
            nextScene.id.startsWith('ce_gameover') || nextScene.id === 'end_gameover_abort';
        if (isFailureScreen) {
            this.stateRepo.clearGameState();
        } else {
            this.stateRepo.saveGameState(updatedState);
        }
        this.stateRepo.saveMetaMemory(updatedMeta);
        const newlyAddedCount = updatedState.evidenceIds.length - state.evidenceIds.length;
        return {
            gameState: updatedState,
            metaMemory: updatedMeta,
            notification: newlyAddedCount > 0 ? 'Получена новая улика в инвентарь' : null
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
                    miraDeletedByPlayer: false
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

    private mergeSceneIntoState(scene: SceneNode, state: IGameState): IGameState {
        const evidenceIds = [...new Set([...state.evidenceIds, ...(scene.addEvidenceIds ?? [])])];
        const flags = [...new Set([...state.flags, ...(scene.setFlags ?? [])])];
        const entryText =
            scene.kind === 'dialogue'
                ? scene.text
                : scene.kind === 'choice'
                ? scene.promptText
                : scene.introText;
        const speakerLabel = scene.speakerNameOverride ?? scene.speakerId;
        const isRetryFromPenalty =
            scene.kind === 'cross_exam' && state.currentSceneId === scene.wrongEvidenceNextId;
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
            historyLog: [...state.historyLog.slice(-30), { speaker: speakerLabel, text: entryText }]
        };
    }

    private recordEnding(endingTitle: string | undefined, meta: IMetaMemoryState): IMetaMemoryState {
        if (!endingTitle || meta.unlockedEndings.includes(endingTitle)) {
            return meta;
        }
        const updated = { ...meta, unlockedEndings: [...meta.unlockedEndings, endingTitle] };
        this.stateRepo.saveMetaMemory(updated);
        return updated;
    }
}