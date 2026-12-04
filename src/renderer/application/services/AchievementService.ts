import { ALL_ACHIEVEMENTS } from '../../domain/types/AchievementTypes';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { SceneNode } from '../../domain/types/SceneTypes';

const ALL_HOTSPOT_FLAGS = [
    'pro_inspected_board',
    'pro_inspected_window',
    'pro_inspected_desk',
    'a1_found_watch',
    'a1_found_chalk',
    'a1_found_window',
    'a1_found_script',
    'a2_found_clock',
    'a2_found_mirror',
    'a2_found_chair'
];

export function grantAchievement(
    meta: IMetaMemoryState,
    id: string
): { meta: IMetaMemoryState; unlockedTitle: string | null } {
    const existing = meta.unlockedAchievements ?? [];
    if (existing.includes(id)) {
        return { meta, unlockedTitle: null };
    }
    const def = ALL_ACHIEVEMENTS.find((item) => item.id === id);
    const nextMeta: IMetaMemoryState = {
        ...meta,
        unlockedAchievements: [...existing, id]
    };
    return {
        meta: nextMeta,
        unlockedTitle: def ? 'Достижение открыто: ' + def.title : null
    };
}

export function evaluateAchievementsOnScene(
    scene: SceneNode,
    state: IGameState,
    meta: IMetaMemoryState
): { meta: IMetaMemoryState; unlockedTitle: string | null } {
    let current = meta;
    let latestTitle: string | null = null;

    const unlock = (id: string) => {
        const res = grantAchievement(current, id);
        current = res.meta;
        if (res.unlockedTitle) {
            latestTitle = res.unlockedTitle;
        }
    };

    const hour = new Date().getHours();
    if (scene.act === 2 && !scene.id.startsWith('ep0_') && hour >= 0 && hour < 5) {
        unlock('midnight_arbiter');
    }
    if (ALL_HOTSPOT_FLAGS.every((flag) => state.flags.includes(flag))) {
        unlock('attentive_reader');
    }
    if (state.flags.includes('kir_pressed_time') && state.solvedCrossExams.includes('act2_accuse_ce')) {
        unlock('press_master');
    }
    if (scene.id === 'act2_edit_break' || scene.id === 'act2_true_break') {
        unlock('self_taught_hacker');
    }
    if (scene.id === 'end_secret_kir') {
        unlock('keeper');
    }
    if (scene.id === 'end_silent_duet') {
        unlock('silent_duet_ach');
    }
    if (scene.id === 'ep0_10') {
        unlock('memory_zero');
    }
    if (scene.kind === 'dialogue' && scene.isEnding && (state.mistakesCount ?? 0) === 0) {
        unlock('clean_logic');
    }

    return { meta: current, unlockedTitle: latestTitle };
}
