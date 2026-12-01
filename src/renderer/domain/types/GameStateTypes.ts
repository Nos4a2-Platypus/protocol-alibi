import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';

/** Persistent meta-state preserved across restarts and cycle resets. */
export interface IMetaMemoryState {
    cycleCount: number;
    actReached: 0 | 1 | 2;
    kirDeleted: boolean;
    miraDeletedByPlayer: boolean;
    playerInspectedWorkspace: boolean;
    unlockedEndings: string[];
}

/** Active playthrough state for the current cycle. */
export interface IGameState {
    mode: 'menu' | 'playing';
    currentSceneId: string;
    act: 0 | 1 | 2;
    stability: number;
    evidenceIds: string[];
    flags: string[];
    solvedCrossExams: string[];
    historyLog: Array<{ speaker: string; text: string }>;
}

/** Immutable snapshot consumed by the Presentation layer. */
export interface EngineViewSnapshot {
    gameState: IGameState;
    metaMemory: IMetaMemoryState;
    osUsername: string;
    workspacePath: string;
    workspaceFiles: MetaFileEntry[];
    notification: string | null;
    isMuted: boolean;
}