import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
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
        if (!scene || scene.kind !== 'choice') {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        const choice = scene.choices.find(
            (item) =>
                item.id === choiceId &&
                (!item.requiredFlag || state.flags.includes(item.requiredFlag))
        );
        if (!choice) {
            return { gameState: state, metaMemory: meta, notification: null };
        }
        this.audio.playSfx('select');
        return this.advanceUseCase.transitionToScene(choice.nextSceneId, state, meta, username);
    }
}