import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IContradictionEvaluator } from '../../domain/contracts/IContradictionEvaluator';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { AdvanceDialogueUseCase, SceneTransitionResult } from './AdvanceDialogueUseCase';

export class PresentEvidenceUseCase {
    private readonly scenes: ISceneRepository;
    private readonly evaluator: IContradictionEvaluator;
    private readonly advanceUseCase: AdvanceDialogueUseCase;
    private readonly audio: IAudioSynthesizer;

    constructor(
        scenes: ISceneRepository,
        evaluator: IContradictionEvaluator,
        advanceUseCase: AdvanceDialogueUseCase,
        audio: IAudioSynthesizer
    ) {
        this.scenes = scenes;
        this.evaluator = evaluator;
        this.advanceUseCase = advanceUseCase;
        this.audio = audio;
    }

    public async execute(
        evidenceId: string,
        statementId: string,
        state: IGameState,
        meta: IMetaMemoryState,
        workspaceFiles: readonly MetaFileEntry[],
        username: string
    ): Promise<SceneTransitionResult> {
        const scene = this.scenes.getSceneById(state.currentSceneId);
        if (!scene || scene.kind !== 'cross_exam') {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        const statement = scene.statements.find((item) => item.id === statementId);
        if (!statement) {
            return { gameState: state, metaMemory: meta, notification: null };
        }

        const result = this.evaluator.evaluate(statement, evidenceId, workspaceFiles);
        if (result.matched) {
            this.audio.playSfx('objection');
            const targetId = result.nextSceneId ?? scene.defaultSuccessNextId;
            const solvedState: IGameState = {
                ...state,
                solvedCrossExams: [...new Set([...state.solvedCrossExams, scene.id])]
            };
            const updatedMeta: IMetaMemoryState =
                statement.requiresDeletedFile?.toLowerCase() === 'mira.chr' && !meta.miraDeletedByPlayer
                    ? { ...meta, miraDeletedByPlayer: true }
                    : meta;
            const transition = await this.advanceUseCase.transitionToScene(
                targetId,
                solvedState,
                updatedMeta,
                username
            );
            return {
                ...transition,
                objectionBanner: 'ПРОТИВОРЕЧИЕ ОБНАРУЖЕНО!'
            };
        }

        this.audio.playSfx(result.missingDiskDeletion ? 'glitch' : 'penalty');
        if (result.missingDiskDeletion) {
            const transition = await this.advanceUseCase.transitionToScene(
                scene.wrongEvidenceNextId,
                state,
                meta,
                username
            );
            return {
                ...transition,
                notification: result.feedbackMessage,
                glitchBurst: true
            };
        }

        const isRiggedMetaExam = scene.id === 'act2_05';
        const nextStability = Math.max(0, state.stability - 1);
        const penalizedState: IGameState = {
            ...state,
            stability: nextStability,
            mistakesCount: isRiggedMetaExam
                ? state.mistakesCount ?? 0
                : (state.mistakesCount ?? 0) + 1
        };
        const targetFailScene =
            nextStability <= 0
                ? scene.exhaustedStabilityNextId ?? scene.wrongEvidenceNextId
                : scene.wrongEvidenceNextId;
        const transition = await this.advanceUseCase.transitionToScene(
            targetFailScene,
            penalizedState,
            meta,
            username
        );
        return {
            ...transition,
            notification:
                nextStability <= 0
                    ? 'Доверие исчерпано (0/3)! Допрос провален!'
                    : result.feedbackMessage
        };
    }
}
