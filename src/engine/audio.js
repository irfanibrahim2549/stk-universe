// Procedural Web Audio API Sound Engine (zero external audio files needed)

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.lastStepTime = 0;
    this.ambientTimer = 0;
    this.trafficTimer = 1.6;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.28;
    this.masterGain.connect(this.ctx.destination);
    this.enabled = true;
  }

  setEnabled(flag) {
    if (flag) {
      this.init();
      this.enabled = true;
      if (this.masterGain) this.masterGain.gain.setTargetAtTime(0.28, this.ctx.currentTime, 0.08);
    } else {
      this.enabled = false;
      if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.08);
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  canPlay() {
    return this.enabled && this.ctx && this.ctx.state === 'running';
  }

  playFootstep(surface = 'paving') {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepTime < 0.24) return;
    this.lastStepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const baseFreq = surface === 'grass' ? 115 : surface === 'road' ? 165 : 140;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.055);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playCoin() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    [880, 1318.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.18, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.25);
    });
  }

  playSizzle() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.42);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3400;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playEat() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    [320, 420, 560].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.09);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + i * 0.09 + 0.08);
      gain.gain.setValueAtTime(0.14, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.15);
    });
  }

  playKentongan(force = false) {
    if (force && !this.ctx) {
      this.init();
    } else if (force && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!force && !this.canPlay()) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const dest = force ? this.ctx.destination : this.masterGain;
    const volScale = force ? 0.36 : 1.0;

    // Authentic hollow bamboo kentongan: resonant body + wooden harmonic + mallet knock!
    [0, 0.22, 0.44].forEach((offset, idx) => {
      const t = now + offset;
      const baseFreq = idx === 2 ? 495 : idx === 1 ? 430 : 410;

      // Hollow bamboo fundamental
      const osc1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq * 1.15, t);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.78, t + 0.13);
      g1.gain.setValueAtTime(0.45 * volScale, t);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc1.connect(g1);
      g1.connect(dest);
      osc1.start(t);
      osc1.stop(t + 0.2);

      // Hollow woody overtone (makes it sound like slit bamboo, not a beep!)
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 2.42, t);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, t + 0.08);
      g2.gain.setValueAtTime(0.24 * volScale, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc2.connect(g2);
      g2.connect(dest);
      osc2.start(t);
      osc2.stop(t + 0.12);

      // Crisp short wood-tap transient noise
      const clickLen = Math.floor(this.ctx.sampleRate * 0.025);
      const buf = this.ctx.createBuffer(1, clickLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < clickLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.28));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1100, t);
      bp.Q.setValueAtTime(3.2, t);
      const gn = this.ctx.createGain();
      gn.gain.setValueAtTime(0.35 * volScale, t);
      noise.connect(bp);
      bp.connect(gn);
      gn.connect(dest);
      noise.start(t);
    });
  }

  playMeow() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(790, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.34);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playGuitarChord() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    // Cozy Cmaj9 arpeggio
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.14, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 1.15);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 1.2);
    });
  }

  playClick() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.04);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playDoor() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    [330, 440].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.17);
    });
  }

  playPsBlip() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.setValueAtTime(freq * 1.25, now + 0.045);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playWrench() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980 + Math.random() * 260, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playCalmChime() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    [392.0, 523.25, 659.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.09, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.14 + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.88);
    });
  }

  playChessClick() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.04);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playComplete() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.16, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.36);
    });
  }

  // Subtle Surabaya outdoor street traffic pass-by (whoosh + rare soft horn)
  playTrafficPassby() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const isMotor = Math.random() < 0.55;
    const dur = isMotor ? 1.15 : 1.55;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isMotor ? 460 : 280, now);
    filter.frequency.exponentialRampToValueAtTime(isMotor ? 210 : 120, now + dur);
    filter.Q.value = isMotor ? 1.8 : 0.9;

    const gain = this.ctx.createGain();
    const peak = isMotor ? 0.045 : 0.055;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + dur * 0.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Subtle distant motor hum harmonic
    if (isMotor) {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(118 + Math.random() * 35, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + dur);
      og.gain.setValueAtTime(0.001, now);
      og.gain.linearRampToValueAtTime(0.012, now + dur * 0.4);
      og.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(og);
      og.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    // Rare friendly Surabaya horn ("tin-tin!") ~22% chance
    if (Math.random() < 0.22) {
      const hStart = now + 0.15 + Math.random() * 0.35;
      [0, 0.14].forEach((off) => {
        [392, 493.88].forEach((freq) => {
          const osc = this.ctx.createOscillator();
          const hg = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, hStart + off);
          hg.gain.setValueAtTime(0.018, hStart + off);
          hg.gain.exponentialRampToValueAtTime(0.0008, hStart + off + 0.09);
          osc.connect(hg);
          hg.connect(this.masterGain);
          osc.start(hStart + off);
          osc.stop(hStart + off + 0.1);
        });
      });
    }
  }

  // Periodic subtle ambient sound (morning bird chirp, night cricket, & outdoor traffic vibes!)
  tickAmbient(dt, phase) {
    if (!this.canPlay()) return;

    // Outdoor traffic vibes (active whenever player is outside!)
    this.trafficTimer -= dt;
    if (this.trafficTimer <= 0) {
      this.trafficTimer = (phase === 'malam' ? 4.4 : 2.6) + Math.random() * 3.0;
      this.playTrafficPassby();
    }

    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;

    if (phase === 'malam') {
      this.ambientTimer = 3.2 + Math.random() * 3.5;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4200 + (i % 2) * 180, now + i * 0.06);
        gain.gain.setValueAtTime(0.018, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.06 + 0.045);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.05);
      }
    } else if (phase === 'pagi') {
      this.ambientTimer = 4.0 + Math.random() * 4.5;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1650, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(1950, now + 0.16);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      this.ambientTimer = 4.5;
    }
  }
}
