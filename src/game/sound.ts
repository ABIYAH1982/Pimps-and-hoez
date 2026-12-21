let audioCtx: AudioContext | null = null;
let muted = false;
const shotListeners = new Set<() => void>();

export function subscribeShotEffect(listener: () => void): () => void {
  shotListeners.add(listener);
  return () => {
    shotListeners.delete(listener);
  };
}

function emitShotEvent() {
  if (typeof window === 'undefined') return;
  window.setTimeout(() => {
    shotListeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore listener error
      }
    });
  }, 10);
}

export function setMuted(value: boolean) {
  muted = value;
}

export function isMuted(): boolean {
  return muted;
}

function getCtx(): AudioContext | null {
  try {
    if (muted || typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => undefined);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(freq: number, endFreq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted mobile WebViews
  }
}

export const sfx = {
  draw() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Crisp card sliding whoosh (filtered noise sweep)
      const wLen = Math.floor(ctx.sampleRate * 0.12);
      const wBuf = ctx.createBuffer(1, wLen, ctx.sampleRate);
      const wData = wBuf.getChannelData(0);
      for (let i = 0; i < wLen; i++) {
        const env = i < 100 ? i / 100 : Math.pow(1 - i / wLen, 2.8);
        wData[i] = (Math.random() * 2 - 1) * env;
      }
      const wSrc = ctx.createBufferSource();
      wSrc.buffer = wBuf;
      const wFilt = ctx.createBiquadFilter();
      wFilt.type = 'bandpass';
      wFilt.frequency.setValueAtTime(3200, now);
      wFilt.frequency.exponentialRampToValueAtTime(850, now + 0.11);
      wFilt.Q.setValueAtTime(1.8, now);
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.35, now);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      wSrc.connect(wFilt);
      wFilt.connect(wGain);
      wGain.connect(ctx.destination);
      wSrc.start(now);

      // 2. Snappy casino card flick / snap
      const snap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(620, now + 0.02);
      snap.frequency.exponentialRampToValueAtTime(180, now + 0.08);
      snapGain.gain.setValueAtTime(0.42, now + 0.02);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      snap.connect(snapGain);
      snapGain.connect(ctx.destination);
      snap.start(now + 0.02);
      snap.stop(now + 0.1);

      // 3. Sparkling golden arpeggio chimes (E6, G#6, B6, E7)
      [1318.51, 1661.22, 1975.53, 2637.02].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const tStart = now + 0.06 + idx * 0.055;
        osc.frequency.setValueAtTime(freq, tStart);
        g.gain.setValueAtTime(0.001, tStart);
        g.gain.linearRampToValueAtTime(0.05, tStart + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, tStart + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(tStart);
        osc.stop(tStart + 0.3);
      });
    } catch {
      // ignore audio error
    }
  },
  move() {
    playTone(210, 290, 0.08, 'sine', 0.05);
  },
  gain() {
    playTone(523.25, 523.25, 0.08, 'triangle', 0.06, 0);
    playTone(659.25, 659.25, 0.1, 'triangle', 0.06, 0.07);
    playTone(783.99, 783.99, 0.16, 'triangle', 0.07, 0.14);
  },
  loss() {
    playTone(240, 140, 0.18, 'sawtooth', 0.045, 0);
    playTone(170, 95, 0.22, 'sawtooth', 0.04, 0.1);
  },
  shot(opts?: { skipOverlay?: boolean }) {
    if (!opts?.skipOverlay) {
      emitShotEvent();
    }
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Sharp gunpowder muzzle crack (bandpass-filtered white noise burst)
      const crackLen = Math.floor(ctx.sampleRate * 0.14);
      const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
      const crackData = crackBuf.getChannelData(0);
      for (let i = 0; i < crackLen; i++) {
        const env = Math.pow(1 - i / crackLen, 3.2);
        crackData[i] = (Math.random() * 2 - 1) * env;
      }
      const crackSrc = ctx.createBufferSource();
      crackSrc.buffer = crackBuf;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(1650, now);
      crackFilter.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      crackFilter.Q.setValueAtTime(0.85, now);
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.95, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crackSrc.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(ctx.destination);
      crackSrc.start(now);

      // 2. Heavy punch / chest thump (rapid sub-bass drop)
      const punch = ctx.createOscillator();
      const punchGain = ctx.createGain();
      punch.type = 'triangle';
      punch.frequency.setValueAtTime(175, now);
      punch.frequency.exponentialRampToValueAtTime(34, now + 0.12);
      punchGain.gain.setValueAtTime(0.75, now);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      punch.connect(punchGain);
      punchGain.connect(ctx.destination);
      punch.start(now);
      punch.stop(now + 0.15);

      // 3. Reverberating street bang tail
      const tailLen = Math.floor(ctx.sampleRate * 0.52);
      const tailBuf = ctx.createBuffer(1, tailLen, ctx.sampleRate);
      const tailData = tailBuf.getChannelData(0);
      for (let i = 0; i < tailLen; i++) {
        const env = Math.pow(1 - i / tailLen, 2.1);
        tailData[i] = (Math.random() * 2 - 1) * env;
      }
      const tailSrc = ctx.createBufferSource();
      tailSrc.buffer = tailBuf;
      const tailFilter = ctx.createBiquadFilter();
      tailFilter.type = 'lowpass';
      tailFilter.frequency.setValueAtTime(2100, now + 0.01);
      tailFilter.frequency.exponentialRampToValueAtTime(260, now + 0.5);
      const tailGain = ctx.createGain();
      tailGain.gain.setValueAtTime(0.45, now + 0.01);
      tailGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      tailSrc.connect(tailFilter);
      tailFilter.connect(tailGain);
      tailGain.connect(ctx.destination);
      tailSrc.start(now + 0.01);
    } catch {
      // ignore Web Audio failure
    }
  },
  gunDraw() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp metallic pistol slide rack ("CLICK-CLACK!")
      const rack = (offset: number, freq: number, dur: number) => {
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = i < 40 ? i / 40 : Math.pow(1 - i / len, 3.0);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(freq, now + offset);
        bp.Q.setValueAtTime(3.2, now + offset);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.42, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now + offset);

        const ping = ctx.createOscillator();
        const pg = ctx.createGain();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(freq * 0.65, now + offset);
        ping.frequency.exponentialRampToValueAtTime(freq * 0.25, now + offset + 0.045);
        pg.gain.setValueAtTime(0.18, now + offset);
        pg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
        ping.connect(pg);
        pg.connect(ctx.destination);
        ping.start(now + offset);
        ping.stop(now + offset + 0.06);
      };

      rack(0, 2900, 0.055);
      rack(0.095, 2100, 0.065);
    } catch {
      // ignore audio error
    }
  },
  hilariousDeath() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Classic cartoon falling slide whistle ("fweeeeee-ooooh!")
      const whistle = ctx.createOscillator();
      const wg = ctx.createGain();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(1080, now + 0.12);
      whistle.frequency.exponentialRampToValueAtTime(210, now + 0.92);
      wg.gain.setValueAtTime(0.001, now + 0.12);
      wg.gain.linearRampToValueAtTime(0.095, now + 0.17);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      whistle.connect(wg);
      wg.connect(ctx.destination);
      whistle.start(now + 0.12);
      whistle.stop(now + 0.98);

      // 2. Comedic pavement flop thud + tiny spring boing!
      const thud = ctx.createOscillator();
      const tg = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(135, now + 0.9);
      thud.frequency.exponentialRampToValueAtTime(36, now + 1.12);
      tg.gain.setValueAtTime(0.65, now + 0.9);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      thud.connect(tg);
      tg.connect(ctx.destination);
      thud.start(now + 0.9);
      thud.stop(now + 1.18);

      const boing = ctx.createOscillator();
      const bg = ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(185, now + 1.0);
      boing.frequency.exponentialRampToValueAtTime(290, now + 1.12);
      boing.frequency.exponentialRampToValueAtTime(150, now + 1.28);
      bg.gain.setValueAtTime(0.09, now + 1.0);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      boing.connect(bg);
      bg.connect(ctx.destination);
      boing.start(now + 1.0);
      boing.stop(now + 1.32);

      // 3. Mini dramatic funeral organ "dun... dun... dunnn..."
      const funeral: Array<{ t: number; d: number; notes: number[] }> = [
        { t: 1.32, d: 0.28, notes: [196.0, 233.08, 293.66] }, // Gm
        { t: 1.66, d: 0.26, notes: [196.0, 233.08, 293.66] }, // Gm
        { t: 1.98, d: 0.85, notes: [174.61, 220.0, 261.63] }, // F (dramatic drop)
      ];
      for (const chord of funeral) {
        for (const freq of chord.notes) {
          const osc = ctx.createOscillator();
          const filt = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + chord.t);
          filt.type = 'lowpass';
          filt.frequency.setValueAtTime(620, now + chord.t);
          g.gain.setValueAtTime(0.001, now + chord.t);
          g.gain.linearRampToValueAtTime(0.032, now + chord.t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + chord.t + chord.d);
          osc.connect(filt);
          filt.connect(g);
          g.connect(ctx.destination);
          osc.start(now + chord.t);
          osc.stop(now + chord.t + chord.d + 0.04);
        }
      }
    } catch {
      // ignore audio error
    }
  },
  upgrade() {
    playTone(440, 440, 0.07, 'triangle', 0.06, 0);
    playTone(554.37, 554.37, 0.07, 'triangle', 0.06, 0.06);
    playTone(659.25, 659.25, 0.09, 'triangle', 0.06, 0.12);
    playTone(880, 880, 0.22, 'triangle', 0.07, 0.19);
  },
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, f, 0.22, 'triangle', 0.07, idx * 0.1);
    });
  },
  slap() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Sharp palm-to-cheek transient SMACK (bandpass white noise snap)
      const len = Math.floor(ctx.sampleRate * 0.11);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = i < 120 ? i / 120 : Math.pow(1 - i / len, 3.6);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now);
      bp.frequency.exponentialRampToValueAtTime(750, now + 0.09);
      bp.Q.setValueAtTime(1.1, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.95, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // 2. Crisp skin slap pop (fast mid-low thwack transient)
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'triangle';
      pop.frequency.setValueAtTime(340, now);
      pop.frequency.exponentialRampToValueAtTime(95, now + 0.065);
      popGain.gain.setValueAtTime(0.65, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      pop.connect(popGain);
      popGain.connect(ctx.destination);
      pop.start(now);
      pop.stop(now + 0.08);
    } catch {
      // ignore Web Audio failure
    }
  },
  punch() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Heavy low-end chest thump boom (deep sub-bass impact)
      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(160, now);
      thump.frequency.exponentialRampToValueAtTime(36, now + 0.16);
      thumpGain.gain.setValueAtTime(1.0, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      thump.connect(thumpGain);
      thumpGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.24);

      // 2. Crisp knuckle/jacket impact crunch (low-mid bandpass noise burst)
      const len = Math.floor(ctx.sampleRate * 0.13);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = i < 80 ? i / 80 : Math.pow(1 - i / len, 3.0);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(680, now);
      bp.frequency.exponentialRampToValueAtTime(180, now + 0.12);
      bp.Q.setValueAtTime(1.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.88, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // 3. Quick wind-knocked-out "oof" resonance
      const oof = ctx.createOscillator();
      const oofGain = ctx.createGain();
      oof.type = 'triangle';
      oof.frequency.setValueAtTime(210, now + 0.04);
      oof.frequency.exponentialRampToValueAtTime(115, now + 0.2);
      oofGain.gain.setValueAtTime(0.18, now + 0.04);
      oofGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      oof.connect(oofGain);
      oofGain.connect(ctx.destination);
      oof.start(now + 0.04);
      oof.stop(now + 0.24);
    } catch {
      // ignore Web Audio failure
    }
  },
  comedyLoss() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Snappy record scratch (short filtered noise burst sweeping up then down)
    const scratchLen = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, scratchLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < scratchLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / scratchLen);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(5, now);
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.22);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 2. Classic sad trombone: "Wah - Wah - Wah - Waaaaah!"
    const notes: Array<{ start: number; dur: number; f1: number; f2: number; vibrato?: boolean }> = [
      { start: 0.26, dur: 0.24, f1: 293.66, f2: 277.18 }, // D4 -> C#4
      { start: 0.54, dur: 0.24, f1: 277.18, f2: 261.63 }, // C#4 -> C4
      { start: 0.82, dur: 0.24, f1: 261.63, f2: 246.94 }, // C4 -> B3
      { start: 1.1, dur: 0.68, f1: 246.94, f2: 196.0, vibrato: true }, // B3 -> G3 slide
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const tFilt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f1, now + n.start);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.start + n.dur);

      if (n.vibrato) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(6.5, now + n.start);
        lfoGain.gain.setValueAtTime(5.5, now + n.start);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(now + n.start);
        lfo.stop(now + n.start + n.dur + 0.04);
      }

      tFilt.type = 'lowpass';
      tFilt.frequency.setValueAtTime(920, now + n.start);
      tFilt.frequency.exponentialRampToValueAtTime(360, now + n.start + n.dur);

      g.gain.setValueAtTime(0.001, now + n.start);
      g.gain.linearRampToValueAtTime(0.09, now + n.start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc.connect(tFilt);
      tFilt.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.04);
    }
  },
  carRide() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Classic double horn "beep-beep!"
    for (const offset of [0.12, 0.34]) {
      for (const freq of [392, 493.88]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1400, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.032, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(filt);
        filt.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.16);
      }
    }

    // 2. Smooth low engine purr revving off
    const eng = ctx.createOscillator();
    const engFilt = ctx.createBiquadFilter();
    const engGain = ctx.createGain();
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(58, now + 0.42);
    eng.frequency.exponentialRampToValueAtTime(102, now + 1.05);
    eng.frequency.exponentialRampToValueAtTime(76, now + 2.15);
    engFilt.type = 'lowpass';
    engFilt.frequency.setValueAtTime(220, now + 0.42);
    engGain.gain.setValueAtTime(0.001, now + 0.42);
    engGain.gain.linearRampToValueAtTime(0.06, now + 0.65);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 2.35);
    eng.connect(engFilt);
    engFilt.connect(engGain);
    engGain.connect(ctx.destination);
    eng.start(now + 0.42);
    eng.stop(now + 2.4);
  },
  carBoard() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Key-fob luxury double chirp
    [0.02, 0.11].forEach((offset, idx) => {
      playTone(idx === 0 ? 1180 : 1480, idx === 0 ? 1240 : 1560, 0.055, 'sine', 0.04, offset);
    });

    // 2. Crisp car door close thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(145, now + 0.92);
    thud.frequency.exponentialRampToValueAtTime(38, now + 1.08);
    thudGain.gain.setValueAtTime(0.28, now + 0.92);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now + 0.92);
    thud.stop(now + 1.12);

    // 3. Soft low engine idle purr wake-up
    const eng = ctx.createOscillator();
    const engFilt = ctx.createBiquadFilter();
    const engGain = ctx.createGain();
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(48, now + 1.12);
    eng.frequency.exponentialRampToValueAtTime(76, now + 1.38);
    eng.frequency.exponentialRampToValueAtTime(56, now + 1.75);
    engFilt.type = 'lowpass';
    engFilt.frequency.setValueAtTime(185, now + 1.12);
    engGain.gain.setValueAtTime(0.001, now + 1.12);
    engGain.gain.linearRampToValueAtTime(0.045, now + 1.24);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    eng.connect(engFilt);
    engFilt.connect(engGain);
    engGain.connect(ctx.destination);
    eng.start(now + 1.12);
    eng.stop(now + 1.84);
  },
  carArrival() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Subtle hydraulic pneumatic hiss
    const hissLen = Math.floor(ctx.sampleRate * 0.22);
    const hissBuf = ctx.createBuffer(1, hissLen, ctx.sampleRate);
    const hissData = hissBuf.getChannelData(0);
    for (let i = 0; i < hissLen; i++) {
      const env = Math.pow(1 - i / hissLen, 2.2);
      hissData[i] = (Math.random() * 2 - 1) * env;
    }
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = hissBuf;
    const hissFilt = ctx.createBiquadFilter();
    hissFilt.type = 'highpass';
    hissFilt.frequency.setValueAtTime(2200, now);
    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.08, now);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    hissSrc.connect(hissFilt);
    hissFilt.connect(hissGain);
    hissGain.connect(ctx.destination);
    hissSrc.start(now);

    // 2. Smooth gold arrival chime as character steps out
    playTone(523.25, 587.33, 0.14, 'triangle', 0.055, 0.14);
    playTone(783.99, 1046.5, 0.22, 'sine', 0.05, 0.22);
  },
  diceRoll() {
    // Crisp wooden dice rattle taps followed by a bright settle click
    [0, 0.065, 0.13, 0.21, 0.3, 0.41].forEach((delay, idx) => {
      const f = 320 + Math.random() * 240 + idx * 18;
      playTone(f, f * 0.55, 0.045, 'triangle', 0.055, delay);
    });
    playTone(587.33, 880, 0.11, 'triangle', 0.05, 0.54);
  },
  jobHooray() {
    // Festive celebratory arpeggio + twinkling sparkle chimes
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      playTone(freq, freq, 0.18, 'triangle', 0.075, idx * 0.085);
    });
    [1568, 2093, 1760, 2349].forEach((freq, idx) => {
      playTone(freq, freq * 1.04, 0.14, 'sine', 0.04, 0.42 + idx * 0.11);
    });
  },
  showdownClash() {
    // Dramatic brass showdown sting: low impact hit + rising ominous brass chord
    playTone(130.81, 65.41, 0.28, 'sawtooth', 0.08, 0); // C3 drop
    [164.81, 196.0, 246.94, 329.63].forEach((f, idx) => {
      playTone(f, f, 0.35, 'sawtooth', 0.05, 0.08 + idx * 0.04);
    });
  },
  eviction() {
    // Comedic horn slide + thud: "Wah-wah-bonk!"
    playTone(260, 140, 0.18, 'sawtooth', 0.06, 0);
    playTone(180, 80, 0.22, 'triangle', 0.07, 0.14);
  },
  tireSkirt() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      // High-pitched rubber tire squeal + screechy chirp ("SKRRRRT!")
      const screech = ctx.createOscillator();
      const screechFilt = ctx.createBiquadFilter();
      const screechGain = ctx.createGain();
      screech.type = 'sawtooth';
      screech.frequency.setValueAtTime(1180, now);
      screech.frequency.exponentialRampToValueAtTime(1640, now + 0.16);
      screech.frequency.exponentialRampToValueAtTime(980, now + 0.56);
      screechFilt.type = 'bandpass';
      screechFilt.frequency.setValueAtTime(1550, now);
      screechFilt.Q.setValueAtTime(4.2, now);
      screechGain.gain.setValueAtTime(0.001, now);
      screechGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      screechGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      screech.connect(screechFilt);
      screechFilt.connect(screechGain);
      screechGain.connect(ctx.destination);
      screech.start(now);
      screech.stop(now + 0.6);

      // Filtered asphalt skid texture
      const skidLen = Math.floor(ctx.sampleRate * 0.45);
      const skidBuf = ctx.createBuffer(1, skidLen, ctx.sampleRate);
      const skidData = skidBuf.getChannelData(0);
      for (let i = 0; i < skidLen; i++) {
        skidData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / skidLen, 1.5);
      }
      const skidSrc = ctx.createBufferSource();
      skidSrc.buffer = skidBuf;
      const skidBp = ctx.createBiquadFilter();
      skidBp.type = 'bandpass';
      skidBp.frequency.setValueAtTime(2600, now);
      skidBp.Q.setValueAtTime(2.6, now);
      const skidGain = ctx.createGain();
      skidGain.gain.setValueAtTime(0.24, now);
      skidGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      skidSrc.connect(skidBp);
      skidBp.connect(skidGain);
      skidGain.connect(ctx.destination);
      skidSrc.start(now);

      // Quick rev-up peel out engine roar
      playTone(68, 185, 0.45, 'sawtooth', 0.07, 0.08);
    } catch {
      // ignore Web Audio failure
    }
  },
  evilLaugh() {
    // Cartoon villain cackle ("HA-HA-HA-HAAA!") as getaway car rides back laughing
    const syllables = [
      { delay: 0.04, startF: 360, endF: 280, dur: 0.14 },
      { delay: 0.22, startF: 410, endF: 310, dur: 0.14 },
      { delay: 0.4, startF: 470, endF: 340, dur: 0.15 },
      { delay: 0.59, startF: 540, endF: 260, dur: 0.34 },
    ];
    for (const s of syllables) {
      playTone(s.startF, s.endF, s.dur, 'sawtooth', 0.055, s.delay);
      playTone(s.startF * 1.5, s.endF * 1.4, s.dur, 'triangle', 0.04, s.delay);
    }
  },
};
