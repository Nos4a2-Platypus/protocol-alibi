import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IMetaDirector } from '../../domain/contracts/IMetaDirector';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import { resolveSceneRawText } from './AdvanceDialogueUseCase';

export interface StartCycleResult {
    gameState: IGameState;
    metaMemory: IMetaMemoryState;
}

export class StartNewCycleUseCase {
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

    public async execute(username: string, resetMeta: boolean): Promise<StartCycleResult> {
        let meta = resetMeta ? this.stateRepo.resetMetaMemory(true) : this.stateRepo.loadMetaMemory();
        const initialSceneId = this.scenes.getInitialSceneId(meta);
        const startingFreshPrologue = resetMeta || initialSceneId === 'pro_01';

        if (startingFreshPrologue) {
            await this.metaDirector.resetWorkspace(username);
            meta = {
                ...meta,
                cycleCount: resetMeta ? meta.cycleCount : meta.cycleCount + 1,
                kirDeleted: false,
                miraDeletedByPlayer: false,
                kirSavedByPlayer: false,
                likaDeleted: false,
                likaCorrupted: false,
                cycleCompleted: false
            };
            if (
                !resetMeta &&
                meta.unlockedEndings.includes('Концовка В (Секретная): Сохранённый свидетель')
            ) {
                await this.ipc.writeWorkspaceFile(
                    'kir_bookmark.txt',
                    'Привет, ' + username + '! Закладка из прошлого цикла. Спасибо, что сохранил меня. — Кир'
                );
            }
        } else {
            meta = { ...meta, cycleCount: meta.cycleCount + 1 };
        }
        this.stateRepo.saveMetaMemory(meta);

        const scene = this.scenes.getSceneById(initialSceneId);
        const initialEvidence = initialSceneId === 'act2_01' ? ['ev_kir_note'] : [];
        const initialFlags = meta.likaDeleted ? ['lika_deleted_flag'] : [];
        const initialHistory = scene
            ? [
                  {
                      speaker: scene.speakerNameOverride ?? scene.speakerId,
                      text: resolveSceneRawText(scene, meta, initialFlags),
                      act: scene.act
                  }
              ]
            : [];

        const gameState: IGameState = {
            mode: 'playing',
            currentSceneId: initialSceneId,
            act: scene ? scene.act : 0,
            stability: 3,
            mistakesCount: 0,
            evidenceIds: initialEvidence,
            flags: initialFlags,
            solvedCrossExams: [],
            historyLog: initialHistory
        };
        this.stateRepo.saveGameState(gameState);

        if (scene) {
            this.audio.setDistortion(scene.glitchIntensity);
            this.audio.setRainAmbience(scene.background === 'interrogation');
            this.audio.playTrack(scene.music);
            if (scene.windowTitle) {
                await this.ipc.setWindowTitle(scene.windowTitle);
            }
        }
        return { gameState, metaMemory: meta };
    }

    public async wipeAllProgress(username: string): Promise<IMetaMemoryState> {
        const freshMeta = this.stateRepo.resetMetaMemory(false);
        await this.metaDirector.resetWorkspace(username);
        this.audio.setDistortion(0);
        this.audio.setRainAmbience(false);
        this.audio.setHeartbeat(false);
        this.audio.playTrack('menu_calm');
        await this.ipc.setWindowTitle('Клуб детективных историй «Алиби»');
        return freshMeta;
    }

    public async startBonusEpisode(): Promise<StartCycleResult> {
        const meta = this.stateRepo.loadMetaMemory();
        const scene = this.scenes.getSceneById('ep0_01');
        const gameState: IGameState = {
            mode: 'playing',
            currentSceneId: 'ep0_01',
            act: 0,
            stability: 3,
            mistakesCount: 0,
            evidenceIds: [],
            flags: [],
            solvedCrossExams: [],
            historyLog: scene
                ? [
                      {
                          speaker: scene.speakerNameOverride ?? scene.speakerId,
                          text: resolveSceneRawText(scene, meta, []),
                          act: 0
                      }
                  ]
                : []
        };
        if (scene) {
            this.audio.setDistortion(scene.glitchIntensity);
            this.audio.setRainAmbience(false);
            this.audio.playTrack(scene.music);
            if (scene.windowTitle) {
                await this.ipc.setWindowTitle(scene.windowTitle);
            }
        }
        return { gameState, metaMemory: meta };
    }
}
