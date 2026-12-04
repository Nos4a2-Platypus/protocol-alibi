import type { IGameStateRepository } from '../../domain/contracts/IGameStateRepository';
import type { IGameState, IMetaMemoryState } from '../../domain/types/GameStateTypes';

const SAVE_KEY = 'alibi_protocol_save_v1';
const META_KEY = 'alibi_protocol_meta_v1';

export class LocalStorageStateRepository implements IGameStateRepository {
    public loadGameState(): IGameState | null {
        try {
            const raw = window.localStorage.getItem(SAVE_KEY);
            return raw ? (JSON.parse(raw) as IGameState) : null;
        } catch {
            return null;
        }
    }

    public saveGameState(state: IGameState): void {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    }

    public clearGameState(): void {
        window.localStorage.removeItem(SAVE_KEY);
    }

    public loadMetaMemory(): IMetaMemoryState {
        try {
            const raw = window.localStorage.getItem(META_KEY);
            if (!raw) {
                return this.defaultMeta();
            }
            return { ...this.defaultMeta(), ...(JSON.parse(raw) as Partial<IMetaMemoryState>) };
        } catch {
            return this.defaultMeta();
        }
    }

    public saveMetaMemory(meta: IMetaMemoryState): void {
        window.localStorage.setItem(META_KEY, JSON.stringify(meta));
    }

    public resetMetaMemory(preserveCollection = false): IMetaMemoryState {
        const prev = this.loadMetaMemory();
        const fresh = this.defaultMeta();
        const next: IMetaMemoryState = preserveCollection
            ? {
                  ...fresh,
                  cycleCount: prev.cycleCount,
                  unlockedEndings: prev.unlockedEndings,
                  unlockedAchievements: prev.unlockedAchievements
              }
            : fresh;
        this.clearGameState();
        this.saveMetaMemory(next);
        return next;
    }

    private defaultMeta(): IMetaMemoryState {
        return {
            cycleCount: 0,
            actReached: 0,
            kirDeleted: false,
            miraDeletedByPlayer: false,
            kirSavedByPlayer: false,
            likaDeleted: false,
            likaCorrupted: false,
            cycleCompleted: false,
            playerInspectedWorkspace: false,
            unlockedEndings: [],
            unlockedAchievements: []
        };
    }
}
