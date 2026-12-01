import type { MusicTrackId, SfxId } from '../types/SceneTypes';

/** Contract for the self-contained procedural Web Audio synthesizer. */
export interface IAudioSynthesizer {
    /** Unlocks browser AudioContext upon first user gesture. */
    unlock(): void;
    /** Transitions background procedural soundtrack to target track. */
    playTrack(track: MusicTrackId): void;
    /** Plays an immediate synthesized sound effect. */
    playSfx(sfx: SfxId): void;
    /** Mutes or unmutes all procedural audio output. */
    setMuted(muted: boolean): void;
    /** @returns True if audio output is currently muted. */
    isMuted(): boolean;
}