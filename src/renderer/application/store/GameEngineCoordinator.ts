import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { IEvidenceRegistry } from '../../domain/contracts/IEvidenceRegistry';
import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';
import type { EngineViewSnapshot, IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';
import { grantAchievement } from '../services/AchievementService';
import { resolveSceneRawText, type AdvanceDialogueUseCase } from '../usecases/AdvanceDialogueUseCase';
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
    private stopCloseWatcher: (() => void) | null = null;
    private stopMinimizeWatcher: (() => void) | null = null;
    private bannerTimer: number | null = null;
    private burstTimer: number | null = null;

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

    public unlockAudio(): void {
        this.audio.unlock();
        if (this.snapshot.gameState.mode === 'menu') {
            this.playMenuTrack(this.snapshot.metaMemory);
        }
    }

    public async initialize(): Promise<void> {
        const [osUsername, workspacePath, workspaceFiles] = await Promise.all([
            this.ipc.getOsUsername(),
            this.ipc.getWorkspacePath(),
            this.ipc.listWorkspaceFiles()
        ]);
        const metaMemory = this.stateRepo.loadMetaMemory();
        await this.ipc.setWindowTitle(this.resolveMenuWindowTitle(metaMemory));

        this.snapshot = {
            ...this.snapshot,
            metaMemory,
            osUsername,
            workspacePath,
            workspaceFiles
        };
        this.playMenuTrack(metaMemory);
        await this.syncWindowChrome();
        if (this.stopWatcher) {
            this.stopWatcher();
        }
        this.stopWatcher = this.ipc.onWorkspaceChanged((event) => {
            void this.handleWorkspaceEvent(event.files, event.eventType, event.fileName);
        });
        if (this.stopCloseWatcher) {
            this.stopCloseWatcher();
        }
        this.stopCloseWatcher = this.ipc.onCloseIntercepted(() => {
            const res = grantAchievement(this.snapshot.metaMemory, 'disobedient');
            this.stateRepo.saveMetaMemory(res.meta);
            this.snapshot = {
                ...this.snapshot,
                metaMemory: res.meta,
                notification: res.unlockedTitle ?? this.snapshot.notification
            };
            this.emitChange();
        });
        if (this.stopMinimizeWatcher) {
            this.stopMinimizeWatcher();
        }
        this.stopMinimizeWatcher = this.ipc.onMinimizeIntercepted(() => {
            this.snapshot = {
                ...this.snapshot,
                notification: 'Мира: «Не прячь меня в панель задач, ' + this.snapshot.osUsername + '.»'
            };
            this.emitChange();
        });
        this.emitChange();
    }

    public getCurrentScene(): SceneNode | null {
        return this.scenes.getSceneById(this.snapshot.gameState.currentSceneId);
    }

    public getResolvedSceneText(scene: SceneNode): string {
        return resolveSceneRawText(scene, this.snapshot.metaMemory, this.snapshot.gameState.flags);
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
            endingSummary: null,
            notification: resetMeta ? 'Цикл и ./workspace/ восстановлены' : null
        };
        await this.syncWindowChrome();
        this.emitChange();
    }

    public async wipeAllProgress(): Promise<void> {
        this.audio.unlock();
        const freshMeta = await this.startUseCase.wipeAllProgress(this.snapshot.osUsername);
        const files = await this.ipc.listWorkspaceFiles();
        this.snapshot = {
            ...this.snapshot,
            gameState: {
                mode: 'menu',
                currentSceneId: 'pro_01',
                act: 0,
                stability: 3,
                mistakesCount: 0,
                evidenceIds: [],
                flags: [],
                solvedCrossExams: [],
                historyLog: []
            },
            metaMemory: freshMeta,
            workspaceFiles: files,
            endingSummary: null,
            notification: null,
            autoPlay: false
        };
        await this.syncWindowChrome();
        this.emitChange();
    }

    public async startBonusEpisode(): Promise<void> {
        this.audio.unlock();
        const result = await this.startUseCase.startBonusEpisode();
        this.snapshot = {
            ...this.snapshot,
            gameState: result.gameState,
            metaMemory: result.metaMemory,
            endingSummary: null,
            notification: null
        };
        await this.syncWindowChrome();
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
            this.audio.setDistortion(scene.glitchIntensity);
            this.audio.setRainAmbience(scene.background === 'interrogation');
            this.audio.playTrack(scene.music);
            if (scene.windowTitle) {
                await this.ipc.setWindowTitle(scene.windowTitle);
            }
        }
        this.snapshot = { ...this.snapshot, gameState: activeState, endingSummary: null };
        await this.syncWindowChrome();
        this.emitChange();
    }

    public async advanceDialogue(): Promise<void> {
        this.audio.unlock();
        const res = await this.advanceUseCase.execute(
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.osUsername
        );
        await this.applyTransition(
            res.gameState,
            res.metaMemory,
            res.notification,
            res.objectionBanner,
            res.glitchBurst,
            res.completedEndingTitle
        );
    }

    public async selectChoice(choiceId: string): Promise<void> {
        this.audio.unlock();
        const res = await this.choiceUseCase.execute(
            choiceId,
            this.snapshot.gameState,
            this.snapshot.metaMemory,
            this.snapshot.osUsername
        );
        await this.applyTransition(
            res.gameState,
            res.metaMemory,
            res.notification,
            res.objectionBanner,
            res.glitchBurst,
            res.completedEndingTitle
        );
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
        await this.applyTransition(
            res.gameState,
            res.metaMemory,
            res.notification,
            res.objectionBanner,
            res.glitchBurst,
            res.completedEndingTitle
        );
    }

    public addFlag(flag: string): void {
        if (this.snapshot.gameState.flags.includes(flag)) {
            return;
        }
        const nextState: IGameState = {
            ...this.snapshot.gameState,
            flags: [...this.snapshot.gameState.flags, flag]
        };
        if (!nextState.currentSceneId.startsWith('ep0_')) {
            this.stateRepo.saveGameState(nextState);
        }
        this.snapshot = { ...this.snapshot, gameState: nextState };
        this.emitChange();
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

    public setVolume(volume: number): void {
        this.audio.unlock();
        const clamped = Math.max(0, Math.min(1, volume));
        this.audio.setVolume(clamped);
        this.snapshot = { ...this.snapshot, volume: clamped };
        this.emitChange();
    }

    public setTextSpeed(textSpeedMs: number): void {
        this.snapshot = { ...this.snapshot, textSpeedMs };
        this.emitChange();
    }

    public toggleAutoPlay(): void {
        this.snapshot = { ...this.snapshot, autoPlay: !this.snapshot.autoPlay };
        this.emitChange();
    }

    public returnToMenu(): void {
        const meta = this.snapshot.metaMemory;
        this.audio.setRainAmbience(false);
        this.audio.setHeartbeat(false);
        this.playMenuTrack(meta);
        void this.ipc.setWindowTitle(this.resolveMenuWindowTitle(meta));
        this.snapshot = {
            ...this.snapshot,
            autoPlay: false,
            endingSummary: null,
            gameState: { ...this.snapshot.gameState, mode: 'menu' }
        };
        void this.syncWindowChrome();
        this.emitChange();
    }

    public showTempToast(message: string): void {
        this.snapshot = { ...this.snapshot, notification: message };
        this.emitChange();
    }

    public resumeMenuAudio(): void {
        if (this.snapshot.gameState.mode === 'menu') {
            this.playMenuTrack(this.snapshot.metaMemory);
        }
    }

    public dismissNotification(): void {
        this.snapshot = { ...this.snapshot, notification: null };
        this.emitChange();
    }

    public dismissEndingSummary(): void {
        this.snapshot = { ...this.snapshot, endingSummary: null };
        this.resumeMenuAudio();
        this.emitChange();
    }

    private playMenuTrack(meta: IMetaMemoryState): void {
        const menuTrack = meta.kirDeleted ? 'distorted_menu' : 'menu_calm';
        this.audio.setDistortion(meta.kirDeleted ? 0.35 : 0);
        this.audio.playTrack(menuTrack);
    }

    private resolveMenuWindowTitle(meta: IMetaMemoryState): string {
        if (meta.kirDeleted && !meta.miraDeletedByPlayer && !meta.cycleCompleted) {
            return 'Протокол: [ТОЛЬКО_МЫ]';
        }
        if (meta.kirDeleted) {
            return 'Протокол: [ПУСТОЙ_КЛУБ]';
        }
        return 'Клуб детективных историй «Алиби»';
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
        this.triggerObjectionBanner(res.objectionBanner);
        if (res.glitchBurst) {
            this.triggerRgbBurst();
        }
        await this.syncWindowChrome();
        this.emitChange();
    }

    private async applyTransition(
        gameState: IGameState,
        metaMemory: IMetaMemoryState,
        notification: string | null,
        objectionBanner?: string | null,
        glitchBurst?: boolean,
        completedEndingTitle?: string
    ): Promise<void> {
        const files = await this.ipc.listWorkspaceFiles();
        if (gameState.mode === 'menu') {
            this.audio.setRainAmbience(false);
            this.audio.setHeartbeat(false);
            this.playMenuTrack(metaMemory);
            await this.ipc.setWindowTitle(this.resolveMenuWindowTitle(metaMemory));
        }
        const endingSummary = completedEndingTitle
            ? {
                  endingTitle: completedEndingTitle,
                  evidenceCount: gameState.evidenceIds.length,
                  mistakesCount: gameState.mistakesCount ?? 0,
                  flags: [...gameState.flags],
                  meta: metaMemory
              }
            : null;
        this.snapshot = {
            ...this.snapshot,
            gameState,
            metaMemory,
            workspaceFiles: files,
            notification,
            endingSummary,
            autoPlay: gameState.mode === 'menu' ? false : this.snapshot.autoPlay
        };
        this.triggerObjectionBanner(objectionBanner);
        if (glitchBurst) {
            this.triggerRgbBurst();
        }
        await this.syncWindowChrome();
        this.emitChange();
    }

    private triggerObjectionBanner(text?: string | null): void {
        if (!text) {
            return;
        }
        if (this.bannerTimer !== null) {
            window.clearTimeout(this.bannerTimer);
        }
        this.snapshot = { ...this.snapshot, objectionBanner: text };
        this.bannerTimer = window.setTimeout(() => {
            this.bannerTimer = null;
            this.snapshot = { ...this.snapshot, objectionBanner: null };
            this.emitChange();
        }, 1500);
    }

    private triggerRgbBurst(): void {
        if (this.burstTimer !== null) {
            window.clearTimeout(this.burstTimer);
        }
        this.snapshot = { ...this.snapshot, rgbBurstActive: true };
        this.burstTimer = window.setTimeout(() => {
            this.burstTimer = null;
            this.snapshot = { ...this.snapshot, rgbBurstActive: false };
            this.emitChange();
        }, 180);
    }

    private async syncWindowChrome(): Promise<void> {
        const isBonus = this.snapshot.gameState.currentSceneId.startsWith('ep0_');
        const shouldGuard =
            !isBonus &&
            this.snapshot.gameState.mode === 'playing' &&
            this.snapshot.metaMemory.kirDeleted &&
            !this.snapshot.metaMemory.miraDeletedByPlayer;
        const isCorruptedIcon = !isBonus && this.snapshot.metaMemory.kirDeleted;
        await Promise.all([
            this.ipc.setCloseGuard(shouldGuard),
            this.ipc.setCorruptedWindowState(isCorruptedIcon)
        ]);
    }

    private buildInitialSnapshot(): EngineViewSnapshot {
        const metaMemory = this.stateRepo.loadMetaMemory();
        return {
            gameState: {
                mode: 'menu',
                currentSceneId: this.scenes.getInitialSceneId(metaMemory),
                act: metaMemory.kirDeleted ? 2 : 0,
                stability: 3,
                mistakesCount: 0,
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
            objectionBanner: null,
            endingSummary: null,
            rgbBurstActive: false,
            isMuted: false,
            volume: 0.8,
            textSpeedMs: 18,
            autoPlay: false
        };
    }

    private isResumableSave(saved: IGameState | null): boolean {
        if (!saved || saved.stability <= 0) {
            return false;
        }
        if (
            saved.currentSceneId.startsWith('ce_gameover') ||
            saved.currentSceneId === 'end_gameover_abort' ||
            saved.currentSceneId.startsWith('ep0_')
        ) {
            return false;
        }
        const scene = this.scenes.getSceneById(saved.currentSceneId);
        if (!scene) {
            return false;
        }
        if (scene.kind === 'dialogue' && scene.isEnding) {
            return false;
        }
        return true;
    }

    private emitChange(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }
}
