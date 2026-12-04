import type { CharacterId, CharacterSlot } from '../types/CharacterTypes';
import type { MusicTrackId, SfxId } from '../types/SceneTypes';

export interface IAudioSynthesizer {
    unlock(): void;
    playTrack(track: MusicTrackId): void;
    playSfx(sfx: SfxId, speakerId?: CharacterId, slot?: CharacterSlot): void;
    triggerTapeStop(): void;
    setMuted(muted: boolean): void;
    isMuted(): boolean;
    setVolume(volume: number): void;
    getVolume(): number;
    setDistortion(intensity: number): void;
    setRainAmbience(enabled: boolean): void;
    setHeartbeat(enabled: boolean): void;
}
