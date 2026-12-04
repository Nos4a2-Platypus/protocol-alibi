import type { ISceneRepository } from '../../domain/contracts/ISceneRepository';
import type { IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';
import { ACT_ONE_SCENES } from './ActOneScenes';
import { ACT_TWO_EXTENDED_SCENES } from './ActTwoExtendedScenes';
import { ACT_TWO_META_SCENES } from './ActTwoMetaScenes';
import { BONUS_EPISODE_SCENES } from './BonusEpisodeScenes';
import { INVESTIGATION_SCENES } from './InvestigationScenes';
import { PROLOGUE_SCENES } from './PrologueScenes';

export class SceneRepository implements ISceneRepository {
    private readonly sceneMap: Map<string, SceneNode>;

    constructor() {
        const allScenes: SceneNode[] = [
            ...PROLOGUE_SCENES,
            ...INVESTIGATION_SCENES,
            ...ACT_ONE_SCENES,
            ...ACT_TWO_META_SCENES,
            ...ACT_TWO_EXTENDED_SCENES,
            ...BONUS_EPISODE_SCENES
        ];
        this.sceneMap = new Map(allScenes.map((node) => [node.id, node]));
    }

    public getSceneById(id: string): SceneNode | null {
        return this.sceneMap.get(id) ?? null;
    }

    public getInitialSceneId(meta: IMetaMemoryState): string {
        if (meta.kirDeleted && !meta.miraDeletedByPlayer && !meta.cycleCompleted) {
            return 'act2_01';
        }
        return 'pro_01';
    }
}
