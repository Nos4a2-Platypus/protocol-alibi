import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { MusicTrackId, SfxId } from '../../domain/types/SceneTypes';

const TRACK_NOTES: Record<Exclude<MusicTrackId, 'silent'>, readonly number[]> = {
    cozy_club: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46],
    investigation: [220.0, 261.63, 293.66, 311.13, 220.0, 261.63, 329.63, 246.94],
    unease: [440.0, 466.16, 0, 311.13, 293.66, 0, 415.3, 207.65],
    act2_drone: [73.42, 77.78, 0, 103.83, 0, 69.3, 519.1, 0],
    distorted_menu: [523.25, 493.88, 0, 369.99, 311.13, 0, 277.18, 261.63]
};

export class WebAudioSynthesizer implements IAudioSynthesizer {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private droneGain: GainNode | null = null;
    private droneOscA: OscillatorNode | null = null;
    private droneOscB: OscillatorNode | null = null;
    private currentTrack: MusicTrackId = 'silent';
    private stepIndex = 0;
    private timerId: number | null = null;
    private muted = false;

    public unlock(): void {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.28;
            this.masterGain.connect(this.ctx.destination);
            this.updateDroneState();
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
        this.updateDroneState();
        if (track === 'silent') {
            return;
        }
        const tempoMs = track === 'act2_drone' ? 760 : track === 'unease' ? 580 : track === 'investigation' ? 290 : 420;
        this.timerId = window.setInterval(() => this.tickTrack(), tempoMs);
    }

    public playSfx(sfx: SfxId): void {
        if (this.muted || !this.ctx || !this.masterGain) {
            return;
        }
        if (sfx === 'type') {
            this.triggerTone(820 + Math.random() * 160, 0.03, 'triangle', 0.06);
        } else if (sfx === 'select') {
            this.triggerTone(587.33, 0.09, 'sine', 0.16);
        } else if (sfx === 'objection') {
            this.triggerTone(523.25, 0.24, 'sawtooth', 0.2);
            this.triggerTone(783.99, 0.28, 'square', 0.15);
        } else if (sfx === 'penalty') {
            this.triggerTone(146.83, 0.34, 'sawtooth', 0.24, -40, 110);
        } else if (sfx === 'glitch') {
            this.triggerNoiseBurst(0.16, 0.26);
            this.triggerTone(78, 0.18, 'sawtooth', 0.24, 0, 52);
        } else if (sfx === 'file_write') {
            this.triggerTone(440, 0.12, 'sine', 0.14);
        }
    }

    public setMuted(muted: boolean): void {
        this.muted = muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(muted ? 0 : 0.28, this.ctx.currentTime);
        }
    }

    public isMuted(): boolean {
        return this.muted;
    }

    private updateDroneState(): void {
        if (!this.ctx || !this.masterGain) {
            return;
        }
        const needsDrone =
            this.currentTrack === 'unease' ||
            this.currentTrack === 'act2_drone' ||
            this.currentTrack === 'distorted_menu';
        if (!this.droneGain) {
            this.droneGain = this.ctx.createGain();
            this.droneGain.gain.value = 0;
            this.droneGain.connect(this.masterGain);
            this.droneOscA = this.ctx.createOscillator();
            this.droneOscB = this.ctx.createOscillator();
            this.droneOscA.type = 'sawtooth';
            this.droneOscB.type = 'sine';
            this.droneOscA.frequency.value = 55;
            this.droneOscB.frequency.value = 56.9;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 175;
            this.droneOscA.connect(filter);
            this.droneOscB.connect(filter);
            filter.connect(this.droneGain);
            this.droneOscA.start();
            this.droneOscB.start();
        }
        const target = needsDrone ? (this.currentTrack === 'act2_drone' ? 0.22 : 0.12) : 0;
        this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }

    private tickTrack(): void {
        if (this.muted || !this.ctx || !this.masterGain || this.currentTrack === 'silent') {
            return;
        }
        const pattern = TRACK_NOTES[this.currentTrack];
        const freq = pattern[this.stepIndex % pattern.length];
        const step = this.stepIndex;
        this.stepIndex += 1;
        if (freq <= 0) {
            if (this.currentTrack === 'act2_drone' && Math.random() < 0.35) {
                this.triggerNoiseBurst(0.05, 0.06);
            }
            return;
        }
        const creepy = this.currentTrack === 'unease' || this.currentTrack === 'act2_drone' || this.currentTrack === 'distorted_menu';
        if (creepy) {
            const bendTarget = step % 4 === 3 ? freq * 0.86 : freq;
            const detune = (Math.random() - 0.5) * 55;
            this.triggerTone(freq, 0.65, freq > 350 ? 'sine' : 'triangle', 0.1, detune, bendTarget);
            if (this.currentTrack === 'act2_drone' && step % 2 === 0) {
                this.triggerTone(freq * 1.414, 0.45, 'sine', 0.04, -18);
            }
            return;
        }
        this.triggerTone(freq, 0.3, 'triangle', 0.1);
        if (step % 2 === 0) {
            this.triggerTone(freq * 0.5, 0.35, 'sine', 0.07);
        }
    }

    private triggerTone(
        freq: number,
        durationSec: number,
        wave: OscillatorType,
        volume: number,
        detuneCents = 0,
        endFreq?: number
    ): void {
        if (!this.ctx || !this.masterGain) {
            return;
        }
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq && endFreq !== freq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
        }
        osc.detune.setValueAtTime(detuneCents, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    }

    private triggerNoiseBurst(durationSec: number, volume: number): void {
        if (!this.ctx || !this.masterGain) {
            return;
        }
        const sampleCount = Math.floor(this.ctx.sampleRate * durationSec);
        const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i += 1) {
            channel[i] = Math.random() * 2 - 1;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1400;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationSec);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start();
    }
}