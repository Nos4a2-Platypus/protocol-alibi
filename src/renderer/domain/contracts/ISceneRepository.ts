import type { IMetaMemoryState } from '../types/GameStateTypes';
import type { SceneNode } from '../types/SceneTypes';

/** Contract providing scenario nodes and entry points based on meta-memory. */
export interface ISceneRepository {
    /** @returns SceneNode matching id or null if missing. */
    getSceneById(id: string): SceneNode | null;
    /** @returns Entry scene id accounting for Act 2 lockouts or fresh starts. */
    getInitialSceneId(meta: IMetaMemoryState): string;
}