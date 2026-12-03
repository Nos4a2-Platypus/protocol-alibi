import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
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
