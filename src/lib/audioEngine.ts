import type {SoundTrack} from '../types';

type TrackId = SoundTrack['id'];

interface TrackNode {
  gain: GainNode;
  stop: () => void;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private tracks = new Map<TrackId, TrackNode>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white'): AudioBuffer {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 0.25;
      }
    }
    return buffer;
  }

  public setTrackVolume(id: TrackId, volume: number) {
    if (volume <= 0.001) {
      this.stopTrack(id);
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const existing = this.tracks.get(id);
    if (existing) {
      existing.gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.18);
      return;
    }

    const trackGain = ctx.createGain();
    trackGain.gain.value = 0.001;
    trackGain.connect(this.masterGain);
    trackGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.25);

    const stopFns: Array<() => void> = [];

    if (id === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;

      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 260;

      src.connect(filter);
      filter.connect(high);
      high.connect(trackGain);
      src.start();
      stopFns.push(() => src.stop());
    } else if (id === 'samovar') {
      // Soft boiling kettle hiss + warm hearth low rumble
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 620;
      band.Q.value = 1.4;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 108;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.035;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(band.frequency);

      src.connect(band);
      band.connect(trackGain);
      osc.connect(oscGain);
      oscGain.connect(trackGain);

      src.start();
      osc.start();
      lfo.start();
      stopFns.push(() => src.stop(), () => osc.stop(), () => lfo.stop());
    } else if (id === 'forest') {
      // Gentle swirling Hyrcanian wind
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.8;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(trackGain);
      src.start();
      lfo.start();
      stopFns.push(() => src.stop(), () => lfo.stop());
    } else if (id === 'metro') {
      // Deep rhythmic distant hum for masking noise
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 240;

      const pulseLfo = ctx.createOscillator();
      pulseLfo.frequency.value = 0.55;
      const pulseGain = ctx.createGain();
      pulseGain.gain.value = 0.16;

      const modGain = ctx.createGain();
      modGain.gain.value = 0.72;
      pulseLfo.connect(pulseGain);
      pulseGain.connect(modGain.gain);

      src.connect(filter);
      filter.connect(modGain);
      modGain.connect(trackGain);
      src.start();
      pulseLfo.start();
      stopFns.push(() => src.stop(), () => pulseLfo.stop());
    } else if (id === 'sea') {
      // Slow rolling ocean waves via LFO-swept lowpass noise
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;

      const waveMod = ctx.createGain();
      waveMod.gain.value = 0.55;

      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.11; // calm ~9s ocean tide cycle

      const lfoToFreq = ctx.createGain();
      lfoToFreq.gain.value = 340;
      const lfoToGain = ctx.createGain();
      lfoToGain.gain.value = 0.28;

      waveLfo.connect(lfoToFreq);
      lfoToFreq.connect(filter.frequency);
      waveLfo.connect(lfoToGain);
      lfoToGain.connect(waveMod.gain);

      src.connect(filter);
      filter.connect(waveMod);
      waveMod.connect(trackGain);
      src.start();
      waveLfo.start();
      stopFns.push(() => src.stop(), () => waveLfo.stop());
    } else if (id === 'fire') {
      // Warm low hearth rumble plus gentle wood crackle texture
      const rumble = ctx.createBufferSource();
      rumble.buffer = this.createNoiseBuffer(ctx, 'brown');
      rumble.loop = true;

      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowpass';
      lowFilter.frequency.value = 300;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.72;

      rumble.connect(lowFilter);
      lowFilter.connect(rumbleGain);
      rumbleGain.connect(trackGain);
      rumble.start();

      // Sparse soft crackle pops buffer
      const crackleLen = ctx.sampleRate * 4;
      const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
      const cData = crackleBuf.getChannelData(0);
      for (let i = 0; i < crackleLen; i++) {
        cData[i] = Math.random() > 0.9986 ? (Math.random() * 2 - 1) * 0.65 : 0;
      }
      const crackle = ctx.createBufferSource();
      crackle.buffer = crackleBuf;
      crackle.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2100;
      band.Q.value = 0.9;

      const crackleGain = ctx.createGain();
      crackleGain.gain.value = 0.35;

      crackle.connect(band);
      band.connect(crackleGain);
      crackleGain.connect(trackGain);
      crackle.start();

      stopFns.push(() => rumble.stop(), () => crackle.stop());
    } else if (id === 'bazaar') {
      // Soft distant echoing vaulted bazaar warmth (non-intrusive ambient hum)
      const murmur = ctx.createBufferSource();
      murmur.buffer = this.createNoiseBuffer(ctx, 'pink');
      murmur.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 510;
      band.Q.value = 0.65;

      const sway = ctx.createOscillator();
      sway.type = 'sine';
      sway.frequency.value = 0.19;
      const swayGain = ctx.createGain();
      swayGain.gain.value = 140;
      sway.connect(swayGain);
      swayGain.connect(band.frequency);

      const softGain = ctx.createGain();
      softGain.gain.value = 0.55;

      // Subtle warm bell-like harmonic reminiscent of distant copper craft
      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 220;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.012;

      murmur.connect(band);
      band.connect(softGain);
      softGain.connect(trackGain);
      drone.connect(droneGain);
      droneGain.connect(trackGain);

      murmur.start();
      sway.start();
      drone.start();
      stopFns.push(() => murmur.stop(), () => sway.stop(), () => drone.stop());
    } else {
      // Desert night warm drone
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 174; // gentle calm tone
      const oscGain1 = ctx.createGain();
      oscGain1.gain.value = 0.03;

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 261;
      const oscGain2 = ctx.createGain();
      oscGain2.gain.value = 0.015;

      src.connect(filter);
      filter.connect(trackGain);
      osc1.connect(oscGain1);
      oscGain1.connect(trackGain);
      osc2.connect(oscGain2);
      oscGain2.connect(trackGain);

      src.start();
      osc1.start();
      osc2.start();
      stopFns.push(() => src.stop(), () => osc1.stop(), () => osc2.stop());
    }

    this.tracks.set(id, {
      gain: trackGain,
      stop: () => {
        try {
          trackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
          setTimeout(() => {
            stopFns.forEach((fn) => {
              try {
                fn();
              } catch {
                // ignore already stopped
              }
            });
            trackGain.disconnect();
          }, 220);
        } catch {
          // ignore
        }
      },
    });
  }

  public stopTrack(id: TrackId) {
    const existing = this.tracks.get(id);
    if (!existing) return;
    existing.stop();
    this.tracks.delete(id);
  }

  public stopAll() {
    for (const id of Array.from(this.tracks.keys())) {
      this.stopTrack(id);
    }
  }

  public playBreathChime(type: 'inhale' | 'hold' | 'exhale') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = type === 'inhale' ? 396 : type === 'hold' ? 440 : 329.6;

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  }
}

export const ambientAudio = new AmbientAudioEngine();
