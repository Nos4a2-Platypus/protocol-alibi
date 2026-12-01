import type { IMetaMemoryState } from '../types/GameStateTypes';
import type { MetaDirectiveType } from '../types/SceneTypes';

/** Orchestrates 4th-wall breaks, OS alerts, and ./workspace/ file mutations. */
export interface IMetaDirector {
    /** Executes a scenario meta-directive and returns updated meta-memory. */
    executeDirective(
        directive: MetaDirectiveType,
        username: string,
        meta: IMetaMemoryState
    ): Promise<IMetaMemoryState>;
    /** Seeds ./workspace/ with initial character files and club rules. */
    initializeWorkspace(username: string): Promise<void>;
    /** Restores ./workspace/ back to pristine Prologue files. */
    resetWorkspace(username: string): Promise<void>;
}