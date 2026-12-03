import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { CharacterId } from '../../domain/types/CharacterTypes';
import type { MusicTrackId, SfxId } from '../../domain/types/SceneTypes';

const TRACK_NOTES: Record<Exclude<MusicTrackId, 'silent'>, readonly number[]> = {
    cozy_club: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46],
    investigation: [220.0, 261.63, 293.66, 311.13, 220.0, 261.63, 329.63, 246.94],
    pursuit: [293.66, 349.23, 440.0, 349.23, 523.25, 440.0, 392.0, 440.0],
    unease: [440.0, 466.16, 0, 311.13, 293.66, 0, 415.3, 207.65],
    act2_drone: [73.42, 77.78, 0, 103.83, 0, 69.3, 519.1, 0],
    music_box: [659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25, 0],
    distorted_menu: [523.25, 493.88, 0, 369.99, 311.13, 0, 277.18, 261.63]
};

export class WebAudioSynthesizer implements IAudioSynthesizer {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private delayNode: DelayNode | null = null;
    private delayFeedback: GainNode | null = null;
    private droneGain: GainNode | null = null;
    private droneOscA: OscillatorNode | null = null;
    private droneOscB: OscillatorNode | null = null;
    private rainGain: GainNode | null = null;
    private rainSource: AudioBufferSourceNode | null = null;
    private rainEnabled = false;
    private heartbeatEnabled = false;
    private heartbeatTimer: number | null = null;
    private currentTrack: MusicTrackId = 'silent';
    private stepIndex = 0;
    private timerId: number | null = null;
    private muted = false;
    private volume = 0.8;
    private distortionLevel = 0;

    public unlock(): void {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.35 * this.volume;
            this.masterGain.connect(this.ctx.destination);

            this.delayNode = this.ctx.createDelay(1.0);
            this.delayNode.delayTime.value = 0.28;
            this.delayFeedback = this.ctx.createGain();
            this.delayFeedback.gain.value = 0.28;
            this.delayNode.connect(this.delayFeedback);
            this.delayFeedback.connect(this.delayNode);
            this.delayNode.connect(this.masterGain);

            this.updateDroneState();
            this.updateRainState();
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
        const tempoMs =
            track === 'pursuit'
                ? 165
                : track === 'investigation'
                ? 280
                : track === 'cozy_club'
                ? 410
                : track === 'music_box'
                ? 540
                : track === 'unease'
                ? 580
                : 760;
        this.timerId = window.setInterval(() => this.tickTrack(), tempoMs);
    }

    public playSfx(sfx: SfxId, speakerId?: CharacterId): void {
        if (this.muted || !this.ctx || !this.masterGain) {
            return;
        }
        if (sfx === 'type') {
            this.playVoiceBlip(speakerId);
        } else if (sfx === 'select') {
            this.triggerTone(587.33, 0.09, 'sine', 0.16);
        } else if (sfx === 'press') {
            this.triggerTone(392.0, 0.08, 'triangle', 0.17, 0, 523.25);
        } else if (sfx === 'page') {
            this.triggerNoiseBurst(0.06, 0.12, 1400);
        } else if (sfx === 'objection') {
            this.triggerTone(115, 0.14, 'triangle', 0.26, 0, 42);
            this.triggerNoiseBurst(0.08, 0.22, 950);
            this.triggerTone(523.25, 0.24, 'sawtooth', 0.2);
            this.triggerTone(783.99, 0.3, 'square', 0.15);
        } else if (sfx === 'penalty') {
            this.triggerTone(146.83, 0.34, 'sawtooth', 0.24, -40, 110);
        } else if (sfx === 'glitch') {
            this.triggerNoiseBurst(0.18, 0.26, 1400);
            this.triggerTone(78, 0.2, 'sawtooth', 0.24, 0, 52);
        } else if (sfx === 'file_write') {
            this.triggerTone(440, 0.12, 'sine', 0.14);
            this.triggerTone(660, 0.14, 'sine', 0.1);
        }
    }

    public setMuted(muted: boolean): void {
        this.muted = muted;
        this.applyMasterGain();
    }

    public isMuted(): boolean {
        return this.muted;
    }

    public setVolume(volume: number): void {
        this.volume = Math.max(0, Math.min(1, volume));
        this.applyMasterGain();
    }

    public getVolume(): number {
        return this.volume;
    }

    public setDistortion(intensity: number): void {
        this.distortionLevel = Math.max(0, Math.min(1, intensity));
        if (this.droneOscB && this.ctx) {
            this.droneOscB.frequency.setTargetAtTime(
                56.9 + this.distortionLevel * 4.5,
                this.ctx.currentTime,
                0.2
            );
        }
    }

    public setRainAmbience(enabled: boolean): void {
        this.rainEnabled = enabled;
        this.updateRainState();
    }

