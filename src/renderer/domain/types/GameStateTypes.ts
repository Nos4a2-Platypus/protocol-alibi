import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';

export interface IMetaMemoryState {
    cycleCount: number;
    actReached: 0 | 1 | 2;
    kirDeleted: boolean;
    miraDeletedByPlayer: boolean;
    kirSavedByPlayer?: boolean;
    likaDeleted?: boolean;
    likaCorrupted?: boolean;
    cycleCompleted?: boolean;
    playerInspectedWorkspace: boolean;
    unlockedEndings: string[];
    unlockedAchievements?: string[];
}

export interface HistoryLogEntry {
    speaker: string;
    text: string;
    act?: 0 | 1 | 2;
}

export interface EndingSummary {
    endingTitle: string;
    evidenceCount: number;
    mistakesCount: number;
    flags: string[];
    meta: IMetaMemoryState;
}

export interface IGameState {
    mode: 'menu' | 'playing';
    currentSceneId: string;
    act: 0 | 1 | 2;
    stability: number;
    mistakesCount?: number;
    evidenceIds: string[];
    flags: string[];
    solvedCrossExams: string[];
    historyLog: HistoryLogEntry[];
}

export interface EngineViewSnapshot {
    gameState: IGameState;
    metaMemory: IMetaMemoryState;
    osUsername: string;
    workspacePath: string;
    workspaceFiles: MetaFileEntry[];
    notification: string | null;
    objectionBanner: string | null;
    endingSummary: EndingSummary | null;
    rgbBurstActive: boolean;
    isMuted: boolean;
    volume: number;
    textSpeedMs: number;
    autoPlay: boolean;
}
