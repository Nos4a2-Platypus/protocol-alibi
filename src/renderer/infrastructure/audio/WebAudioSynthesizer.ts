import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { CharacterId, CharacterSlot } from '../../domain/types/CharacterTypes';
import type { MusicTrackId, SfxId } from '../../domain/types/SceneTypes';

const TRACK_NOTES: Record<Exclude<MusicTrackId, 'silent'>, readonly number[]> = {
    menu_calm: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23],
    cozy_club: [293.66, 369.99, 440.0, 369.99, 329.63, 392.0, 440.0, 392.0],
    hallway_twilight: [246.94, 293.66, 369.99, 329.63, 220.0, 293.66, 329.63, 0],
    investigation: [196.0, 233.08, 261.63, 293.66, 196.0, 233.08, 311.13, 246.94],
    pursuit: [220.0, 261.63, 329.63, 261.63, 392.0, 329.63, 293.66, 329.63],
    unease: [293.66, 311.13, 0, 220.0, 207.65, 0, 277.18, 164.81],
    act2_drone: [73.42, 77.78, 0, 103.83, 0, 69.3, 329.63, 0],
    confession: [329.63, 392.0, 493.88, 392.0, 293.66, 349.23, 440.0, 0],
    music_box: [440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 349.23, 0],
    distorted_menu: [329.63, 311.13, 0, 246.94, 207.65, 0, 185.0, 174.61]
};

export class WebAudioSynthesizer implements IAudioSynthesizer {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private musicFilter: BiquadFilterNode | null = null;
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
    private duckUntilMs = 0;

