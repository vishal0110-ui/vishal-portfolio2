/**
 * Lightweight synthesized mechanical cassette SFX using Web Audio API.
 * Strictly tactile hardware sounds (pencil click, button clack, gentle reel ticks,
 * fast tape rewind whir, stop snap). Zero fake voice synthesis.
 */
class TapeSfxEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastTickMs = 0;
    this.lastSosMs = 0;
    this.tickBuf = null;
    this.realTickBuf = null;
    this.realTickLoading = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const n = Math.floor(this.ctx.sampleRate * 0.018);
      this.tickBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.tickBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.realTickBuf && !this.realTickLoading) {
      this.loadRealScrollTick('/audio/scroll-tick.wav');
    }
    return this.ctx;
  }

  loadRealScrollTick(url) {
    if (this.realTickLoading || !this.ctx) return;
    this.realTickLoading = true;
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
      .then((decoded) => {
        if (decoded) this.realTickBuf = decoded;
      })
      .catch(() => {});
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
  }

  noiseBurst(duration = 0.045, freq = 1400, gainPeak = 0.09, q = 1.6) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
  }

  // Sharp wooden pencil clicking into the cassette reel hub
  playPencilInsert() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.noiseBurst(0.05, 1900, 0.14, 2.2);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(98, t + 0.065);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  // Subtle plastic eject click when pencil releases
  playPencilEject() {
    this.noiseBurst(0.038, 1200, 0.1, 1.8);
  }

  // Tactile recessed cassette deck key press (Hear it / Play / Read it)
  playDeckClick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.noiseBurst(0.03, 2400, 0.12, 2.5);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.05);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  // Chunky spring-loaded STOP snap
  playDeckStop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.noiseBurst(0.06, 900, 0.18, 1.2);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = 'square';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.07);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Playful Morse-style S-O-S warning beep when user tries to scroll before clicking the pencil!
  playSos() {
    const now = performance.now();
    if (now - this.lastSosMs < 820) return;
    this.lastSosMs = now;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const pattern = [
      [0.0, 0.06, 740],
      [0.10, 0.06, 740],
      [0.20, 0.06, 740],
      [0.32, 0.12, 590],
      [0.48, 0.12, 590],
    ];
    pattern.forEach(([offset, dur, freq]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0 + offset);
      gain.gain.setValueAtTime(0.0001, t0 + offset);
      gain.gain.exponentialRampToValueAtTime(0.085, t0 + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + offset);
      osc.stop(t0 + offset + dur + 0.01);
    });
  }

  // Soft gear-tick as user scrolls and winds cassette reel
  playReelTick() {
    const now = performance.now();
    if (now - this.lastTickMs < 62) return;
    this.lastTickMs = now;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    if (this.realTickBuf) {
      src.buffer = this.realTickBuf;
      src.playbackRate.value = 0.94 + Math.random() * 0.13;
      g.gain.value = 0.42;
      src.connect(g);
      g.connect(ctx.destination);
      src.start(ctx.currentTime);
      return;
    }
    if (!this.tickBuf) return;
    src.buffer = this.tickBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2600 + Math.random() * 400;
    f.Q.value = 3.0;
    g.gain.value = 0.028;
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(ctx.currentTime);
  }

  // Gentle soft click when flipping Social card deck
  playCardSlide() {
    this.noiseBurst(0.04, 1500, 0.07, 1.4);
  }

  // Classic cassette fast-rewind whir sweep
  playRewindWhir(durationSec = 1.6) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.25);
    osc.frequency.linearRampToValueAtTime(470, t + Math.max(0.35, durationSec - 0.18));
    osc.frequency.exponentialRampToValueAtTime(110, t + durationSec);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.055, t + 0.12);
    gain.gain.setValueAtTime(0.05, t + Math.max(0.2, durationSec - 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + durationSec + 0.02);

    // Clicking start & end latches
    this.playDeckClick();
    window.setTimeout(() => this.playDeckStop(), Math.max(120, durationSec * 1000 - 40));
  }
}

export const tapeSfx = new TapeSfxEngine();
