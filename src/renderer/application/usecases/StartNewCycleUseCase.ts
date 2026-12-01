import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IMetaDirector } from '../../domain/contracts/IMetaDirector';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';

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
        let meta = resetMeta ? this.stateRepo.resetMetaMemory() : this.stateRepo.loadMetaMemory();
        const initialSceneId = this.scenes.getInitialSceneId(meta);
        const startingFreshPrologue = resetMeta || initialSceneId === 'pro_01';

        if (startingFreshPrologue) {
            await this.metaDirector.resetWorkspace(username);
            meta = {
                ...meta,
                cycleCount: resetMeta ? 0 : meta.cycleCount + 1,
                kirDeleted: false,
                miraDeletedByPlayer: false
            };
        } else {
            meta = { ...meta, cycleCount: meta.cycleCount + 1 };
        }
        this.stateRepo.saveMetaMemory(meta);

        const scene = this.scenes.getSceneById(initialSceneId);
        const initialEvidence = initialSceneId === 'act2_01' ? ['ev_kir_note'] : [];
        const gameState: IGameState = {
            mode: 'playing',
            currentSceneId: initialSceneId,
            act: scene ? scene.act : 0,
            stability: 3,
            evidenceIds: initialEvidence,
            flags: [],
            solvedCrossExams: [],
            historyLog: []
        };
        this.stateRepo.saveGameState(gameState);

        if (scene) {
            this.audio.playTrack(scene.music);
            if (scene.windowTitle) {
                await this.ipc.setWindowTitle(scene.windowTitle);
            }
        }
        return { gameState, metaMemory: meta };
    }
}