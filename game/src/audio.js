// audio.js — one job: every sound, synthesized live with WebAudio.
// No audio files, no network. M toggles mute.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type = 'square', vol = 0.12, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  jump() { this.tone(320, 0.16, 'square', 0.10, 260); }
  gobble() {
    this.tone(520, 0.09, 'square', 0.12, -120);
    setTimeout(() => this.tone(620, 0.09, 'square', 0.12, -140), 110);
  }
  corn() { this.tone(880, 0.1, 'sine', 0.14, 220); }
  hit() { this.tone(140, 0.3, 'sawtooth', 0.18, -70); }
  alarm() {
    this.tone(660, 0.12, 'square', 0.12, 0);
    setTimeout(() => this.tone(660, 0.12, 'square', 0.12, 0), 160);
  }
  win() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.14, 0), i * 140));
  }
  caught() {
    [392, 370, 349, 311].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.10, -20), i * 200));
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
