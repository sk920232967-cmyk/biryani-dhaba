/**
 * Pure Web Audio API procedural soundscape:
 * Warm low-frequency royal tanpura drone + subtle charcoal crackle & brass chime on unseal.
 */
export class HearthAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.crackleTimer = null;
  }

  toggle() {
    if (!this.enabled) {
      this.#start();
      return true;
    } else {
      this.#stop();
      return false;
    }
  }

  #start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.14, this.ctx.currentTime + 1.2);
    this.masterGain.connect(this.ctx.destination);

    // Warm D-A harmonic drone
    this.oscs = [73.42, 110.0, 146.83].map((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      gain.gain.value = idx === 0 ? 0.36 : 0.18;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      return osc;
    });

    // Subtle charcoal ember crackles
    this.crackleTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      if (Math.random() > 0.55) this.#playCrackle();
    }, 260);

    this.enabled = true;
  }

  #playCrackle() {
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.035;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800 + Math.random() * 2200;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06 + Math.random() * 0.06;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playSealChime() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 1.1);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.25);
  }

  #stop() {
    this.enabled = false;
    if (this.crackleTimer) {
      clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.oscs) {
      this.oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      this.oscs = [];
    }
    if (this.masterGain) {
      this.masterGain.disconnect();
    }
  }
}