    public unlock(): void {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.34 * this.volume;
            this.masterGain.connect(this.ctx.destination);

            this.musicFilter = this.ctx.createBiquadFilter();
            this.musicFilter.type = 'lowpass';
            this.musicFilter.frequency.value = 1850;
            this.musicFilter.Q.value = 0.65;
            this.musicFilter.connect(this.masterGain);

            this.delayNode = this.ctx.createDelay(1.0);
            this.delayNode.delayTime.value = 0.32;
            this.delayFeedback = this.ctx.createGain();
            this.delayFeedback.gain.value = 0.24;
            this.delayNode.connect(this.delayFeedback);
            this.delayFeedback.connect(this.delayNode);
            this.delayNode.connect(this.musicFilter);

            this.updateDroneState();
            this.updateRainState();
        }
        if (this.ctx.state === 'suspended') {
            void this.ctx.resume();
        }
    }

    public playTrack(track: MusicTrackId): void {
        this.unlock();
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
                ? 185
                : track === 'investigation'
                ? 300
                : track === 'cozy_club'
                ? 440
                : track === 'menu_calm'
                ? 490
                : track === 'hallway_twilight'
                ? 540
                : track === 'confession'
                ? 620
                : track === 'music_box'
                ? 560
                : track === 'unease'
                ? 600
                : 760;
        this.timerId = window.setInterval(() => this.tickTrack(), tempoMs);
    }

    public playSfx(sfx: SfxId, speakerId?: CharacterId, slot?: CharacterSlot): void {
        if (this.muted || !this.ctx || !this.masterGain) {
            return;
        }
        const pan = slot === 'left' ? -0.55 : slot === 'right' ? 0.55 : 0;
        if (sfx === 'type') {
            this.playVoiceBlip(speakerId, pan);
        } else if (sfx === 'select') {
            this.triggerSfxTone(523.25, 0.08, 'sine', 0.12, 0, undefined, pan);
        } else if (sfx === 'press') {
            this.triggerSfxTone(370.0, 0.08, 'triangle', 0.15, 0, 523.25, pan);
        } else if (sfx === 'page') {
            this.triggerNoiseBurst(0.05, 0.09, 1300);
        } else if (sfx === 'objection') {
            this.duckUntilMs = performance.now() + 550;
            this.triggerSfxTone(110, 0.15, 'triangle', 0.28, 0, 38);
            this.triggerNoiseBurst(0.09, 0.22, 950);
            this.triggerSfxTone(440.0, 0.24, 'triangle', 0.18);
            this.triggerSfxTone(659.25, 0.28, 'sine', 0.16);
            this.triggerSfxTone(880.0, 0.3, 'triangle', 0.12);
        } else if (sfx === 'penalty') {
            this.triggerSfxTone(146.83, 0.32, 'triangle', 0.2, -30, 110);
        } else if (sfx === 'glitch') {
            this.triggerNoiseBurst(0.16, 0.2, 1250);
            this.triggerSfxTone(78, 0.18, 'sawtooth', 0.16, 0, 52);
        } else if (sfx === 'file_write') {
            this.triggerSfxTone(440, 0.11, 'sine', 0.12);
            this.triggerSfxTone(587.33, 0.13, 'sine', 0.09);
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

    public triggerTapeStop(): void {
        if (!this.ctx || !this.musicFilter) {
            return;
        }
        const now = this.ctx.currentTime;
        this.duckUntilMs = performance.now() + 720;
        this.musicFilter.frequency.cancelScheduledValues(now);
        this.musicFilter.frequency.setValueAtTime(Math.max(120, this.musicFilter.frequency.value), now);
        this.musicFilter.frequency.exponentialRampToValueAtTime(110, now + 0.58);
        if (this.droneGain) {
            this.droneGain.gain.setTargetAtTime(0, now, 0.14);
        }
        window.setTimeout(() => {
            if (this.ctx && this.musicFilter) {
                this.musicFilter.frequency.setValueAtTime(1850, this.ctx.currentTime);
            }
        }, 740);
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
        this.triggerSfxTone(58, 0.12, 'sine', 0.22, 0, 36);
        window.setTimeout(() => {
            if (this.heartbeatEnabled && !this.muted) {
                this.triggerSfxTone(52, 0.15, 'sine', 0.16, 0, 32);
            }
        }, 160);
    }

    private applyMasterGain(): void {
        if (this.masterGain && this.ctx) {
            const target = this.muted ? 0 : 0.34 * this.volume;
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
                data[i] = Math.max(-1, Math.min(1, lastOut * 3.2));
            }
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;

            const bandpass = this.ctx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.value = 1000;
            bandpass.Q.value = 0.55;

            const lowpass = this.ctx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.value = 1750;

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
        const target = this.rainEnabled ? 0.018 : 0;
        this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.45);
    }

    private playVoiceBlip(speakerId?: CharacterId, pan = 0): void {
        if (speakerId === 'mira') {
            this.triggerSfxTone(640 + Math.random() * 75, 0.032, 'sine', 0.055, 0, undefined, pan);
        } else if (speakerId === 'lika') {
            this.triggerSfxTone(860 + Math.random() * 80, 0.025, 'triangle', 0.045, 0, undefined, pan);
        } else if (speakerId === 'kir') {
            this.triggerSfxTone(440 + Math.random() * 70, 0.032, 'triangle', 0.055, 0, undefined, pan);
        } else if (speakerId === 'system') {
            this.triggerSfxTone(260 + Math.random() * 340, 0.028, 'triangle', 0.042, 0, undefined, pan);
        } else {
            this.triggerSfxTone(700 + Math.random() * 90, 0.028, 'sine', 0.045, 0, undefined, pan);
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
            this.droneOscA.type = 'triangle';
            this.droneOscB.type = 'sine';
            this.droneOscA.frequency.value = 55;
            this.droneOscB.frequency.value = 56.9;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 160;
            this.droneOscA.connect(filter);
            this.droneOscB.connect(filter);
            filter.connect(this.droneGain);
            this.droneOscA.start();
            this.droneOscB.start();
        }
        const target = needsDrone ? (this.currentTrack === 'act2_drone' ? 0.2 : 0.1) : 0;
        this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }

    private tickTrack(): void {
        if (
            this.muted ||
            !this.ctx ||
            !this.musicFilter ||
            this.currentTrack === 'silent' ||
            performance.now() < this.duckUntilMs
        ) {
            return;
        }
        const pattern = TRACK_NOTES[this.currentTrack];
        const freq = pattern[this.stepIndex % pattern.length];
        const step = this.stepIndex;
        this.stepIndex += 1;

        if (this.currentTrack === 'investigation') {
            this.triggerNoiseBurst(0.015, 0.028, step % 2 === 0 ? 2900 : 2300);
        }

        if (freq <= 0) {
            if (this.currentTrack === 'act2_drone' && Math.random() < 0.3) {
                this.triggerNoiseBurst(0.045, 0.045, 1100);
            }
            return;
        }

        const reactiveDetune = (Math.random() - 0.5) * this.distortionLevel * 85;

        if (this.currentTrack === 'pursuit') {
            this.triggerMusicTone(freq, 0.16, 'triangle', 0.11, reactiveDetune, undefined, false);
            if (step % 2 === 0) {
                this.triggerMusicTone(freq * 0.5, 0.18, 'sine', 0.12, 0, undefined, false);
            }
            return;
        }

        if (this.currentTrack === 'confession' || this.currentTrack === 'music_box') {
            const sag =
                this.currentTrack === 'music_box' && step % 8 === 6 ? freq * 0.92 : freq;
            this.triggerMusicTone(freq, 0.68, 'sine', 0.11, reactiveDetune, sag, true);
            if (step % 4 === 0) {
                this.triggerMusicTone(freq * 0.5, 0.85, 'sine', 0.08, 0, undefined, true);
            }
            return;
        }

        if (this.currentTrack === 'menu_calm' || this.currentTrack === 'hallway_twilight') {
            this.triggerMusicTone(freq, 0.52, 'sine', 0.1, reactiveDetune, undefined, true);
            if (step % 2 === 0) {
                this.triggerMusicTone(freq * 0.5, 0.6, 'sine', 0.07, 0, undefined, false);
            }
            return;
        }

        const creepy =
            this.currentTrack === 'unease' ||
            this.currentTrack === 'act2_drone' ||
            this.currentTrack === 'distorted_menu';
        if (creepy) {
            const bendTarget = step % 4 === 3 ? freq * 0.88 : freq;
            const detune = (Math.random() - 0.5) * 45 + reactiveDetune;
            this.triggerMusicTone(freq, 0.65, 'sine', 0.095, detune, bendTarget, true);
            if (this.currentTrack === 'act2_drone' && step % 2 === 0) {
                this.triggerMusicTone(freq * 1.414, 0.45, 'sine', 0.035, -18 + reactiveDetune, undefined, true);
            }
            return;
        }

        this.triggerMusicTone(freq, 0.42, 'sine', 0.1, reactiveDetune, undefined, true);
        if (step % 2 === 0) {
            this.triggerMusicTone(freq * 0.5, 0.48, 'triangle', 0.055, 0, undefined, false);
        }
    }

    private triggerMusicTone(
        freq: number,
        durationSec: number,
        wave: OscillatorType,
        volume: number,
        detuneCents = 0,
        endFreq?: number,
        sendToDelay = false
    ): void {
        if (!this.ctx || !this.musicFilter) {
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
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        gain.connect(this.musicFilter);
        if (sendToDelay && this.delayNode) {
            gain.connect(this.delayNode);
        }
        osc.start(now);
        osc.stop(now + durationSec + 0.03);
    }

    private triggerSfxTone(
        freq: number,
        durationSec: number,
        wave: OscillatorType,
        volume: number,
        detuneCents = 0,
        endFreq?: number,
        pan = 0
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
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        if (pan !== 0 && typeof this.ctx.createStereoPanner === 'function') {
            const panner = this.ctx.createStereoPanner();
            panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
            gain.connect(panner);
            panner.connect(this.masterGain);
        } else {
            gain.connect(this.masterGain);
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
