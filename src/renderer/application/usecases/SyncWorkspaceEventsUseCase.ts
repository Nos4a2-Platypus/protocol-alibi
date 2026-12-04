import type { WorkspaceWatchEvent } from '../../../shared/dto/MetaFileDto';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import { grantAchievement } from '../services/AchievementService';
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
                notification:
                    transition.notification ?? 'ОБНАРУЖЕНО ВОССТАНОВЛЕНИЕ kir.chr В ./workspace/!'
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
        if (isActTwoActive && !miraFile && !updatedMeta.miraDeletedByPlayer) {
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
                notification:
                    transition.notification ?? 'ОБНАРУЖЕНО ВНЕШНЕЕ УДАЛЕНИЕ mira.chr ИЗ ./workspace/!'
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
                    notification:
                        transition.notification ?? 'ОБНАРУЖЕНА ПРАВКА mira.chr В ./workspace/!'
                };
            }
        }

        const rulesFile = event.files.find((file) => file.name.toLowerCase() === 'club_rules.txt');
        if (isActTwoActive && rulesFile && rulesFile.content.toUpperCase().includes('404-АЛИБИ')) {
            this.audio.playSfx('objection');
            const transition = await this.advanceUseCase.transitionToScene(
                'act2_soft_break',
                state,
                updatedMeta,
                username
            );
            const achRes = grantAchievement(transition.metaMemory, 'self_taught_hacker');
            if (achRes.unlockedTitle) {
                this.stateRepo.saveMetaMemory(achRes.meta);
            }
            return {
                ...transition,
                metaMemory: achRes.meta,
                objectionBanner: 'КОД 404-АЛИБИ ПРИНЯТ!',
                notification:
                    achRes.unlockedTitle ??
                    transition.notification ??
                    'КОД 404-АЛИБИ ВПИСАН В УСТАВ КЛУБА!'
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
