import type { IGameState, IMetaMemoryState } from '../types/GameStateTypes';

/** Persistence contract for cycle save data and cross-cycle meta-memory. */
export interface IGameStateRepository {
    /** @returns Saved active cycle state or null if no save exists. */
    loadGameState(): IGameState | null;
    /** Persists current playthrough state. */
    saveGameState(state: IGameState): void;
    /** Removes active cycle save data without erasing meta-memory. */
    clearGameState(): void;
    /** @returns Persistent meta-memory state (creates default if absent). */
    loadMetaMemory(): IMetaMemoryState;
    /** Persists cross-cycle meta-memory state. */
    saveMetaMemory(meta: IMetaMemoryState): void;
    /** Resets meta-memory back to pristine Act 0 state (optionally preserving unlocked collection). */
    resetMetaMemory(preserveCollection?: boolean): IMetaMemoryState;
}