    public setHeartbeat(enabled: boolean): void {
        if (this.heartbeatEnabled === enabled) {
            return;
        }
        this.heartbeatEnabled = enabled;
        if (this.heartbeatTimer !== null) {
            window.clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
        if (enabled) {
            this.triggerHeartbeatPulse();
            this.heartbeatTimer = window.setInterval(() => this.triggerHeartbeatPulse(), 980);
        }
    }

    private triggerHeartbeatPulse(): void {
        if (this.muted || !this.ctx || !this.masterGain) {
            return;
        }
        this.triggerTone(58, 0.12, 'sine', 0.24, 0, 36);
        window.setTimeout(() => {
            if (this.heartbeatEnabled && !this.muted) {
                this.triggerTone(52, 0.15, 'sine', 0.18, 0, 32);
            }
        }, 160);
    }

    private applyMasterGain(): void {
        if (this.masterGain && this.ctx) {
            const target = this.muted ? 0 : 0.35 * this.volume;
            this.masterGain.gain.setValueAtTime(target, this.ctx.currentTime);
        }
    }

    private updateRainState(): void {
        if (!this.ctx || !this.masterGain) {
            return;
        }
        if (!this.rainGain || !this.rainSource) {
            const sampleCount = this.ctx.sampleRate * 2;
            const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0;
            for (let i = 0; i < sampleCount; i += 1) {
                const white = Math.random() * 2 - 1;
                lastOut = (lastOut + 0.06 * white) / 1.06;
                data[i] = Math.max(-1, Math.min(1, lastOut * 3.4));
            }
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;

            const bandpass = this.ctx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.value = 1050;
            bandpass.Q.value = 0.55;

            const lowpass = this.ctx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.value = 1850;

            const gain = this.ctx.createGain();
            gain.gain.value = 0;

            source.connect(bandpass);
            bandpass.connect(lowpass);
            lowpass.connect(gain);
            gain.connect(this.masterGain);
            source.start();

            this.rainSource = source;
            this.rainGain = gain;
        }
        const target = this.rainEnabled ? 0.02 : 0;
        this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.45);
    }

    private playVoiceBlip(speakerId?: CharacterId): void {
        if (speakerId === 'mira') {
            this.triggerTone(690 + Math.random() * 85, 0.032, 'sine', 0.065);
        } else if (speakerId === 'lika') {
            this.triggerTone(930 + Math.random() * 95, 0.025, 'triangle', 0.052);
        } else if (speakerId === 'kir') {
            this.triggerTone(470 + Math.random() * 75, 0.032, 'triangle', 0.065);
        } else if (speakerId === 'system') {
            this.triggerTone(280 + Math.random() * 440, 0.028, 'square', 0.045);
        } else {
            this.triggerTone(780 + Math.random() * 110, 0.028, 'triangle', 0.05);
        }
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

        if (this.currentTrack === 'investigation') {
            this.triggerNoiseBurst(0.018, 0.035, step % 2 === 0 ? 3100 : 2500);
        }

        if (freq <= 0) {
            if (this.currentTrack === 'act2_drone' && Math.random() < 0.35) {
                this.triggerNoiseBurst(0.05, 0.06, 1400);
            }
            return;
        }

        const reactiveDetune = (Math.random() - 0.5) * this.distortionLevel * 90;

        if (this.currentTrack === 'pursuit') {
            this.triggerTone(freq, 0.14, 'square', 0.08, reactiveDetune);
            if (step % 2 === 0) {
                this.triggerTone(freq * 0.25, 0.15, 'sawtooth', 0.1);
            }
            return;
        }

        if (this.currentTrack === 'music_box') {
            const sag = step % 8 === 6 ? freq * 0.91 : freq;
            this.triggerTone(freq, 0.55, 'sine', 0.11, reactiveDetune, sag, true);
            return;
        }

        const creepy =
            this.currentTrack === 'unease' ||
            this.currentTrack === 'act2_drone' ||
            this.currentTrack === 'distorted_menu';
        if (creepy) {
            const bendTarget = step % 4 === 3 ? freq * 0.86 : freq;
            const detune = (Math.random() - 0.5) * 55 + reactiveDetune;
            this.triggerTone(freq, 0.65, freq > 350 ? 'sine' : 'triangle', 0.1, detune, bendTarget);
            if (this.currentTrack === 'act2_drone' && step % 2 === 0) {
                this.triggerTone(freq * 1.414, 0.45, 'sine', 0.04, -18 + reactiveDetune);
            }
            return;
        }

        this.triggerTone(freq, 0.3, 'triangle', 0.1, reactiveDetune);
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
        endFreq?: number,
        sendToDelay = false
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
        if (sendToDelay && this.delayNode) {
            gain.connect(this.delayNode);
        }
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    }

    private triggerNoiseBurst(durationSec: number, volume: number, centerHz: number): void {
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
        filter.frequency.value = centerHz;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationSec);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start();
    }
}
