export type SoundId =
  | 'rain'
  | 'thunder'
  | 'fireplace'
  | 'cafe'
  | 'forest'
  | 'ocean'
  | 'white_noise'
  | 'brown_noise'
  | 'lofi'
  | 'piano';

export interface SoundConfig {
  id: SoundId;
  label: string;
  emoji: string;
  description: string;
}

export const AMBIENT_SOUNDS: SoundConfig[] = [
  { id: 'rain', label: 'Soft Rain', emoji: '🌧️', description: 'Gentle rain on a cozy window' },
  { id: 'thunder', label: 'Distant Thunder', emoji: '⛈️', description: 'Warm low rumbles & rain' },
  { id: 'fireplace', label: 'Fireplace', emoji: '🔥', description: 'Cozy hearth crackle' },
  { id: 'cafe', label: 'Study Cafe', emoji: '☕', description: 'Warm room ambience' },
  { id: 'forest', label: 'Misty Forest', emoji: '🌲', description: 'Soft breeze through leaves' },
  { id: 'ocean', label: 'Ocean Waves', emoji: '🌊', description: 'Slow rhythmic tide' },
  { id: 'white_noise', label: 'White Noise', emoji: '🤍', description: 'Clean focus masking' },
  { id: 'brown_noise', label: 'Brown Noise', emoji: '🤎', description: 'Deep calming static' },
  { id: 'lofi', label: 'Lo-Fi Chimes', emoji: '🎧', description: 'Warm ambient chord drift' },
  { id: 'piano', label: 'Soft Piano', emoji: '🎹', description: 'Gentle pentatonic notes' },
];

interface ActiveChannel {
  gain: GainNode;
  stop: () => void;
}

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private channels: Map<SoundId, ActiveChannel> = new Map();
  private volumes: Record<SoundId, number> = {
    rain: 0.45,
    thunder: 0.35,
    fireplace: 0.4,
    cafe: 0.35,
    forest: 0.4,
    ocean: 0.45,
    white_noise: 0.25,
    brown_noise: 0.35,
    lofi: 0.35,
    piano: 0.35,
  };

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      }
    }
    return buffer;
  }

  public start(id: SoundId) {
    if (this.channels.has(id)) return;
    const ctx = this.ensureContext();
    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volumes[id] * 0.5;
    masterGain.connect(ctx.destination);

    const disposables: Array<() => void> = [];

    if (id === 'white_noise' || id === 'brown_noise' || id === 'rain' || id === 'cafe' || id === 'forest' || id === 'thunder' || id === 'fireplace' || id === 'ocean') {
      const noiseType = id === 'white_noise' ? 'white' : id === 'brown_noise' || id === 'thunder' || id === 'ocean' ? 'brown' : 'pink';
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, noiseType);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      if (id === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.6;
      } else if (id === 'thunder') {
        filter.type = 'lowpass';
        filter.frequency.value = 260;
      } else if (id === 'fireplace') {
        filter.type = 'bandpass';
        filter.frequency.value = 650;
        filter.Q.value = 0.9;
      } else if (id === 'cafe') {
        filter.type = 'lowpass';
        filter.frequency.value = 780;
      } else if (id === 'forest') {
        filter.type = 'bandpass';
        filter.frequency.value = 520;
        filter.Q.value = 0.5;
      } else if (id === 'ocean') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = 220;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        disposables.push(() => {
          try { lfo.stop(); } catch {}
        });
      } else if (id === 'brown_noise') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 4800;
      }

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      disposables.push(() => {
        try { src.stop(); } catch {}
      });
    } else {
      // Musical ambient mode (lofi / piano)
      const pentatonic = id === 'piano' ? [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] : [220.0, 261.63, 329.63, 392.0, 440.0];
      let step = 0;
      const playNote = () => {
        if (!this.channels.has(id)) return;
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = id === 'piano' ? 'triangle' : 'sine';
        const freq = pentatonic[step % pentatonic.length];
        step += Math.floor(Math.random() * 2) + 1;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.15);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (id === 'piano' ? 2.4 : 3.2));
        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start();
        osc.stop(ctx.currentTime + 3.4);
      };
      playNote();
      const timer = window.setInterval(playNote, id === 'piano' ? 2100 : 2800);
      disposables.push(() => window.clearInterval(timer));
    }

    this.channels.set(id, {
      gain: masterGain,
      stop: () => {
        disposables.forEach((fn) => fn());
        masterGain.disconnect();
      },
    });
  }

  public stop(id: SoundId) {
    const ch = this.channels.get(id);
    if (ch) {
      ch.stop();
      this.channels.delete(id);
    }
  }

  public toggle(id: SoundId): boolean {
    if (this.channels.has(id)) {
      this.stop(id);
      return false;
    }
    this.start(id);
    return true;
  }

  public stopAll() {
    Array.from(this.channels.keys()).forEach((id) => this.stop(id));
  }

  public setVolume(id: SoundId, vol: number) {
    this.volumes[id] = Math.max(0, Math.min(1, vol));
    const ch = this.channels.get(id);
    if (ch && this.ctx) {
      ch.gain.gain.setTargetAtTime(this.volumes[id] * 0.5, this.ctx.currentTime, 0.05);
    }
  }

  public getVolume(id: SoundId): number {
    return this.volumes[id];
  }

  public isPlaying(id: SoundId): boolean {
    return this.channels.has(id);
  }

  public getActiveIds(): SoundId[] {
    return Array.from(this.channels.keys());
  }

  public playChime() {
    try {
      const ctx = this.ensureContext();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        g.gain.setValueAtTime(0.001, start);
        g.gain.exponentialRampToValueAtTime(0.18, start + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.85);
      });
    } catch {
      // Ignore audio errors if blocked
    }
  }
}

export const soundEngine = new AmbientSoundEngine();
