import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { MusicTrackId, SfxId } from '../../domain/types/SceneTypes';

const TRACK_NOTES: Record<Exclude<MusicTrackId, 'silent'>, readonly number[]> = {
    cozy_club: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46],
    investigation: [329.63, 392.0, 440.0, 493.88, 329.63, 392.0, 466.16, 392.0],
    unease: [261.63, 277.18, 246.94, 0, 233.08, 246.94, 196.0, 0],
    act2_drone: [110.0, 116.54, 98.0, 0, 103.83, 110.0, 82.41, 0],
    distorted_menu: [523.25, 493.88, 740.0, 311.13, 0, 466.16, 277.18, 0]
};

export class WebAudioSynthesizer implements IAudioSynthesizer {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private currentTrack: MusicTrackId = 'silent';
    private stepIndex = 0;
    private timerId: number | null = null;
    private muted = false;

    public unlock(): void {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.25;
            this.masterGain.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            void this.ctx.resume();
        }
    }

    public playTrack(track: MusicTrackId): void {
        if (this.currentTrack === track && this.timerId !== null) {
            return;
        }
        this.currentTrack = track;
        this.stepIndex = 0;
        if (this.timerId !== null) {
            window.clearInterval(this.timerId);
            this.timerId = null;
        }
        if (track === 'silent') {
            return;
        }
        const tempoMs = track === 'act2_drone' ? 680 : track === 'investigation' ? 320 : 420;
        this.timerId = window.setInterval(() => this.tickTrack(), tempoMs);
    }

    public playSfx(sfx: SfxId): void {
        if (this.muted || !this.ctx || !this.masterGain) {
            return;
        }
        if (sfx === 'type') {
            this.triggerTone(840 + Math.random() * 140, 0.03, 'triangle', 0.08);
        } else if (sfx === 'select') {
            this.triggerTone(587.33, 0.08, 'sine', 0.16);
        } else if (sfx === 'objection') {
            this.triggerTone(523.25, 0.22, 'sawtooth', 0.22);
            this.triggerTone(783.99, 0.26, 'square', 0.18);
        } else if (sfx === 'penalty') {
            this.triggerTone(155.56, 0.28, 'sawtooth', 0.24);
        } else if (sfx === 'glitch') {
            this.triggerTone(95, 0.12, 'sawtooth', 0.28);
            this.triggerTone(1180, 0.07, 'square', 0.16);
        } else if (sfx === 'file_write') {
            this.triggerTone(440, 0.09, 'sine', 0.14);
        }
    }

    public setMuted(muted: boolean): void {
        this.muted = muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(muted ? 0 : 0.25, this.ctx.currentTime);
        }
    }

    public isMuted(): boolean {
        return this.muted;
    }

    private tickTrack(): void {
        if (this.muted || !this.ctx || !this.masterGain || this.currentTrack === 'silent') {
            return;
        }
        const pattern = TRACK_NOTES[this.currentTrack];
        const freq = pattern[this.stepIndex % pattern.length];
        this.stepIndex += 1;
        if (freq <= 0) {
            return;
        }
        const isDark = this.currentTrack === 'act2_drone' || this.currentTrack === 'distorted_menu';
        const wave: OscillatorType = isDark ? 'sawtooth' : 'triangle';
        const detune = this.currentTrack === 'distorted_menu' ? (Math.random() - 0.5) * 45 : 0;
        this.triggerTone(freq, isDark ? 0.55 : 0.28, wave, isDark ? 0.09 : 0.11, detune);
    }

    private triggerTone(
        freq: number,
        durationSec: number,
        wave: OscillatorType,
        volume: number,
        detuneCents = 0
    ): void {
        if (!this.ctx || !this.masterGain) {
            return;
        }
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    }
}