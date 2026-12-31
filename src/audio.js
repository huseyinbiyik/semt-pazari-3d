export const SoundFX = {
  ctx: null,
  muted: false,
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  tone(freq, dur, type = 'sine', vol = 0.13, delay = 0, freqEnd = null) {
    const ac = this.ensure();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  },
  clickNote() { this.tone(523.25, 0.11, 'triangle', 0.12, 0, 587.33); },
  buySuccess() {
    this.tone(240, 0.06, 'triangle', 0.12, 0, 420);
    this.tone(659.25, 0.18, 'sine', 0.14, 0.03);
    this.tone(987.77, 0.28, 'sine', 0.13, 0.11);
  },
  buyDenied() {
    this.tone(210, 0.1, 'square', 0.05, 0, 145);
    this.tone(155, 0.14, 'triangle', 0.09, 0.07, 110);
  },
  lapFanfare() {
    this.tone(293.66, 0.15, 'triangle', 0.13, 0);
    this.tone(369.99, 0.15, 'triangle', 0.13, 0.12);
    this.tone(440.00, 0.30, 'triangle', 0.15, 0.24);
  },
  victoryFanfare(score) {
    if (score >= 70) {
      [392.0, 493.88, 587.33, 783.99].forEach((n, i) => this.tone(n, 0.28, 'triangle', 0.14, i * 0.1));
      this.tone(987.77, 0.42, 'sine', 0.1, 0.38);
    } else if (score >= 40) {
      this.tone(392.0, 0.18, 'triangle', 0.12, 0);
      this.tone(440.0, 0.18, 'triangle', 0.12, 0.14);
      this.tone(523.25, 0.32, 'triangle', 0.13, 0.28);
    } else {
      this.tone(293.66, 0.22, 'sawtooth', 0.055, 0, 277);
      this.tone(261.63, 0.22, 'sawtooth', 0.055, 0.22, 246);
      this.tone(220.00, 0.42, 'sawtooth', 0.055, 0.44, 185);
    }
  }
};
