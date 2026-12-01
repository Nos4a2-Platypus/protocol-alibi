import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IEvidenceRegistry } from '../../domain/contracts/IEvidenceRegistry';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';
import type { EngineViewSnapshot, IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';
import type { AdvanceDialogueUseCase } from '../usecases/AdvanceDialogueUseCase';
import type { MakeChoiceUseCase } from '../usecases/MakeChoiceUseCase';
import type { PresentEvidenceUseCase } from '../usecases/PresentEvidenceUseCase';
import type { StartNewCycleUseCase } from '../usecases/StartNewCycleUseCase';
import type { SyncWorkspaceEventsUseCase } from '../usecases/SyncWorkspaceEventsUseCase';

export class GameEngineCoordinator {
    private readonly scenes: ISceneRepository;
    private readonly evidenceRegistry: IEvidenceRegistry;
    private readonly stateRepo: IGameStateRepository;
    private readonly audio: IAudioSynthesizer;
    private readonly ipc: IIpcBridge;
    private readonly startUseCase: StartNewCycleUseCase;
    private readonly advanceUseCase: AdvanceDialogueUseCase;
    private readonly choiceUseCase: MakeChoiceUseCase;
    private readonly evidenceUseCase: PresentEvidenceUseCase;
    private readonly syncWorkspaceUseCase: SyncWorkspaceEventsUseCase;

    private readonly listeners = new Set<() => void>();
    private snapshot: EngineViewSnapshot;
    private stopWatcher: (() => void) | null = null;

    constructor(deps: {
        scenes: ISceneRepository;
        evidenceRegistry: IEvidenceRegistry;
        stateRepo: IGameStateRepository;
        audio: IAudioSynthesizer;
        ipc: IIpcBridge;
        startUseCase: StartNewCycleUseCase;
        advanceUseCase: AdvanceDialogueUseCase;
        choiceUseCase: MakeChoiceUseCase;
        evidenceUseCase: PresentEvidenceUseCase;
        syncWorkspaceUseCase: SyncWorkspaceEventsUseCase;
    }) {
        this.scenes = deps.scenes;
        this.evidenceRegistry = deps.evidenceRegistry;
        this.stateRepo = deps.stateRepo;
        this.audio = deps.audio;
        this.ipc = deps.ipc;
        this.startUseCase = deps.startUseCase;
        this.advanceUseCase = deps.advanceUseCase;
        this.choiceUseCase = deps.choiceUseCase;
        this.evidenceUseCase = deps.evidenceUseCase;
        this.syncWorkspaceUseCase = deps.syncWorkspaceUseCase;
        this.snapshot = this.buildInitialSnapshot();
    }

    public subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    public getSnapshot = (): EngineViewSnapshot => this.snapshot;

    public async initialize(): Promise<void> {
        const [osUsername, workspacePath, workspaceFiles] = await Promise.all([
            this.ipc.getOsUsername(),
            this.ipc.getWorkspacePath(),
            this.ipc.listWorkspaceFiles()
        ]);
        const metaMemory = this.stateRepo.loadMetaMemory();
        const title = metaMemory.kirDeleted
            ? 'Протокол: [ТОЛЬКО_МЫ]'
            : 'Клуб детективных историй «Алиби»';
        await this.ipc.setWindowTitle(title);

        this.snapshot = {
            ...this.snapshot,
            metaMemory,
            osUsername,
            workspacePath,
            workspaceFiles
        };
        if (this.stopWatcher) {
            this.stopWatcher();
        }
        this.stopWatcher = this.ipc.onWorkspaceChanged((event) => {
            void this.handleWorkspaceEvent(event.files, event.eventType, event.fileName);
        });
        this.emitChange();
    }

    public getCurrentScene(): SceneNode | null {
        return this.scenes.getSceneById(this.snapshot.gameState.currentSceneId);
    }

    public getOwnedEvidence(): IEvidenceItem[] {
        return this.evidenceRegistry.getByIds(this.snapshot.gameState.evidenceIds);
    }

    public hasSavedGame(): boolean {
        const saved = this.stateRepo.loadGameState();
        return this.isResumableSave(saved);
    }

    public async startNewCycle(resetMeta = false): Promise<void> {
        this.audio.unlock();
        const result = await this.startUseCase.execute(this.snapshot.osUsername, resetMeta);
        const files = await this.ipc.listWorkspaceFiles();
        this.snapshot = {
            ...this.snapshot,
            gameState: result.gameState,
            metaMemory: result.metaMemory,
            workspaceFiles: files,
            notification: resetMeta ? 'Цикл и ./workspace/ восстановлены' : null
        };
        this.emitChange();
    }

    public async continueCycle(): Promise<void> {
        this.audio.unlock();
        const saved = this.stateRepo.loadGameState();
        if (!saved || !this.isResumableSave(saved)) {
            this.stateRepo.clearGameState();
            await this.startNewCycle(false);
            return;
        }
        const activeState: IGameState = { ...saved, mode: 'playing' };
        const scene = this.scenes.getSceneById(activeState.currentSceneId);
        if (scene) {
            this.audio.playTrack(scene.music);
        }
        this.snapshot = { ...this.snapshot, gameState: activeState };
        this.emitChange();
    }

    public async advanceDialogue(): Promise<void> {
        this.audio.unlock();
        const res = await this.advanceUseCase.execute(
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.osUsername
        );
        await this.applyTransition(res.gameState, res.metaMemory, res.notification);
    }

    public async selectChoice(choiceId: string): Promise<void> {
        this.audio.unlock();
        const res = await this.choiceUseCase.execute(
            choiceId,
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.osUsername
        );
        await this.applyTransition(res.gameState, res.metaMemory, res.notification);
    }

    public async presentEvidence(evidenceId: string, statementId: string): Promise<void> {
        this.audio.unlock();
        const res = await this.evidenceUseCase.execute(
            evidenceId,
            statementId,
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.workspaceFiles,
            this.snapshot.osUsername
        );
        await this.applyTransition(res.gameState, res.metaMemory, res.notification);
    }

    public async openWorkspaceFolder(): Promise<void> {
        await this.ipc.openWorkspaceFolder();
    }

    public async refreshWorkspace(): Promise<void> {
        const files = await this.ipc.listWorkspaceFiles();
        await this.handleWorkspaceEvent(files, 'sync', 'workspace');
    }

    public toggleMute(): void {
        this.audio.unlock();
        const nextMuted = !this.audio.isMuted();
        this.audio.setMuted(nextMuted);
        this.snapshot = { ...this.snapshot, isMuted: nextMuted };
        this.emitChange();
    }

    public returnToMenu(): void {
        const menuTrack = this.snapshot.metaMemory.kirDeleted ? 'distorted_menu' : 'cozy_club';
        this.audio.playTrack(menuTrack);
        this.snapshot = {
            ...this.snapshot,
            gameState: { ...this.snapshot.gameState, mode: 'menu' }
        };
        this.emitChange();
    }

    public dismissNotification(): void {
        this.snapshot = { ...this.snapshot, notification: null };
        this.emitChange();
    }

    private async handleWorkspaceEvent(
        files: MetaFileEntry[],
        eventType: 'rename' | 'change' | 'sync',
        fileName: string
    ): Promise<void> {
        const res = await this.syncWorkspaceUseCase.execute(
            { eventType, fileName, files },
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.osUsername
        );
        this.snapshot = {
            ...this.snapshot,
            workspaceFiles: files,
            gameState: res.gameState,
            metaMemory: res.metaMemory,
            notification: res.notification
        };
        this.emitChange();
    }

    private async applyTransition(
        gameState: IGameState,
        metaMemory: IMetaMemoryState,
        notification: string | null
    ): Promise<void> {
        const files = await this.ipc.listWorkspaceFiles();
        if (gameState.mode === 'menu') {
            this.audio.playTrack(metaMemory.kirDeleted ? 'distorted_menu' : 'cozy_club');
        }
        this.snapshot = {
            ...this.snapshot,
            gameState,
            metaMemory,
            workspaceFiles: files,
            notification
        };
        this.emitChange();
    }

    private buildInitialSnapshot(): EngineViewSnapshot {
        const metaMemory = this.stateRepo.loadMetaMemory();
        return {
            gameState: {
                mode: 'menu',
                currentSceneId: this.scenes.getInitialSceneId(metaMemory),
                act: metaMemory.kirDeleted ? 2 : 0,
                stability: 3,
                evidenceIds: [],
                flags: [],
                solvedCrossExams: [],
                historyLog: []
            },
            metaMemory,
            osUsername: 'Арбитр',
            workspacePath: './workspace',
            workspaceFiles: [],
            notification: null,
            isMuted: false
        };
    }

    private isResumableSave(saved: IGameState | null): boolean {
        if (!saved) {
            return false;
        }
        return (
            saved.stability > 0 &&
            !saved.currentSceneId.startsWith('ce_gameover') &&
            saved.currentSceneId !== 'end_gameover_abort'
        );
    }

    private emitChange(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }
}