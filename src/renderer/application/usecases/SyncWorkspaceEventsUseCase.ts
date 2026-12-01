import type { WorkspaceWatchEvent } from '../../../shared/dto/MetaFileDto';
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
        const hasMira = event.files.some((file) => file.name.toLowerCase() === 'mira.chr');
        const inActTwoBreakWindow =
            state.mode === 'playing' &&
            (state.currentSceneId === 'act2_04' || state.currentSceneId === 'act2_05');

        if (inActTwoBreakWindow && !hasMira && !updatedMeta.miraDeletedByPlayer) {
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
                notification: 'ОБНАРУЖЕНО ВНЕШНЕЕ УДАЛЕНИЕ mira.chr ИЗ ./workspace/!'
            };
        }

        this.stateRepo.saveMetaMemory(updatedMeta);
        return {
            gameState: state,
            metaMemory: updatedMeta,
            notification: `Обнаружено изменение ./workspace/${event.fileName}`
        };
    }
}