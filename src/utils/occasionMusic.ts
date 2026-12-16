import { useEffect } from 'react';

export type OccasionSongKey =
  | 'birthday'
  | 'anniversary'
  | 'girlfriend'
  | 'proposal'
  | 'bestfriend'
  | 'apology'
  | 'photopuzzle';

interface NoteStep {
  freq: number;
  durBeats: number;
  chord?: number[];
}

interface SongConfig {
  stepMs: number;
  wave: OscillatorType;
  subWave: OscillatorType;
  notes: NoteStep[];
}

const NOTE: Record<string, number> = {
  R: 0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
};

const CHORD_C = [NOTE.C3, NOTE.E3, NOTE.G3];
const CHORD_F = [NOTE.F3, NOTE.A3, NOTE.C4];
const CHORD_G = [NOTE.G3, NOTE.B3, NOTE.D4];
const CHORD_AM = [NOTE.A3, NOTE.C4, NOTE.E4];
const CHORD_DM = [NOTE.D3, NOTE.F3, NOTE.A3];
const CHORD_EM = [NOTE.E3, NOTE.G3, NOTE.B3];
const CHORD_BB = [NOTE.Bb3, NOTE.D4, NOTE.F4];
const CHORD_D = [NOTE.D3, NOTE.Fs4, NOTE.A3];
const CHORD_A = [NOTE.A3, NOTE.Cs4, NOTE.E4];
const CHORD_BM = [NOTE.B3, NOTE.D4, NOTE.Fs4];

const SONGS: Record<OccasionSongKey, SongConfig> = {
  birthday: {
    stepMs: 360,
    wave: 'triangle',
    subWave: 'sine',
    notes: [
      { freq: NOTE.G4, durBeats: 1, chord: CHORD_C },
      { freq: NOTE.G4, durBeats: 1 },
      { freq: NOTE.A4, durBeats: 2 },
      { freq: NOTE.G4, durBeats: 2 },
      { freq: NOTE.C5, durBeats: 2, chord: CHORD_F },
      { freq: NOTE.B4, durBeats: 3, chord: CHORD_G },
      { freq: NOTE.G4, durBeats: 1, chord: CHORD_G },
      { freq: NOTE.G4, durBeats: 1 },
      { freq: NOTE.A4, durBeats: 2 },
      { freq: NOTE.G4, durBeats: 2 },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.C5, durBeats: 3, chord: CHORD_C },
      { freq: NOTE.G4, durBeats: 1, chord: CHORD_C },
      { freq: NOTE.G4, durBeats: 1 },
      { freq: NOTE.G5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.E5, durBeats: 2 },
      { freq: NOTE.C5, durBeats: 2, chord: CHORD_F },
      { freq: NOTE.B4, durBeats: 2 },
      { freq: NOTE.A4, durBeats: 3, chord: CHORD_F },
      { freq: NOTE.F5, durBeats: 1, chord: CHORD_F },
      { freq: NOTE.F5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.C5, durBeats: 2 },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.C5, durBeats: 4, chord: CHORD_C },
    ],
  },
  anniversary: {
    stepMs: 540,
    wave: 'sine',
    subWave: 'triangle',
    notes: [
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 2 },
      { freq: NOTE.G4, durBeats: 1 },
      { freq: NOTE.A4, durBeats: 2, chord: CHORD_AM },
      { freq: NOTE.B4, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 3, chord: CHORD_AM },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_F },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.A4, durBeats: 2 },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.B4, durBeats: 3, chord: CHORD_G },
      { freq: NOTE.G4, durBeats: 2 },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.F5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2 },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 4, chord: CHORD_C },
    ],
  },
  girlfriend: {
    stepMs: 500,
    wave: 'sine',
    subWave: 'sine',
    notes: [
      { freq: NOTE.A4, durBeats: 1, chord: CHORD_F },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.D5, durBeats: 2 },
      { freq: NOTE.F5, durBeats: 2, chord: CHORD_BB },
      { freq: NOTE.E5, durBeats: 1 },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_DM },
      { freq: NOTE.C5, durBeats: 2 },
      { freq: NOTE.A4, durBeats: 1 },
      { freq: NOTE.G4, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.A4, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 2, chord: CHORD_F },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.F5, durBeats: 3, chord: CHORD_F },
      { freq: NOTE.R, durBeats: 1 },
    ],
  },
  proposal: {
    stepMs: 520,
    wave: 'triangle',
    subWave: 'sine',
    notes: [
      { freq: NOTE.Fs5, durBeats: 2, chord: CHORD_D },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_A },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_BM },
      { freq: NOTE.Cs5, durBeats: 2, chord: CHORD_A },
      { freq: NOTE.B4, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.A4, durBeats: 2, chord: CHORD_D },
      { freq: NOTE.B4, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.Cs5, durBeats: 2, chord: CHORD_A },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_D },
      { freq: NOTE.Fs5, durBeats: 1 },
      { freq: NOTE.A5, durBeats: 2, chord: CHORD_A },
      { freq: NOTE.G5, durBeats: 1 },
      { freq: NOTE.Fs5, durBeats: 2, chord: CHORD_BM },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_A },
      { freq: NOTE.D5, durBeats: 3, chord: CHORD_D },
    ],
  },
  bestfriend: {
    stepMs: 360,
    wave: 'triangle',
    subWave: 'sine',
    notes: [
      { freq: NOTE.B4, durBeats: 1, chord: CHORD_G },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2 },
      { freq: NOTE.G5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.E5, durBeats: 1 },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.B4, durBeats: 2, chord: CHORD_EM },
      { freq: NOTE.A4, durBeats: 1 },
      { freq: NOTE.G4, durBeats: 2, chord: CHORD_D },
      { freq: NOTE.A4, durBeats: 1 },
      { freq: NOTE.B4, durBeats: 1, chord: CHORD_G },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_D },
      { freq: NOTE.G4, durBeats: 3, chord: CHORD_G },
    ],
  },
  apology: {
    stepMs: 580,
    wave: 'sine',
    subWave: 'triangle',
    notes: [
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_AM },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.B4, durBeats: 2 },
      { freq: NOTE.A4, durBeats: 2, chord: CHORD_F },
      { freq: NOTE.G4, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.A4, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 2, chord: CHORD_DM },
      { freq: NOTE.B4, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.C5, durBeats: 2, chord: CHORD_AM },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2, chord: CHORD_C },
      { freq: NOTE.D5, durBeats: 1 },
      { freq: NOTE.C5, durBeats: 3, chord: CHORD_C },
    ],
  },
  photopuzzle: {
    stepMs: 400,
    wave: 'sine',
    subWave: 'triangle',
    notes: [
      { freq: NOTE.G4, durBeats: 1, chord: CHORD_C },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 1 },
      { freq: NOTE.G5, durBeats: 2 },
      { freq: NOTE.F5, durBeats: 1, chord: CHORD_DM },
      { freq: NOTE.D5, durBeats: 2 },
      { freq: NOTE.B4, durBeats: 1, chord: CHORD_G },
      { freq: NOTE.G4, durBeats: 2 },
      { freq: NOTE.A4, durBeats: 1, chord: CHORD_AM },
      { freq: NOTE.C5, durBeats: 1 },
      { freq: NOTE.E5, durBeats: 2 },
      { freq: NOTE.D5, durBeats: 2, chord: CHORD_G },
      { freq: NOTE.C5, durBeats: 3, chord: CHORD_C },
    ],
  },
};

let sharedCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let activeTimer: number | null = null;
let activeSessionId = 0;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
    masterGain = sharedCtx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(sharedCtx.destination);
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function unlockOccasionAudio(): void {
  ensureCtx();
}

export function stopOccasionMusic(): void {
  activeSessionId += 1;
  if (activeTimer !== null) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
}

function playStepTone(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  durSec: number,
  wave: OscillatorType,
  subWave: OscillatorType,
  chord?: number[]
) {
  const now = ctx.currentTime;

  if (freq > 0) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    osc2.type = subWave;
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.14, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.28, durSec * 1.15));

    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(dest);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + Math.max(0.32, durSec * 1.2));
    osc2.stop(now + Math.max(0.32, durSec * 1.2));
  }

  if (chord && chord.length > 0) {
    chord.forEach((cf, idx) => {
      const pad = ctx.createOscillator();
      const pg = ctx.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(cf, now + idx * 0.03);
      pg.gain.setValueAtTime(0.0001, now + idx * 0.03);
      pg.gain.linearRampToValueAtTime(0.018, now + idx * 0.03 + 0.08);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.85, durSec * 1.9));
      pad.connect(pg);
      pg.connect(dest);
      pad.start(now + idx * 0.03);
      pad.stop(now + Math.max(0.9, durSec * 2));
    });
  }
}

export function startOccasionMusic(occasion: OccasionSongKey): void {
  stopOccasionMusic();
  const sessionId = activeSessionId;
  const cfg = SONGS[occasion] || SONGS.birthday;
  const ctx = ensureCtx();
  if (!ctx || !masterGain) return;

  let index = 0;
  const scheduleNext = () => {
    if (sessionId !== activeSessionId) return;
    const c = ensureCtx();
    if (!c || !masterGain) return;

    const note = cfg.notes[index % cfg.notes.length];
    index += 1;

    const durMs = note.durBeats * cfg.stepMs;
    if (c.state === 'running') {
      playStepTone(c, masterGain, note.freq, durMs / 1000, cfg.wave, cfg.subWave, note.chord);
    }

    activeTimer = window.setTimeout(scheduleNext, durMs);
  };

  scheduleNext();
}

export function useOccasionMusic(
  occasion: OccasionSongKey,
  active: boolean,
  enabled: boolean
): void {
  useEffect(() => {
    if (!active || !enabled) {
      stopOccasionMusic();
      return;
    }

    startOccasionMusic(occasion);

    const onFirstGesture = () => {
      unlockOccasionAudio();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      stopOccasionMusic();
    };
  }, [occasion, active, enabled]);
}
