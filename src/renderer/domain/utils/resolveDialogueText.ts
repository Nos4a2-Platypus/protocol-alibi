import type { IMetaMemoryState } from '../types/GameStateTypes';
import type { DialogueSceneNode } from '../types/SceneTypes';

export function resolveDialogueText(
    node: DialogueSceneNode,
    flags: readonly string[],
    meta: IMetaMemoryState
): string {
    if (node.metaOverrides) {
        for (const variant of node.metaOverrides) {
            const matchesCycle = variant.minCycle === undefined || meta.cycleCount >= variant.minCycle;
            const matchesEnding =
                variant.requiredEnding === undefined || meta.unlockedEndings.includes(variant.requiredEnding);
            const matchesFlag = variant.requiredFlag === undefined || flags.includes(variant.requiredFlag);
            if (matchesCycle && matchesEnding && matchesFlag) {
                return variant.text;
            }
        }
    }
    return node.text;
}