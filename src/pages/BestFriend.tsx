import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend } from '../utils/whatsappOrder';
import bestFriendCardImg from '../assets/images/bestfriend_neutral_card_1797317547563.jpg';

interface BestFriendProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type ViewMode =
  | 'builder'
  | 'ready'
  | 'pin'
  | 'intro-letter'
  | 'door'
  | 'room-1'
  | 'room-2'
  | 'room-3'
  | 'room-4'
  | 'room-5'
  | 'room-6'
  | 'room-7'
  | 'certificate';

interface PhotoItem {
  id: string;
  url: string;
  caption: string;
  isPuzzle: boolean;
}

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  delay: string;
}

const FRIEND_TYPES = [
  { id: 'Bestie', label: 'Bestie', emoji: '💛' },
  { id: 'Childhood', label: 'Childhood', emoji: '🧒' },
  { id: 'College crew', label: 'College crew', emoji: '🎓' },
  { id: 'Work bestie', label: 'Work bestie', emoji: '💼' },
  { id: 'Sibling-coded', label: 'Sibling-coded', emoji: '🫶' },
  { id: 'Online friend', label: 'Online friend', emoji: '🌐' },
];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const YEARS = Array.from({ length: 20 }, (_, i) => String(2026 - i));

const VIBES = [
  { id: 'Chaotic & loud', label: 'Chaotic & loud', desc: 'Screaming, memes, zero volume control', emoji: '🤪' },
  { id: 'Calm & deep', label: 'Calm & deep', desc: '3am talks and comfortable silences', emoji: '🌱' },
  { id: 'Roast first, love later', label: 'Roast first, love later', desc: 'Insults are our love language', emoji: '😈' },
  { id: 'Ride or die', label: 'Ride or die', desc: 'One call and I am already there', emoji: '🛡️' },
];

const PRESET_NOTES = [
  'You know all my stories',
  'You show up. Every single time.',
  'You never let me spiral alone',
  'You laugh at my worst jokes',
  'You make boring days fun',
  'You tell me when I am being an idiot',
  'You have seen me at my worst',
  'You are my emergency contact',
];

const STAMPS = [
  { id: 'heart', symbol: '💛', label: 'Heart' },
  { id: 'hug', symbol: '🫂', label: 'Hug' },
  { id: 'star', symbol: '⭐', label: 'Star' },
  { id: 'flame', symbol: '🔥', label: 'Flame' },
  { id: 'infinity', symbol: '♾️', label: 'Infinity' },
];

const STICKERS = [
  { id: 'joyful', symbol: '🤗', label: 'Joyful' },
  { id: 'party', symbol: '🥳', label: 'Party' },
  { id: 'wink', symbol: '😜', label: 'Wink' },
  { id: 'cool', symbol: '😎', label: 'Cool' },
  { id: 'heart-eyes', symbol: '🤩', label: 'Heart-eyes' },
];

const PRESET_RULES = [
  'Reply to my texts within one business week',
  'Never let me leave the house in that shirt',
  'Keep every secret, forever, no exceptions',
  'Answer the phone at 3am at least once a year',
  'Hhhh',
  'Show up when it matters, without being asked',
  'Split the last slice, always',
  'Roast me in private, defend me in public',
];

const MELODY_NOTES = [
  261.63, 329.63, 392.0, 493.88,
  523.25, 493.88, 392.0, 329.63,
  293.66, 349.23, 440.0, 523.25,
  392.0, 329.63, 293.66, 392.0,
];

function drawRoundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: [number, number, number, number]
) {
  const [tl, tr, br, bl] = radii;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function createDefaultPortraitDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const bg = ctx.createLinearGradient(0, 0, 640, 640);
  bg.addColorStop(0, '#f8efe4');
  bg.addColorStop(1, '#ead7c3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 640);

  ctx.strokeStyle = 'rgba(120, 100, 85, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 95);
  ctx.quadraticCurveTo(320, 165, 640, 90);
  ctx.stroke();

  const bulbColors = ['#f59e0b', '#ec4899', '#38bdf8', '#a855f7', '#fbbf24'];
  for (let i = 1; i <= 8; i++) {
    const bx = i * 72;
    const by = 102 + Math.sin((i / 9) * Math.PI) * 32;
    ctx.fillStyle = bulbColors[i % bulbColors.length];
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#c28840';
  ctx.beginPath();
  ctx.arc(520, 250, 56, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#4d7c4a';
  ctx.beginPath();
  ctx.arc(496, 232, 24, 0, Math.PI * 2);
  ctx.arc(526, 224, 28, 0, Math.PI * 2);
  ctx.arc(548, 236, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#9e1b32';
  ctx.beginPath();
  ctx.ellipse(320, 290, 118, 145, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f2c4a2';
  ctx.beginPath();
  ctx.ellipse(320, 286, 78, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b91c3c';
  ctx.beginPath();
  ctx.moveTo(222, 295);
  ctx.quadraticCurveTo(320, 165, 418, 295);
  ctx.quadraticCurveTo(380, 415, 320, 418);
  ctx.quadraticCurveTo(260, 415, 222, 295);
  ctx.fill();

  ctx.fillStyle = '#f3c6a5';
  ctx.beginPath();
  ctx.ellipse(320, 292, 70, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#291d18';
  ctx.beginPath();
  ctx.arc(294, 282, 6, 0, Math.PI * 2);
  ctx.arc(346, 282, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(320, 312, 26, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#d99b26';
  drawRoundedPath(ctx, 185, 385, 270, 255, [48, 48, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#9e1b32';
  drawRoundedPath(ctx, 235, 395, 170, 245, [28, 28, 0, 0]);
  ctx.fill();

  ctx.fillStyle = 'rgba(31, 41, 36, 0.72)';
  drawRoundedPath(ctx, 24, 578, 210, 38, [12, 12, 12, 12]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 15px Inter, sans-serif';
  ctx.fillText('Best Friend Memory', 40, 602);

  return c.toDataURL('image/png');
}

function formatPuzzleTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function BestFriend({ onNavigate, initialName = 'Nusrat' }: BestFriendProps) {
  const defaultPhotoUrl = bestFriendCardImg || createDefaultPortraitDataUrl();

  // Navigation & builder step
  const [mode, setMode] = useState<ViewMode>('builder');
  const [step, setStep] = useState<number>(1);

  // Step 1
  const [friendName, setFriendName] = useState(initialName);
  const [yourName, setYourName] = useState('Rahul');

  // Step 2
  const [friendType, setFriendType] = useState('Childhood');
  const [startMonth, setStartMonth] = useState('August');
  const [startYear, setStartYear] = useState('2017');

  // Step 3
  const [vibe, setVibe] = useState('Chaotic & loud');
  const [selectedNotes, setSelectedNotes] = useState<string[]>([
    'You know all my stories',
    'You show up. Every single time.',
    'You never let me spiral alone',
    'You laugh at my worst jokes',
    'You make boring days fun',
  ]);
  const [customNoteInput, setCustomNoteInput] = useState('');

  // Step 4
  const [photos, setPhotos] = useState<PhotoItem[]>(() => [
    {
      id: 'default-1',
      url: defaultPhotoUrl,
      caption: 'EXHIBIT 1 · FROM THE RAHUL COLLECTION',
      isPuzzle: true,
    },
  ]);
  const [puzzleDifficulty, setPuzzleDifficulty] = useState<'easy' | 'hard'>('easy');
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [dragOverZone, setDragOverZone] = useState(false);

  // Step 5
  const [message, setMessage] = useState(
    "Thank you for always having my back and turning ordinary days into my favourite memories. No matter where life takes us, you'll always be one of my favourite people."
  );
  const [stamp, setStamp] = useState('heart');
  const [sticker, setSticker] = useState('heart-eyes');

  // Step 6
  const [rules, setRules] = useState<string[]>([
    'Reply to my texts within one business week',
    'Never let me leave the house in that shirt',
    'Keep every secret, forever, no exceptions',
    'Answer the phone at 3am at least once a year',
    'Hhhh',
  ]);
  const [customRuleInput, setCustomRuleInput] = useState('');

  // Step 7
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [pin, setPin] = useState<string[]>(['1', '2', '3', '4']);
  const [pinHidden, setPinHidden] = useState(false);
  const [hint, setHint] = useState('Try. 1234');

  // Runtime interactive state
  const [pinInput, setPinInput] = useState<string[]>(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [knocks, setKnocks] = useState(0);
  const [doorOpening, setDoorOpening] = useState(false);
  const [bandTied, setBandTied] = useState(false);
  const [scratchCleared, setScratchCleared] = useState(false);
  const [puzzleTiles, setPuzzleTiles] = useState<number[]>([]);
  const [puzzleSelectedIndex, setPuzzleSelectedIndex] = useState<number | null>(null);
  const [puzzleMoves, setPuzzleMoves] = useState(0);
  const [puzzleSeconds, setPuzzleSeconds] = useState(0);
  const [puzzlePeeking, setPuzzlePeeking] = useState(false);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [openedNotes, setOpenedNotes] = useState<number[]>([]);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [checkedRules, setCheckedRules] = useState<number[]>([]);
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [friendshipRenewed, setFriendshipRenewed] = useState(false);

  // UI feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [musicEnabled, setMusicEnabled] = useState(true);

  // Checkout Modal
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSecondsLeft, setCheckoutSecondsLeft] = useState(598);
  const [waNumber, setWaNumber] = useState('1799615706');
  const [email, setEmail] = useState('');
  const [txnId, setTxnId] = useState('');
  const [sendWaChecked, setSendWaChecked] = useState(true);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    txnId: string;
    summary: string;
    fullText: string;
    waTarget: string;
  } | null>(null);

  // Refs
  const toastTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<number | null>(null);
  const musicStepRef = useRef(0);
  const musicEnabledRef = useRef(true);
  const builderPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const unlockPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const signatureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const signatureDataRef = useRef('');

  useEffect(() => {
    signatureDataRef.current = signatureDataUrl;
  }, [signatureDataUrl]);

  useEffect(() => {
    musicEnabledRef.current = musicEnabled;
  }, [musicEnabled]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }, []);

  // Web Audio helpers
  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback(
    (
      freq: number,
      duration = 0.25,
      type: OscillatorType = 'sine',
      volume = 0.05,
      delay = 0
    ) => {
      if (!musicEnabledRef.current) return;
      const c = ensureAudioContext();
      if (!c) return;
      try {
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.03);
      } catch {
        // Ignore browser audio restriction errors
      }
    },
    [ensureAudioContext]
  );

  const playMusicStep = useCallback(() => {
    if (!musicEnabledRef.current) return;
    const freq = MELODY_NOTES[musicStepRef.current % MELODY_NOTES.length];
    musicStepRef.current += 1;
    playTone(freq, 0.75, 'sine', 0.028, 0);
    if (musicStepRef.current % 4 === 0) {
      playTone(freq * 0.5, 1.3, 'triangle', 0.022, 0.02);
    }
  }, [playTone]);

  const startMusicLoop = useCallback(() => {
    if (musicIntervalRef.current) window.clearInterval(musicIntervalRef.current);
    if (!musicEnabledRef.current) return;
    musicIntervalRef.current = window.setInterval(playMusicStep, 520);
  }, [playMusicStep]);

  const stopMusicLoop = useCallback(() => {
    if (musicIntervalRef.current) {
      window.clearInterval(musicIntervalRef.current);
      musicIntervalRef.current = null;
    }
  }, []);

  const sfxClick = useCallback(() => playTone(580, 0.08, 'sine', 0.045, 0), [playTone]);
  const sfxPop = useCallback(() => {
    playTone(440, 0.11, 'triangle', 0.06, 0);
    playTone(660, 0.12, 'sine', 0.05, 0.05);
  }, [playTone]);
  const sfxKnock = useCallback(
    (knockNum = 1) => {
      const base = 140 + knockNum * 12;
      playTone(base, 0.14, 'triangle', 0.14, 0);
      playTone(base * 0.65, 0.16, 'sine', 0.12, 0.01);
    },
    [playTone]
  );
  const sfxChime = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => playTone(n, 0.35, 'sine', 0.05, i * 0.09));
  }, [playTone]);
  const sfxStamp = useCallback(() => {
    playTone(130, 0.18, 'triangle', 0.14, 0);
    playTone(95, 0.22, 'sine', 0.12, 0.02);
  }, [playTone]);

  useOccasionMusic('bestfriend', mode !== 'builder' && mode !== 'ready', musicEnabled);

  useEffect(() => {
    return () => {
      stopMusicLoop();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopMusicLoop]);

  const toggleMusic = () => {
    unlockOccasionAudio();
    const next = !musicEnabled;
    musicEnabledRef.current = next;
    setMusicEnabled(next);
    showToast(next ? 'Sound & friendship music turned ON' : 'Sound muted');
  };

  const spawnConfetti = useCallback(() => {
    const colors = ['#f39c38', '#1b6b57', '#ec4899', '#3b82f6', '#eab308', '#10b981'];
    const batchId = Date.now();
    const items: ConfettiPiece[] = Array.from({ length: 28 }, (_, i) => ({
      id: batchId + i,
      left: `${Math.random() * 94}%`,
      color: colors[i % colors.length],
      delay: `${Math.random() * 0.45}s`,
    }));
    setConfetti(items);
    window.setTimeout(() => {
      setConfetti((prev) => prev.filter((p) => p.id < batchId || p.id >= batchId + 28));
    }, 2700);
  }, []);

  // Date & Friendship stats
  const safeFriendName = friendName.trim() || 'Nusrat';
  const safeYourName = yourName.trim() || 'Rahul';

  const stats = useMemo(() => {
    const monthIdx = Math.max(0, MONTHS.indexOf(startMonth));
    const yearNum = parseInt(startYear, 10) || 2017;
    const startDate = new Date(yearNum, monthIdx, 1);
    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - startDate.getTime());
    const days = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    const yearsRaw = Math.max(1, Math.round((days / 365.25) * 10) / 10);
    const years = Number.isInteger(yearsRaw) ? yearsRaw : Math.floor(yearsRaw);
    const weekends = Math.max(1, Math.floor(days / 7) * 2);
    const seasons = Math.max(1, Math.floor(days / 91.25));
    return { days, years, weekends, seasons };
  }, [startMonth, startYear]);

  // Puzzle timer for Room 4
  useEffect(() => {
    if (mode !== 'room-4' || puzzleSolved) return;
    const id = window.setInterval(() => {
      setPuzzleSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, puzzleSolved]);

  // Checkout countdown
  useEffect(() => {
    if (!checkoutOpen) return;
    const id = window.setInterval(() => {
      setCheckoutSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [checkoutOpen]);

  // Room 3 Scratch Canvas setup
  useEffect(() => {
    if (mode !== 'room-3') return;
    setScratchCleared(false);
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(220, Math.floor(rect.width || 320));
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#e7d5b5';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    for (let i = -size; i < size * 2; i += 22) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }

    ctx.fillStyle = '#85581f';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👆 Scratch to see it', size / 2, size / 2 - 8);
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('DRAG YOUR FINGER ACROSS', size / 2, size / 2 + 14);

    let scratching = false;
    let clearedEnough = false;

    const scratchAt = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const x = ((clientX - r.left) / r.width) * canvas.width;
      const y = ((clientY - r.top) / r.height) * canvas.height;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(22, canvas.width * 0.085), 0, Math.PI * 2);
      ctx.fill();

      if (!clearedEnough) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparent = 0;
        for (let i = 3; i < imgData.length; i += 16) {
          if (imgData[i] < 128) transparent += 1;
        }
        const ratio = transparent / (imgData.length / 16);
        if (ratio > 0.42) {
          clearedEnough = true;
          sfxChime();
          setScratchCleared(true);
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      scratching = true;
      scratchAt(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (!scratching) return;
      scratchAt(e.clientX, e.clientY);
    };
    const onUp = () => {
      scratching = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [mode, activeGalleryIndex, sfxChime]);

  // Room 7 Signature Canvas setup
  useEffect(() => {
    if (mode !== 'room-7') return;
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(260, Math.floor(rect.width || 340));
    canvas.height = Math.max(100, Math.floor(rect.height || 112));

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const existingUrl = signatureDataRef.current;
    if (existingUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = existingUrl;
    } else {
      ctx.fillStyle = '#a8a29e';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('sign here', canvas.width / 2, canvas.height / 2 + 5);
    }

    let drawing = false;
    let hasDrawn = Boolean(existingUrl);

    const getPos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
    };

    const onDown = (e: PointerEvent) => {
      if (!hasDrawn) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        hasDrawn = true;
      }
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };

    const onMove = (e: PointerEvent) => {
      if (!drawing) return;
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const onUp = () => {
      if (!drawing) return;
      drawing = false;
      setSignatureDataUrl(canvas.toDataURL('image/png'));
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [mode, signatureDataUrl]);

  // Header back navigation
  const handleHeaderBack = () => {
    sfxClick();
    if (mode === 'builder') {
      if (step > 1) {
        setStep((s) => s - 1);
      } else {
        onNavigate('projects');
      }
    } else if (mode === 'ready') {
      setMode('builder');
      setStep(7);
    } else if (mode === 'pin') {
      setMode('ready');
    } else if (mode === 'intro-letter') {
      setMode('pin');
    } else if (mode === 'door') {
      setMode('intro-letter');
    } else if (mode.startsWith('room-')) {
      const roomNum = parseInt(mode.split('-')[1], 10);
      if (roomNum > 1) {
        setMode(`room-${roomNum - 1}` as ViewMode);
      } else {
        setMode('door');
      }
    } else if (mode === 'certificate') {
      setMode('room-7');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getHeaderStepLabel = () => {
    if (mode === 'builder') return `0${step} / 07`;
    if (mode.startsWith('room-')) return `Room ${mode.split('-')[1]}`;
    if (mode === 'ready') return 'Ready';
    if (mode === 'pin') return 'PIN Lock';
    if (mode === 'intro-letter') return 'Intro';
    if (mode === 'door') return 'Entrance';
    if (mode === 'certificate') return 'Certificate';
    return '01 / 07';
  };

  // Builder helpers
  const addPresetNote = (note: string) => {
    sfxClick();
    if (selectedNotes.length >= 5) {
      showToast('You can pick up to 5 notes.');
      return;
    }
    if (!selectedNotes.includes(note)) {
      setSelectedNotes((prev) => [...prev, note]);
    }
  };

  const removeNote = (idx: number) => {
    sfxClick();
    setSelectedNotes((prev) => prev.filter((_, i) => i !== idx));
  };

  const addCustomNote = () => {
    const val = customNoteInput.trim();
    if (!val) return;
    if (selectedNotes.length >= 5) {
      showToast('Maximum 5 notes allowed.');
      return;
    }
    sfxPop();
    setSelectedNotes((prev) => [...prev, val]);
    setCustomNoteInput('');
  };

  const addPresetRule = (rule: string) => {
    sfxClick();
    if (rules.length >= 5) {
      showToast('You can pick up to 5 rules.');
      return;
    }
    if (!rules.includes(rule)) {
      setRules((prev) => [...prev, rule]);
    }
  };

  const removeRule = (idx: number) => {
    sfxClick();
    setRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const addCustomRule = () => {
    const val = customRuleInput.trim();
    if (!val) return;
    if (rules.length >= 5) {
      showToast('Maximum 5 rules allowed.');
      return;
    }
    sfxPop();
    setRules((prev) => [...prev, val]);
    setCustomRuleInput('');
  };

  const ingestPhotoFiles = (files: File[]) => {
    if (!files.length) return;
    const availableSlots = 4 - photos.length;
    if (availableSlots <= 0) {
      showToast('Up to 4 photos allowed. Remove one to add another.');
      return;
    }
    const selected = files.slice(0, availableSlots);
    selected.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = typeof e.target?.result === 'string' ? e.target.result : '';
        if (!result) return;
        setPhotos((prev) => {
          if (prev.length >= 4) return prev;
          const hasPuzzle = prev.some((p) => p.isPuzzle);
          return [
            ...prev,
            {
              id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              url: result,
              caption: `EXHIBIT ${prev.length + 1} · FROM THE ${safeYourName.toUpperCase()} COLLECTION`,
              isPuzzle: !hasPuzzle,
            },
          ];
        });
        sfxPop();
      };
      reader.readAsDataURL(file);
    });
  };

  const setPuzzlePhoto = (idx: number) => {
    sfxClick();
    setPhotos((prev) => prev.map((p, i) => ({ ...p, isPuzzle: i === idx })));
  };

  const removePhoto = (idx: number) => {
    sfxClick();
    setPhotos((prev) => {
      const wasPuzzle = prev[idx]?.isPuzzle;
      const next = prev.filter((_, i) => i !== idx);
      if (next.length === 0) {
        return [
          {
            id: 'default-fallback',
            url: defaultPhotoUrl,
            caption: 'EXHIBIT 1 · FROM THE COLLECTION',
            isPuzzle: true,
          },
        ];
      }
      if (wasPuzzle) {
        next[0] = { ...next[0], isPuzzle: true };
      }
      return next;
    });
    setActiveGalleryIndex((prev) => (prev >= Math.max(1, photos.length - 1) ? 0 : prev));
  };

  const handleSetPinLength = (len: 4 | 6) => {
    sfxClick();
    setPinLength(len);
    setPin((prev) => {
      if (len === 4) {
        const sliced = prev.slice(0, 4);
        while (sliced.length < 4) sliced.push('0');
        return sliced;
      }
      const next = [...prev];
      while (next.length < 6) next.push('');
      return next;
    });
  };

  const handleBuilderPinInput = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    setPin((prev) => prev.map((d, i) => (i === idx ? clean : d)));
    if (clean && idx < pinLength - 1) {
      window.setTimeout(() => builderPinRefs.current[idx + 1]?.focus(), 20);
    }
  };

  // Preview & Rooms handlers
  const startPreviewPinScreen = () => {
    unlockOccasionAudio();
    sfxPop();
    setPinInput(Array.from({ length: pinLength }, () => ''));
    setPinError('');
    setMode('pin');
    window.setTimeout(() => unlockPinRefs.current[0]?.focus(), 60);
  };

  const verifyGiftPin = (overrideInput?: string[]) => {
    const current = overrideInput ?? pinInput;
    const entered = current.join('');
    const target = pin.slice(0, pinLength).join('');
    if (entered === target) {
      sfxChime();
      setKnocks(0);
      setDoorOpening(false);
      setMode('intro-letter');
    } else {
      sfxStamp();
      setPinError('Incorrect PIN. Check the hint and try again.');
    }
  };

  const handleUnlockPinInput = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = pinInput.map((d, i) => (i === idx ? clean : d));
    setPinInput(next);
    setPinError('');
    if (clean && idx < next.length - 1) {
      unlockPinRefs.current[idx + 1]?.focus();
    }
    if (next.every((d) => d !== '')) {
      verifyGiftPin(next);
    }
  };

  const handleUnlockPinKey = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !pinInput[idx] && idx > 0) {
      unlockPinRefs.current[idx - 1]?.focus();
    }
  };

  const handleLetterKnock = () => {
    const nextKnocks = knocks + 1;
    sfxKnock(nextKnocks);
    setKnocks(nextKnocks);
    if (nextKnocks >= 3) {
      window.setTimeout(() => {
        setKnocks(0);
        setDoorOpening(false);
        setMode('door');
      }, 320);
    }
  };

  const handleDoorKnock = () => {
    if (doorOpening) return;
    const nextKnocks = knocks + 1;
    sfxKnock(nextKnocks);
    setKnocks(nextKnocks);
    if (nextKnocks >= 3) {
      setDoorOpening(true);
      window.setTimeout(() => {
        setKnocks(0);
        setDoorOpening(false);
        setBandTied(false);
        setMode('room-1');
        spawnConfetti();
      }, 1250);
    }
  };

  const tieFriendshipBand = () => {
    sfxChime();
    spawnConfetti();
    setBandTied(true);
  };

  const initPuzzleRoom4 = () => {
    sfxPop();
    const gridSize = puzzleDifficulty === 'hard' ? 4 : 3;
    const total = gridSize * gridSize;
    const arr = Array.from({ length: total }, (_, i) => i);
    do {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    } while (arr.every((v, idx) => v === idx));

    setPuzzleTiles(arr);
    setPuzzleSelectedIndex(null);
    setPuzzleMoves(0);
    setPuzzleSeconds(0);
    setPuzzlePeeking(false);
    setPuzzleSolved(false);
    setMode('room-4');
  };

  const swapPuzzleSlots = (a: number, b: number) => {
    if (a === b || a < 0 || b < 0) return;
    sfxClick();
    setPuzzleTiles((prev) => {
      const next = [...prev];
      const temp = next[a];
      next[a] = next[b];
      next[b] = temp;
      const solved = next.every((pieceId, idx) => pieceId === idx);
      if (solved) {
        setPuzzleSolved(true);
        sfxChime();
        spawnConfetti();
      }
      return next;
    });
    setPuzzleMoves((m) => m + 1);
    setPuzzleSelectedIndex(null);
  };

  const handlePuzzleTap = (slotIdx: number) => {
    if (puzzleSolved) return;
    if (puzzleSelectedIndex === null) {
      sfxClick();
      setPuzzleSelectedIndex(slotIdx);
    } else if (puzzleSelectedIndex === slotIdx) {
      setPuzzleSelectedIndex(null);
    } else {
      swapPuzzleSlots(puzzleSelectedIndex, slotIdx);
    }
  };

  const handlePuzzleDrop = (e: React.DragEvent<HTMLDivElement>, targetSlot: number) => {
    e.preventDefault();
    if (puzzleSolved) return;
    const fromSlot = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!Number.isNaN(fromSlot)) {
      swapPuzzleSlots(fromSlot, targetSlot);
    }
  };

  const autoSolvePuzzle = () => {
    setPuzzleTiles((prev) => prev.map((_, i) => i));
    setPuzzleMoves((m) => m + 1);
    setPuzzleSolved(true);
    sfxChime();
    spawnConfetti();
  };

  const openWallNote = (idx: number) => {
    if (!openedNotes.includes(idx)) {
      sfxPop();
      setOpenedNotes((prev) => [...prev, idx]);
    } else {
      sfxClick();
    }
  };

  const handleRoom5Next = (totalNotes: number) => {
    if (openedNotes.length < totalNotes) {
      showToast(`Tap all ${totalNotes} notes to unlock the next room.`);
      return;
    }
    sfxPop();
    setEnvelopeOpened(false);
    setMode('room-6');
  };

  const breakEnvelopeSeal = () => {
    sfxChime();
    setEnvelopeOpened(true);
  };

  const togglePromiseCheck = (idx: number) => {
    sfxClick();
    setCheckedRules((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const clearSignaturePad = () => {
    sfxClick();
    setSignatureDataUrl('');
  };

  const renewFriendship = (totalRules: number) => {
    if (checkedRules.length < totalRules) {
      showToast('Please tick every friendship promise first.');
      return;
    }
    sfxStamp();
    setFriendshipRenewed(true);
    window.setTimeout(() => {
      spawnConfetti();
      sfxChime();
    }, 380);
  };

  // Copy & Checkout helpers
  const copyText = (text: string, successMsg: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => showToast('Copy failed — please copy manually.')
      );
      return;
    }
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.className = 'fixed -left-[9999px]';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copy failed — please copy manually.');
    }
    document.body.removeChild(temp);
  };

  const submitBkashOrder = () => {
    const rawPhone = waNumber.replace(/\D/g, '');
    const cleanPhone = rawPhone.startsWith('880') ? rawPhone.slice(3) : rawPhone.replace(/^0+/, '');
    const trimmedEmail = email.trim();
    const cleanTxn = txnId.trim().toUpperCase();

    if (!cleanPhone || cleanPhone.length < 9) {
      sfxStamp();
      showToast('Please enter a valid +880 WhatsApp number.');
      return;
    }
    if (!cleanTxn || cleanTxn.length < 4) {
      sfxStamp();
      showToast('Please enter your bKash Transaction ID (TxnID).');
      return;
    }

    sfxChime();
    const notesList = selectedNotes.map((n, i) => `  ${i + 1}. ${n}`).join('\n');
    const rulesList = rules.map((r, i) => `  ${i + 1}. ${r}`).join('\n');
    const photoList = photos
      .map((p, i) => `  ${i + 1}. ${p.caption}${p.isPuzzle ? ' (Puzzle Photo)' : ''}`)
      .join('\n');

    const fullText =
      `💍 *NEW BEST FRIEND GIFT ORDER*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `👤 *For:* ${safeFriendName}\n` +
      `💝 *From:* ${safeYourName}\n` +
      `🤝 *Friendship Type:* ${friendType}\n` +
      `📅 *Friends Since:* ${startMonth} ${startYear}\n` +
      `✨ *Vibe:* ${vibe}\n\n` +
      `📝 *Friendship Notes (${selectedNotes.length}):*\n${notesList}\n\n` +
      `💌 *Letter (${stamp} ${sticker}):*\n${message}\n\n` +
      `📜 *Friendship Rules (${rules.length}):*\n${rulesList}\n\n` +
      `🧩 *Puzzle Difficulty:* ${puzzleDifficulty}\n` +
      `📸 *Photos Selected (${photos.length}):*\n${photoList}\n_(Please send your chosen photos right here in WhatsApp too!)_\n\n` +
      `🔐 *Unlock PIN:* ${pin.slice(0, pinLength).join('') || '1234'}\n` +
      `💡 *PIN Hint:* ${hint || 'None'}\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💰 *Amount:* ৳99 (bKash)\n` +
      `🧾 *bKash TrxID:* ${cleanTxn}\n` +
      `📱 *Customer WhatsApp:* +880${cleanPhone}\n` +
      (trimmedEmail ? `📧 *Email:* ${trimmedEmail}\n` : '');

    const waTarget = triggerWhatsAppSend(fullText);

    setOrderConfirmed({
      txnId: cleanTxn,
      summary: `Payment of ৳99 via bKash (01799615706) recorded for +880${cleanPhone}${trimmedEmail ? ` (${trimmedEmail})` : ''}.`,
      fullText,
      waTarget,
    });
    showToast('Opening WhatsApp with your complete gift details...');
  };

  const renderRoomProgressBar = (activeRoom: number) => {
    const icons = ['🧶', '📅', '🖼️', '🧩', '📌', '✉️', '✍️', '🏅'];
    return (
      <div className="mt-4 pt-3 border-t border-[#e6dfd3] flex items-center justify-center gap-1.5 flex-wrap">
        {icons.map((ic, idx) => {
          const num = idx + 1;
          const current = num === activeRoom;
          const done = num < activeRoom;
          return (
            <span
              key={ic}
              className={`w-7 h-7 rounded-full text-xs flex items-center justify-center border ${
                current
                  ? 'bg-[#1b6b57] text-white border-[#1b6b57] scale-110 font-bold'
                  : done
                  ? 'bg-[#e6f3ef] text-[#1b6b57] border-[#a7d7c8]'
                  : 'bg-[#f4efe6] text-[#9ca3af] border-[#e6dfd3]'
              }`}
            >
              {ic}
            </span>
          );
        })}
      </div>
    );
  };

  const puzzleCount = puzzleDifficulty === 'hard' ? 16 : 9;
  const gridSize = puzzleDifficulty === 'hard' ? 4 : 3;
  const puzzlePhotoObj = photos.find((p) => p.isPuzzle) || photos[0];
  const puzzlePhotoUrl = puzzlePhotoObj?.url || defaultPhotoUrl;
  const currentGalleryIdx = Math.min(activeGalleryIndex, photos.length - 1);
  const currentPhoto = photos[currentGalleryIdx] || { url: defaultPhotoUrl, caption: 'EXHIBIT 1' };
  const notesList = selectedNotes.length ? selectedNotes : PRESET_NOTES.slice(0, 5);
  const allNotesOpened = openedNotes.length >= notesList.length;
  const rulesList = rules.length ? rules : PRESET_RULES.slice(0, 5);
  const allRulesChecked = rulesList.every((_, idx) => checkedRules.includes(idx));
  const stampObj = STAMPS.find((s) => s.id === stamp) || STAMPS[0];
  const stickerObj = STICKERS.find((s) => s.id === sticker) || STICKERS[4];

  const checkoutMins = Math.floor(checkoutSecondsLeft / 60);
  const checkoutSecs = checkoutSecondsLeft % 60;

  return (
    <div className="min-h-screen bg-[#ece6dc] text-[#1f2924] sm:py-4 font-['Inter',-apple-system,BlinkMacSystemFont,sans-serif]">
      <div className="w-full max-w-[460px] min-h-dvh sm:min-h-[calc(100dvh-32px)] mx-auto bg-[#fbf8f3] relative shadow-[0_20px_60px_rgba(17,24,20,0.14)] sm:rounded-[32px] sm:border sm:border-white/80 flex flex-col overflow-x-hidden">
        {/* Toast Banner */}
        {toastMsg && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[420px] w-[92%] bg-[#1f2924] text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-xl flex items-center justify-between gap-3">
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-white/70 hover:text-white text-xs font-bold px-2 py-1 rounded-lg cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#fbf8f3]/95 backdrop-blur-md border-b border-[#e6dfd3] px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleHeaderBack}
              title={mode === 'builder' && step === 1 ? 'হোমে ফিরে যান' : 'Back'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#f3ede2] hover:bg-[#e8dfd0] text-[#1f2924] font-semibold text-sm transition cursor-pointer"
            >
              ←
            </button>
            <div className="inline-flex items-center gap-2 bg-[#eef5f2] text-[#1b6b57] border border-[#cde3dc] px-3 py-1.5 rounded-full text-xs font-bold tracking-tight truncate">
              <span>🤝</span>
              <span>Friendship</span>
            </div>
            <span className="text-xs font-semibold text-[#5c6b63] whitespace-nowrap">
              {getHeaderStepLabel()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {mode !== 'builder' && (
              <span className="bg-[#1f2924] text-white text-[10px] font-extrabold tracking-widest px-2.5 py-1 rounded-full uppercase">
                PREVIEW
              </span>
            )}
            <button
              type="button"
              onClick={toggleMusic}
              title="Toggle Music & Sound"
              className="w-10 h-10 rounded-full bg-[#f3ede2] hover:bg-[#e7dfd0] border border-[#dfd5c5] flex items-center justify-center text-[#1f2924] transition shadow-2xs relative cursor-pointer"
            >
              {musicEnabled ? (
                <svg className="w-5 h-5 text-[#1b6b57]" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.07 4.93a10 10 0 010 14.14" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-[#9ca3af]" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M23 9l-6 6M17 9l6 6" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Main Dynamic Stage */}
        <main className="flex-1 flex flex-col px-4 pt-4 pb-8 relative overflow-hidden">
          {/* Confetti overlay */}
          {confetti.map((piece) => (
            <div
              key={piece.id}
              className="bf-confetti z-40"
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
              }}
            />
          ))}

          {/* BUILDER STEP 1 */}
          {mode === 'builder' && step === 1 && (
            <div key="step-1" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 bg-[#fef3c7] text-[#92400e] border border-[#fde68a] px-3.5 py-1.5 rounded-full text-xs font-bold">
                  <span>✨</span>
                  <span>No occasion needed · send it any day</span>
                </div>

                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-[#1f2924] leading-[1.15]">
                    Build your best friend a museum.
                  </h1>
                  <p className="mt-2 text-sm text-[#5c6b63] leading-relaxed">
                    You&apos;re about to make someone&apos;s day unforgettable
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-4 shadow-2xs">
                  <div>
                    <label htmlFor="friend-name-input" className="block text-xs font-bold text-[#1b6b57] mb-1.5">
                      Who is this for?
                    </label>
                    <input
                      id="friend-name-input"
                      type="text"
                      value={friendName}
                      onChange={(e) => setFriendName(e.target.value)}
                      placeholder="e.g. Nusrat"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] outline-none text-base font-semibold text-[#1f2924] bg-[#fcfaf6]"
                    />
                  </div>

                  <div>
                    <label htmlFor="your-name-input" className="block text-xs font-bold text-[#5c6b63] mb-1.5">
                      And what&apos;s your name?
                    </label>
                    <input
                      id="your-name-input"
                      type="text"
                      value={yourName}
                      onChange={(e) => setYourName(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] outline-none text-base font-semibold text-[#1f2924] bg-[#fcfaf6]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setStep(2);
                  }}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] active:scale-[0.99] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Start building</span>
                  <span>→</span>
                </button>
                <p className="text-center text-xs text-[#6b7280]">
                  Takes about 4 minutes · works on any phone
                </p>
              </div>
            </div>
          )}

          {/* BUILDER STEP 2 */}
          {mode === 'builder' && step === 2 && (
            <div key="step-2" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    What kind of friend are they?
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1">
                    Pick the one that fits {safeFriendName} best.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {FRIEND_TYPES.map((ft) => {
                    const active = friendType === ft.id;
                    return (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => {
                          sfxClick();
                          setFriendType(ft.id);
                        }}
                        className={`p-3 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-[#e6f3ef] border-[#1b6b57] text-[#134f40] shadow-xs'
                            : 'bg-white border-[#e6dfd3] text-[#1f2924] hover:border-[#cbbfa9]'
                        }`}
                      >
                        <span className="text-2xl">{ft.emoji}</span>
                        <span className="text-xs font-bold leading-tight">{ft.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#1f2924]">
                      When did you two become friends? <span className="font-normal text-[#6b7280]">— optional.</span>
                    </p>
                    <p className="text-xs text-[#5c6b63] mt-0.5">We&apos;ll count the days for them.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      aria-label="Month"
                      value={startMonth}
                      onChange={(e) => {
                        sfxClick();
                        setStartMonth(e.target.value);
                      }}
                      className="w-full px-3.5 py-3 rounded-2xl border-2 border-[#e6dfd3] bg-[#fcfaf6] text-sm font-bold text-[#1f2924] outline-none focus:border-[#1b6b57]"
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Year"
                      value={startYear}
                      onChange={(e) => {
                        sfxClick();
                        setStartYear(e.target.value);
                      }}
                      className="w-full px-3.5 py-3 rounded-2xl border-2 border-[#e6dfd3] bg-[#fcfaf6] text-sm font-bold text-[#1f2924] outline-none focus:border-[#1b6b57]"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="text-xs font-semibold text-[#b45309] bg-[#fef3c7]/70 px-3 py-2 rounded-xl">
                    That&apos;s {stats.days.toLocaleString()} days of putting up with each other 💛
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfxPop();
                  setStep(3);
                }}
                className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next</span>
                <span>→</span>
              </button>
            </div>
          )}

          {/* BUILDER STEP 3 */}
          {mode === 'builder' && step === 3 && (
            <div key="step-3" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    How are you two together?
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1">
                    This sets the colours and the mood of the whole gift.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {VIBES.map((v) => {
                    const active = vibe === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          sfxClick();
                          setVibe(v.id);
                        }}
                        className={`w-full p-3.5 rounded-2xl border-2 text-left transition flex items-center gap-3.5 cursor-pointer ${
                          active
                            ? 'bg-[#e6f3ef] border-[#1b6b57]'
                            : 'bg-white border-[#e6dfd3] hover:border-[#cbbfa9]'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-2xl bg-[#fbf8f3] border border-[#e6dfd3] flex items-center justify-center text-2xl shrink-0">
                          {v.emoji}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#1f2924]">{v.label}</p>
                          <p className="text-xs text-[#5c6b63]">{v.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#1f2924]">
                      Now, why they matter to you <span className="font-normal text-[#6b7280]">— tap up to 5.</span>
                    </p>
                    <span className="text-xs font-extrabold text-[#1b6b57]">{selectedNotes.length}/5</span>
                  </div>
                  <p className="text-xs text-[#5c6b63]">They open each note one by one.</p>

                  <div className="flex flex-wrap gap-2">
                    {selectedNotes.map((note, idx) => (
                      <span
                        key={`${note}-${idx}`}
                        className="inline-flex items-center gap-1.5 bg-[#fef1e4] border border-[#f5c89b] text-[#7c2d12] text-xs font-bold px-3 py-1.5 rounded-full"
                      >
                        <span>{note}</span>
                        <button
                          type="button"
                          onClick={() => removeNote(idx)}
                          className="text-[#9a3412] hover:text-black font-extrabold cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {PRESET_NOTES.filter((n) => !selectedNotes.includes(n)).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => addPresetNote(n)}
                        className="inline-flex items-center gap-1 bg-[#f7f3ec] hover:bg-[#ede5d8] border border-[#e2d8c8] text-[#374151] text-xs font-semibold px-3 py-1.5 rounded-full transition cursor-pointer"
                      >
                        <span className="font-bold text-[#1b6b57]">+</span>
                        <span>{n}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={customNoteInput}
                      onChange={(e) => setCustomNoteInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomNote();
                        }
                      }}
                      placeholder="Write your own..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] outline-none text-xs font-semibold bg-[#fcfaf6]"
                    />
                    <button
                      type="button"
                      onClick={addCustomNote}
                      className="px-4 py-2.5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfxPop();
                  setStep(4);
                }}
                className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next</span>
                <span>→</span>
              </button>
            </div>
          )}

          {/* BUILDER STEP 4 */}
          {mode === 'builder' && step === 4 && (
            <div key="step-4" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    Add your favourite photos.
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1 leading-relaxed">
                    Up to 4. Each one gets a caption — and one of them turns into a puzzle they have to put back together.
                  </p>
                </div>

                <label
                  htmlFor="bf-photo-file-input"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverZone(true);
                  }}
                  onDragLeave={() => setDragOverZone(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverZone(false);
                    ingestPhotoFiles(Array.from(e.dataTransfer?.files || []));
                  }}
                  className={`block cursor-pointer border-2 border-dashed border-[#69b39c] rounded-3xl p-6 text-center transition ${
                    dragOverZone ? 'border-[#1b6b57] bg-[#e6f3ef]/50' : 'bg-[#f4faf7] hover:bg-[#ebf6f1]'
                  }`}
                >
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-[#cde3dc] flex items-center justify-center text-2xl shadow-2xs mb-2">
                    📷
                  </div>
                  <p className="text-sm font-extrabold text-[#1b6b57]">
                    Tap to add photos — or drop them here
                  </p>
                  <p className="text-xs text-[#5c6b63] mt-1">
                    JPG or PNG · up to 4 · {photos.length}/4 added
                  </p>
                  <input
                    id="bf-photo-file-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    onChange={(e) => {
                      ingestPhotoFiles(Array.from(e.target.files || []));
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>

                <div className="space-y-3">
                  {photos.map((p, idx) => (
                    <div
                      key={p.id}
                      className="bg-white border border-[#e6dfd3] rounded-2xl p-3 flex items-center gap-3 shadow-2xs"
                    >
                      <img
                        src={p.url}
                        onError={(e) => {
                          e.currentTarget.src = defaultPhotoUrl;
                        }}
                        alt={`Memory ${idx + 1}`}
                        className="w-16 h-16 rounded-xl object-cover border border-[#e6dfd3] shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setPuzzlePhoto(idx)}
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                              p.isPuzzle
                                ? 'bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]'
                                : 'bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]'
                            }`}
                          >
                            {p.isPuzzle ? '🧩 Puzzle Photo' : 'Make Puzzle'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="w-7 h-7 rounded-full bg-[#fee2e2] hover:bg-[#fecaca] text-[#b91c1c] text-xs font-extrabold flex items-center justify-center cursor-pointer"
                            title="Remove photo"
                          >
                            ×
                          </button>
                        </div>
                        <input
                          type="text"
                          value={p.caption}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setPhotos((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, caption: nextVal } : item))
                            );
                          }}
                          placeholder="Add a caption..."
                          className="w-full px-3 py-1.5 rounded-xl border border-[#e6dfd3] text-xs font-medium text-[#1f2924] bg-[#fcfaf6] outline-none focus:border-[#1b6b57]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#1f2924]">How hard should the puzzle be?</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfxClick();
                        setPuzzleDifficulty('easy');
                      }}
                      className={`p-3 rounded-2xl border-2 text-center transition cursor-pointer ${
                        puzzleDifficulty === 'easy'
                          ? 'bg-[#e6f3ef] border-[#1b6b57] text-[#134f40]'
                          : 'bg-[#fcfaf6] border-[#e6dfd3] text-[#374151]'
                      }`}
                    >
                      <p className="text-sm font-extrabold">🧩 Easy</p>
                      <p className="text-xs font-semibold opacity-80">9 pieces</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfxClick();
                        setPuzzleDifficulty('hard');
                      }}
                      className={`p-3 rounded-2xl border-2 text-center transition cursor-pointer ${
                        puzzleDifficulty === 'hard'
                          ? 'bg-[#e6f3ef] border-[#1b6b57] text-[#134f40]'
                          : 'bg-[#fcfaf6] border-[#e6dfd3] text-[#374151]'
                      }`}
                    >
                      <p className="text-sm font-extrabold">🧠 Hard</p>
                      <p className="text-xs font-semibold opacity-80">16 pieces</p>
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfxPop();
                  setStep(5);
                }}
                className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next</span>
                <span>→</span>
              </button>
            </div>
          )}

          {/* BUILDER STEP 5 */}
          {mode === 'builder' && step === 5 && (
            <div key="step-5" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    Write them a message.
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1 leading-relaxed">
                    It arrives sealed inside an envelope, so they have to break the seal to read it. Say the thing you never say out loud.
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-2">
                  <textarea
                    rows={5}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] p-3.5 text-sm font-medium text-[#1f2924] bg-[#fcfaf6] outline-none resize-none"
                  />
                  <div className="flex justify-end">
                    <span className="text-xs font-bold text-[#6b7280]">{message.length}/500</span>
                  </div>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#1f2924]">Pick a stamp for the seal</p>
                  <div className="grid grid-cols-5 gap-2">
                    {STAMPS.map((s) => {
                      const active = stamp === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            sfxClick();
                            setStamp(s.id);
                          }}
                          className={`py-3 rounded-2xl border-2 text-xl flex items-center justify-center transition cursor-pointer ${
                            active
                              ? 'bg-[#fef3c7] border-[#f59e0b] scale-105'
                              : 'bg-[#fcfaf6] border-[#e6dfd3] hover:border-[#cbbfa9]'
                          }`}
                        >
                          {s.symbol}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#1f2924]">Pick a sticker to go with it</p>
                  <div className="grid grid-cols-5 gap-2">
                    {STICKERS.map((st) => {
                      const active = sticker === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            sfxClick();
                            setSticker(st.id);
                          }}
                          className={`py-3 rounded-2xl border-2 text-2xl flex items-center justify-center transition cursor-pointer ${
                            active
                              ? 'bg-[#e6f3ef] border-[#1b6b57] scale-105'
                              : 'bg-[#fcfaf6] border-[#e6dfd3] hover:border-[#cbbfa9]'
                          }`}
                        >
                          {st.symbol}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick();
                    setStep(4);
                  }}
                  className="w-14 h-14 rounded-2xl bg-[#efe8dc] hover:bg-[#e3d9c8] text-[#1f2924] font-extrabold text-lg flex items-center justify-center transition shrink-0 cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setStep(6);
                  }}
                  className="flex-1 py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Next</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* BUILDER STEP 6 */}
          {mode === 'builder' && step === 6 && (
            <div key="step-6" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    Set your friendship rules.
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1 leading-relaxed">
                    The promises you two already live by. At the end they tick each one and sign it with their finger.
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1f2924]">
                      Your rules <span className="font-normal text-[#6b7280]">— pick up to 5</span>
                    </span>
                    <span className="text-xs font-extrabold text-[#1b6b57]">{rules.length}/5</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {rules.map((r, idx) => (
                      <span
                        key={`${r}-${idx}`}
                        className="inline-flex items-center gap-1.5 bg-[#fef1e4] border border-[#f5c89b] text-[#7c2d12] text-xs font-bold px-3 py-1.5 rounded-full"
                      >
                        <span>{r}</span>
                        <button
                          type="button"
                          onClick={() => removeRule(idx)}
                          className="text-[#9a3412] font-extrabold cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {PRESET_RULES.filter((r) => !rules.includes(r)).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => addPresetRule(r)}
                        className="inline-flex items-center gap-1 bg-[#f7f3ec] hover:bg-[#ede5d8] border border-[#e2d8c8] text-[#374151] text-xs font-semibold px-3 py-1.5 rounded-full transition cursor-pointer"
                      >
                        <span className="font-bold text-[#1b6b57]">+</span>
                        <span>{r}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={customRuleInput}
                      onChange={(e) => setCustomRuleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomRule();
                        }
                      }}
                      placeholder="Write your own rule..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] outline-none text-xs font-semibold bg-[#fcfaf6]"
                    />
                    <button
                      type="button"
                      onClick={addCustomRule}
                      className="px-4 py-2.5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick();
                    setStep(5);
                  }}
                  className="w-14 h-14 rounded-2xl bg-[#efe8dc] hover:bg-[#e3d9c8] text-[#1f2924] font-extrabold text-lg flex items-center justify-center transition shrink-0 cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setStep(7);
                  }}
                  className="flex-1 py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>See how it looks</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* BUILDER STEP 7 */}
          {mode === 'builder' && step === 7 && (
            <div key="step-7" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1f2924]">
                    Lock your gift.
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-1">
                    Only {safeFriendName} can open it, with this PIN.
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1f2924]">Gift PIN</span>
                    <div className="inline-flex bg-[#f3ede2] p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => handleSetPinLength(4)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                          pinLength === 4 ? 'bg-[#1b6b57] text-white' : 'text-[#5c6b63]'
                        }`}
                      >
                        4 digits
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetPinLength(6)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                          pinLength === 6 ? 'bg-[#1b6b57] text-white' : 'text-[#5c6b63]'
                        }`}
                      >
                        6 digits
                      </button>
                    </div>
                  </div>

                  <div className={`grid ${pinLength === 6 ? 'grid-cols-6 gap-1.5' : 'grid-cols-4 gap-2.5'}`}>
                    {pin.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          builderPinRefs.current[idx] = el;
                        }}
                        type={pinHidden ? 'password' : 'text'}
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleBuilderPinInput(idx, e.target.value)}
                        className="w-full h-14 text-center text-xl font-extrabold rounded-2xl border-2 border-[#1b6b57] bg-[#f8fbf9] text-[#1f2924] outline-none"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setPinHidden((h) => !h)}
                      className="font-bold text-[#1b6b57] hover:underline cursor-pointer"
                    >
                      {pinHidden ? '👁 Show' : '🙈 Hide'}
                    </button>
                    <span className="text-[#6b7280]">Easy to remember.</span>
                  </div>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-2">
                  <label htmlFor="pin-hint-input" className="block text-xs font-bold text-[#1f2924]">
                    Hint for {safeFriendName} <span className="font-normal text-[#6b7280]">optional</span>
                  </label>
                  <input
                    id="pin-hint-input"
                    type="text"
                    value={hint}
                    onChange={(e) => setHint(e.target.value)}
                    placeholder="e.g. Try. 1234"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-[#e6dfd3] focus:border-[#1b6b57] outline-none text-sm font-semibold bg-[#fcfaf6]"
                  />
                </div>

                <div className="bg-[#eef5f2] border border-[#cde3dc] rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#134f40] font-medium">
                  <span>🔒</span>
                  <span>
                    {safeFriendName} will type this PIN to open the gift. You will see it again with your link.
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick();
                    setStep(6);
                  }}
                  className="w-14 h-14 rounded-2xl bg-[#efe8dc] hover:bg-[#e3d9c8] text-[#1f2924] font-extrabold text-lg flex items-center justify-center transition shrink-0 cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxChime();
                    setMode('ready');
                  }}
                  className="flex-1 py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>See the preview</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* READY SUMMARY SCREEN */}
          {mode === 'ready' && (
            <div key="ready" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-xl font-extrabold text-[#1f2924]">
                    It&apos;s{' '}
                    <span className="text-[#1b6b57] underline decoration-[#f39c38] decoration-2 underline-offset-4">
                      ready.
                    </span>
                  </p>
                  <p className="text-xs text-[#5c6b63]">
                    Try it yourself first. This is exactly what {safeFriendName} will see.
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 shadow-xs text-center space-y-3">
                  <svg viewBox="0 0 360 44" className="w-full h-9 mx-auto">
                    <path
                      d="M10 22 Q 55 4, 100 22 T 190 22 T 280 22 T 350 22"
                      fill="none"
                      stroke="#f39c38"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <circle cx="70" cy="14" r="7" fill="#1b6b57" />
                    <circle cx="180" cy="22" r="7" fill="#ec4899" />
                    <circle cx="290" cy="14" r="7" fill="#3b82f6" />
                  </svg>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">For</p>
                    <h2 className="text-2xl font-extrabold text-[#1f2924]">{safeFriendName}</h2>
                    <p className="text-xs font-semibold text-[#5c6b63] mt-0.5">
                      from <span className="text-[#1f2924] font-bold">{safeYourName}</span> · my{' '}
                      {friendType.toLowerCase()} friend
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                    {[
                      '🚪 The door',
                      '🧶 The band',
                      '📅 Hall of Days',
                      '🖼️ The gallery',
                      '🧩 Restoration',
                      '📌 Whisper wall',
                      '✉️ The letter',
                      '✍️ The renewal',
                      '🏅 Certificate',
                    ].map((pill) => (
                      <span
                        key={pill}
                        className="px-2.5 py-1 rounded-full bg-[#f8f4ed] border border-[#e6dfd3] text-[11px] font-bold text-[#374151]"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
                  <span className="bg-[#fef3c7] text-[#92400e] px-3 py-1.5 rounded-full">🤪 {vibe}</span>
                  <span className="bg-[#e6f3ef] text-[#134f40] px-3 py-1.5 rounded-full">
                    📅 since {startMonth} {startYear} ({stats.days.toLocaleString()}d)
                  </span>
                </div>

                <div className="flex flex-wrap justify-center gap-2 text-xs font-semibold text-[#374151]">
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-2xl">
                    📝 {selectedNotes.length} notes
                  </span>
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-2xl">
                    🖼️ {photos.length} photo{photos.length > 1 ? 's' : ''}
                  </span>
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-2xl">
                    🧩 {puzzleCount}-piece puzzle
                  </span>
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-2xl">
                    ✉️ a sealed letter
                  </span>
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-2xl">
                    📜 {rules.length} rules
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={startPreviewPinScreen}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>👀</span>
                  <span>Take a look inside</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfxClick();
                    setMode('builder');
                    setStep(1);
                  }}
                  className="w-full py-3.5 px-5 rounded-2xl bg-white hover:bg-[#f5efe4] border-2 border-[#e6dfd3] text-[#1f2924] font-bold text-sm transition cursor-pointer"
                >
                  Change something
                </button>
              </div>
            </div>
          )}

          {/* PIN LOCK SCREEN */}
          {mode === 'pin' && (
            <div key="pin" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5 text-center pt-2">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-[#fef3c7] border border-[#fde68a] flex items-center justify-center text-3xl shadow-xs">
                  ✉️
                </div>

                <div>
                  <p className="text-[11px] font-extrabold tracking-widest uppercase text-[#1b6b57]">
                    A PRIVATE GIFT
                  </p>
                  <h1 className="text-3xl font-extrabold text-[#1f2924] mt-1">For {safeFriendName}</h1>
                  <p className="text-xs text-[#5c6b63] mt-1.5">
                    {safeYourName} locked this gift. Enter the {pinLength}-digit PIN to open it.
                  </p>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-5 space-y-4">
                  <div className={`grid ${pinLength === 6 ? 'grid-cols-6 gap-1.5' : 'grid-cols-4 gap-2.5'}`}>
                    {pinInput.map((val, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          unlockPinRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={val}
                        onChange={(e) => handleUnlockPinInput(i, e.target.value)}
                        onKeyDown={(e) => handleUnlockPinKey(e, i)}
                        className={`w-full h-14 text-center text-xl font-extrabold rounded-2xl border-2 ${
                          pinError
                            ? 'border-rose-500 bg-rose-50'
                            : 'border-[#d6cec0] focus:border-[#1b6b57] bg-[#fcfaf6]'
                        } text-[#1f2924] outline-none`}
                      />
                    ))}
                  </div>

                  {pinError && <p className="text-xs font-bold text-rose-600">{pinError}</p>}

                  {hint && (
                    <div className="inline-flex items-center gap-1.5 bg-[#f7f3ec] border border-[#e6dfd3] px-3.5 py-2 rounded-full text-xs font-semibold text-[#5c6b63]">
                      <span>💡</span>
                      <span>
                        Hint from {safeYourName}: <strong className="text-[#1f2924]">{hint}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => verifyGiftPin()}
                  className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition cursor-pointer"
                >
                  Open the gift
                </button>

                <div className="flex items-center justify-center gap-4 text-xs font-bold text-[#5c6b63]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('builder');
                      setStep(1);
                    }}
                    className="hover:text-[#1f2924] cursor-pointer"
                  >
                    Back to edit
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('builder');
                      setStep(7);
                    }}
                    className="hover:text-[#1f2924] cursor-pointer"
                  >
                    Change PIN
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* INTRO LETTER */}
          {mode === 'intro-letter' && (
            <div key="intro-letter" className="bf-enter flex-1 flex flex-col justify-between gap-6 pt-2">
              <div className="bf-lined-paper rounded-3xl border border-[#e2d7c5] shadow-md p-6 pl-12 space-y-4">
                <p className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#1f2924]">
                  Dear {safeFriendName},
                </p>
                <p className="text-base font-medium text-[#2d3a33] leading-8">
                  {safeYourName} built it. One visitor only.
                </p>
                <p className="text-base font-medium text-[#2d3a33] leading-8">
                  Find a quiet minute and turn your sound on.
                </p>
                <p className="font-['Playfair_Display',Georgia,serif] italic text-xl font-bold text-right text-[#1b6b57] pt-2">
                  {safeYourName}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLetterKnock}
                className="w-full py-4 px-6 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] active:scale-[0.99] text-white font-extrabold text-base shadow-lg transition flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>Knock three times</span>
                <span className="inline-flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full inline-block transition ${
                        i < knocks ? 'bg-white scale-110' : 'bg-white/40'
                      }`}
                    />
                  ))}
                </span>
              </button>
            </div>
          )}

          {/* MUSEUM DOOR */}
          {mode === 'door' && (
            <div
              key="door"
              className="bf-enter flex-1 rounded-3xl bg-gradient-to-b from-[#173a31] via-[#1f4d41] to-[#122e27] text-white p-5 flex flex-col justify-between items-center text-center relative overflow-hidden"
            >
              <div className="space-y-1.5 z-10">
                <p className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#fde68a]">
                  CLOSED TO EVERYONE. EXCEPT YOU.
                </p>
                <h1 className="text-xl font-extrabold leading-snug">{safeYourName} built you a museum.</h1>
                <p className="text-xs text-white/80">Knock three times. That&apos;s the rule.</p>
              </div>

              <div className="my-3 relative w-56 h-72 flex items-center justify-center z-10">
                {doorOpening ? (
                  <div className="w-full h-full rounded-t-full bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#b45309] shadow-[0_0_50px_rgba(251,191,36,0.65)] flex flex-col items-center justify-center p-5 text-[#1f2924] bf-enter">
                    <p className="text-lg font-extrabold">Come in, {safeFriendName}.</p>
                    <p className="text-xs font-bold mt-1 opacity-90">
                      9 rooms, and every one of them is about you.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleDoorKnock}
                    className="cursor-pointer w-full h-full rounded-t-full bg-gradient-to-b from-[#1e7865] to-[#145446] border-4 border-[#2ca38a]/50 shadow-2xl flex flex-col items-center justify-center p-4 relative transition transform hover:scale-[1.01] active:scale-[0.98]"
                  >
                    <div className="bg-[#fffdf8] text-[#1f2924] rounded-xl px-3.5 py-2.5 shadow-md border border-[#e6dfd3] max-w-[175px]">
                      <p className="text-[11px] font-extrabold leading-tight">
                        The Museum of {safeFriendName}
                      </p>
                      <p className="text-[10px] font-semibold text-[#5c6b63] mt-0.5">one visitor only</p>
                    </div>
                    <div className="mt-5 w-9 h-9 rounded-full border-4 border-[#facc15] shadow-md" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5 z-10 w-full">
                <div className="flex items-center justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`w-3 h-3 rounded-full transition ${
                        doorOpening || i < knocks ? 'bg-[#fbbf24] scale-110' : 'bg-white/25'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs font-semibold text-[#fde68a]">
                  {doorOpening ? 'Walking you in...' : 'Tap the door to knock (3 knocks)'}
                </p>
              </div>
            </div>
          )}

          {/* ROOM 1: FRIENDSHIP BAND */}
          {mode === 'room-1' && (
            <div key="room-1" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5 text-center pt-2">
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                  ROOM 1 · THE ENTRANCE
                </p>
                <h1 className="text-2xl font-extrabold text-[#1f2924] leading-snug">
                  First, your friendship <span className="text-[#f39c38]">band.</span>
                </h1>
                <p className="text-xs text-[#5c6b63]">
                  This one was made for you. Tap the button to tie it on.
                </p>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-6 shadow-xs">
                  <svg viewBox="0 0 320 74" className="w-full h-16 bf-band-wave">
                    <path
                      d="M8 37 Q 48 10, 88 37 T 168 37 T 248 37 T 312 37"
                      fill="none"
                      stroke="#f39c38"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M8 37 Q 48 64, 88 37 T 168 37 T 248 37 T 312 37"
                      fill="none"
                      stroke="#1b6b57"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M8 26 Q 48 52, 88 26 T 168 26 T 248 26 T 312 26"
                      fill="none"
                      stroke="#ec4899"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p className={`mt-2 text-xs font-bold ${bandTied ? 'text-[#1b6b57]' : 'text-[#6b7280]'}`}>
                    {bandTied ? `✓ Tied around ${safeFriendName}'s wrist!` : 'Waiting to be tied...'}
                  </p>
                </div>
              </div>

              <div>
                {bandTied ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfxPop();
                      setMode('room-2');
                    }}
                    className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>See our days</span>
                    <span>→</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={tieFriendshipBand}
                    className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Tie it on</span>
                    <span>🤝</span>
                  </button>
                )}
                {renderRoomProgressBar(1)}
              </div>
            </div>
          )}

          {/* ROOM 2: HALL OF DAYS */}
          {mode === 'room-2' && (
            <div key="room-2" className="bf-enter flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5 text-center pt-2">
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                  ROOM 2 · SINCE {startMonth.toUpperCase()} {startYear}
                </p>
                <h1 className="text-xl font-bold text-[#1f2924]">We have been friends for</h1>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-6 shadow-xs">
                  <div className="text-5xl font-extrabold text-[#e11d48] tracking-tight">
                    {stats.days.toLocaleString()}
                  </div>
                  <p className="text-sm font-extrabold tracking-widest uppercase text-[#5c6b63] mt-1">DAYS</p>

                  <div className="grid grid-cols-3 gap-2.5 mt-5">
                    <div className="bg-[#fbf8f3] border border-[#e6dfd3] rounded-2xl p-3">
                      <p className="text-xl font-extrabold text-[#1f2924]">{stats.years}</p>
                      <p className="text-[10px] font-bold uppercase text-[#6b7280] mt-0.5">Years in</p>
                    </div>
                    <div className="bg-[#fbf8f3] border border-[#e6dfd3] rounded-2xl p-3">
                      <p className="text-xl font-extrabold text-[#1f2924]">
                        {stats.weekends.toLocaleString()}
                      </p>
                      <p className="text-[10px] font-bold uppercase text-[#6b7280] mt-0.5">Weekends</p>
                    </div>
                    <div className="bg-[#fbf8f3] border border-[#e6dfd3] rounded-2xl p-3">
                      <p className="text-xl font-extrabold text-[#1f2924]">{stats.seasons}</p>
                      <p className="text-[10px] font-bold uppercase text-[#6b7280] mt-0.5">Seasons</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs italic text-[#5c6b63]">
                  {safeYourName} counted every single one of them.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setMode('room-3');
                  }}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>See our photos</span>
                  <span>→</span>
                </button>
                {renderRoomProgressBar(2)}
              </div>
            </div>
          )}

          {/* ROOM 3: SCRATCH GALLERY */}
          {mode === 'room-3' && (
            <div key="room-3" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4 text-center">
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                  ROOM 3 · THE GALLERY
                </p>
                <h1 className="text-2xl font-extrabold text-[#1f2924]">
                  Our <span className="text-[#1b6b57]">photos</span>
                </h1>
                <p className="text-xs text-[#5c6b63]">
                  Each one is covered. Rub your finger across to see it.
                </p>

                <div className="bg-white border-4 border-[#e8cfa0] rounded-3xl p-3 shadow-sm">
                  <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#f5efe4]">
                    <img
                      src={currentPhoto.url}
                      onError={(e) => {
                        e.currentTarget.src = defaultPhotoUrl;
                      }}
                      alt="Gallery photo"
                      className="w-full h-full object-cover select-none"
                    />
                    <canvas
                      ref={scratchCanvasRef}
                      className={`absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
                        scratchCleared ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                    />
                  </div>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-2xl p-3">
                  <p className="text-sm font-bold text-[#1f2924]">{currentPhoto.caption || 'Untitled'}</p>
                  <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#6b7280] mt-0.5">
                    EXHIBIT {currentGalleryIdx + 1} · FROM THE {safeYourName.toUpperCase()} COLLECTION
                  </p>
                </div>

                {photos.length > 1 && (
                  <div className="flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        sfxClick();
                        setActiveGalleryIndex((i) => (i - 1 + photos.length) % photos.length);
                      }}
                      className="w-10 h-10 rounded-full bg-white border border-[#e6dfd3] font-bold text-[#1f2924] cursor-pointer"
                    >
                      ←
                    </button>
                    <span className="text-xs font-extrabold text-[#5c6b63]">
                      {currentGalleryIdx + 1} / {photos.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfxClick();
                        setActiveGalleryIndex((i) => (i + 1) % photos.length);
                      }}
                      className="w-10 h-10 rounded-full bg-white border border-[#e6dfd3] font-bold text-[#1f2924] cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={initPuzzleRoom4}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Keep walking</span>
                  <span>→</span>
                </button>
                {renderRoomProgressBar(3)}
              </div>
            </div>
          )}

          {/* ROOM 4: RESTORATION DESK PUZZLE */}
          {mode === 'room-4' && (
            <div key="room-4" className="bf-enter flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3 text-center">
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                  ROOM 4 · THE RESTORATION DESK
                </p>
                <h1 className="text-2xl font-extrabold text-[#1f2924]">
                  This photo fell <span className="text-[#f39c38]">apart.</span>
                </h1>
                <p className="text-xs text-[#5c6b63]">
                  Put the pieces back in order. Tap two pieces to swap them, or drag one where you want it.
                </p>

                <div className="flex items-center justify-center gap-2 text-xs font-bold">
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-xl">
                    Moves <span className="text-[#1f2924]">{puzzleMoves}</span>
                  </span>
                  <span className="bg-white border border-[#e6dfd3] px-3 py-1.5 rounded-xl">
                    ⏱ <span className="text-[#1f2924]">{formatPuzzleTime(puzzleSeconds)}</span>
                  </span>
                  <button
                    type="button"
                    onPointerDown={() => setPuzzlePeeking(true)}
                    onPointerUp={() => setPuzzlePeeking(false)}
                    onPointerLeave={() => setPuzzlePeeking(false)}
                    className="bg-[#fef3c7] hover:bg-[#fde68a] border border-[#f59e0b]/50 text-[#92400e] px-3 py-1.5 rounded-xl font-extrabold cursor-pointer"
                  >
                    👁 Hold to peek
                  </button>
                </div>

                {puzzlePeeking || puzzleSolved ? (
                  <div className="bg-white border-4 border-[#1b6b57] rounded-3xl p-2 shadow-sm">
                    <img
                      src={puzzlePhotoUrl}
                      onError={(e) => {
                        e.currentTarget.src = defaultPhotoUrl;
                      }}
                      alt="Restored photo"
                      className="w-full aspect-square object-cover rounded-2xl"
                    />
                  </div>
                ) : (
                  <div
                    className={`grid ${
                      gridSize === 4 ? 'grid-cols-4' : 'grid-cols-3'
                    } gap-1 bg-[#e8dfd0] p-2 rounded-3xl border border-[#d6cbb9] aspect-square select-none`}
                  >
                    {puzzleTiles.map((pieceId, slotIdx) => {
                      const row = Math.floor(pieceId / gridSize);
                      const col = pieceId % gridSize;
                      const selected = puzzleSelectedIndex === slotIdx;
                      const tileSizePct = gridSize * 100;
                      const offsetX = -(col * 100);
                      const offsetY = -(row * 100);
                      return (
                        <div
                          key={slotIdx}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('text/plain', String(slotIdx))}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handlePuzzleDrop(e, slotIdx)}
                          onClick={() => handlePuzzleTap(slotIdx)}
                          className={`relative overflow-hidden rounded-xl cursor-pointer border-2 transition transform ${
                            selected
                              ? 'border-[#1b6b57] scale-[1.03] ring-2 ring-[#1b6b57]/50 z-10'
                              : 'border-white/80 hover:border-[#f39c38]'
                          }`}
                        >
                          <img
                            src={puzzlePhotoUrl}
                            onError={(e) => {
                              e.currentTarget.src = defaultPhotoUrl;
                            }}
                            alt=""
                            draggable={false}
                            className="absolute max-w-none object-cover pointer-events-none select-none"
                            style={{
                              width: `${tileSizePct}%`,
                              height: `${tileSizePct}%`,
                              left: `${offsetX}%`,
                              top: `${offsetY}%`,
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {puzzleSolved ? (
                  <div className="bg-[#ecfdf5] border border-[#34d399] text-[#065f46] rounded-2xl p-3 text-xs font-bold">
                    ✓ Fixed it in {puzzleMoves} moves and {formatPuzzleTime(puzzleSeconds)}! {safeYourName} would
                    be impressed.
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={autoSolvePuzzle}
                      className="text-[11px] font-bold text-[#6b7280] hover:text-[#1b6b57] underline cursor-pointer"
                    >
                      Auto-complete puzzle
                    </button>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setMode('room-5');
                  }}
                  className={`w-full py-4 px-5 rounded-2xl ${
                    puzzleSolved ? 'bg-[#1b6b57] hover:bg-[#134f40]' : 'bg-[#f39c38] hover:bg-[#e28922]'
                  } text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer`}
                >
                  <span>Next room</span>
                  <span>→</span>
                </button>
                {renderRoomProgressBar(4)}
              </div>
            </div>
          )}

          {/* ROOM 5: NOTE WALL */}
          {mode === 'room-5' && (
            <div key="room-5" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                    ROOM 5 · THE NOTE WALL
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#1f2924] mt-1">
                    {safeYourName} wrote these about you
                  </h1>
                  <p className="text-xs text-[#5c6b63] mt-0.5">Tap each note to open it.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {notesList.map((noteText, idx) => {
                    const opened = openedNotes.includes(idx);
                    return (
                      <button
                        key={`${noteText}-${idx}`}
                        type="button"
                        onClick={() => openWallNote(idx)}
                        className={`min-h-[108px] p-4 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center cursor-pointer ${
                          opened
                            ? 'bg-[#fff7ed] border-[#f59e0b] text-[#1f2924] shadow-xs'
                            : 'bg-white border-[#e6dfd3] hover:border-[#cbbfa9] text-[#6b7280]'
                        }`}
                      >
                        {opened ? (
                          <p className="text-xs font-bold leading-relaxed text-[#1f2924]">{noteText}</p>
                        ) : (
                          <>
                            <span className="text-xl mb-1">📄</span>
                            <span className="text-[11px] font-extrabold tracking-widest uppercase">
                              NOTE {idx + 1}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="text-center text-xs font-bold text-[#5c6b63]">
                  {openedNotes.length} of {notesList.length} opened
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => handleRoom5Next(notesList.length)}
                  className={`w-full py-4 px-5 rounded-2xl ${
                    allNotesOpened ? 'bg-[#1b6b57] hover:bg-[#134f40]' : 'bg-[#f39c38] hover:bg-[#e28922]'
                  } text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer`}
                >
                  <span>{allNotesOpened ? 'Next room' : 'Open every note first'}</span>
                  <span>{allNotesOpened ? '→' : '🔒'}</span>
                </button>
                {renderRoomProgressBar(5)}
              </div>
            </div>
          )}

          {/* ROOM 6: SEALED ENVELOPE LETTER */}
          {mode === 'room-6' && (
            <div key="room-6" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4 text-center pt-1">
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                  ROOM 6 · THE READING ROOM
                </p>

                {!envelopeOpened ? (
                  <>
                    <h1 className="text-2xl font-extrabold text-[#1f2924]">
                      A letter, sealed just for <span className="text-[#f39c38]">you.</span>
                    </h1>
                    <p className="text-xs text-[#5c6b63]">Tap the seal to break it and read the letter.</p>

                    <div className="my-4 bg-gradient-to-b from-[#d99b52] to-[#b5752e] rounded-3xl p-8 shadow-lg border border-[#a16220] relative flex flex-col items-center justify-center min-h-[230px]">
                      <div className="w-full h-1 bg-[#f5deb3]/40 rounded-full mb-6" />
                      <button
                        type="button"
                        onClick={breakEnvelopeSeal}
                        className="w-16 h-16 rounded-full bg-gradient-to-br from-[#fb7185] to-[#e11d48] text-white text-2xl shadow-xl border-4 border-[#fde68a] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
                        title="Tap to open seal"
                      >
                        {stampObj.symbol}
                      </button>
                      <p className="text-xs font-bold text-white/90 mt-4">✨ Tap the seal to open it</p>
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="text-2xl font-extrabold text-[#1f2924]">
                      {safeYourName} wrote you <span className="text-[#f39c38]">this.</span>
                    </h1>

                    <div className="bg-white border border-[#e6dfd3] rounded-3xl p-6 shadow-xs text-left space-y-4">
                      <p className="text-base font-medium text-[#1f2924] leading-relaxed whitespace-pre-line">
                        {message}
                      </p>
                      <p className="text-right font-['Playfair_Display',Georgia,serif] italic text-lg font-bold text-[#1b6b57]">
                        — {safeYourName}
                      </p>
                    </div>

                    <div className="text-5xl pt-1">{stickerObj.symbol}</div>
                  </>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setMode('room-7');
                  }}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>One last room</span>
                  <span>→</span>
                </button>
                {renderRoomProgressBar(6)}
              </div>
            </div>
          )}

          {/* ROOM 7: FRIENDSHIP RULES & SIGNATURE */}
          {mode === 'room-7' && (
            <div key="room-7" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#1b6b57]">
                    ROOM 7 · THE PROMISES
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#1f2924] mt-1">
                    Tick each promise, then <span className="text-[#f39c38]">sign.</span>
                  </h1>
                </div>

                <div className="bg-white border border-[#e6dfd3] rounded-3xl p-4 space-y-3 shadow-xs relative overflow-hidden">
                  <div className="text-center border-b border-[#f0eae0] pb-2.5">
                    <p className="text-sm font-extrabold text-[#1f2924]">Our Friendship Rules</p>
                    <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#6b7280]">
                      BETWEEN {safeYourName.toUpperCase()} AND {safeFriendName.toUpperCase()}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {rulesList.map((ruleText, idx) => {
                      const checked = checkedRules.includes(idx);
                      return (
                        <button
                          key={`${ruleText}-${idx}`}
                          type="button"
                          onClick={() => togglePromiseCheck(idx)}
                          className={`w-full p-2.5 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                            checked ? 'bg-[#ecfdf5] border-[#34d399]' : 'bg-[#fcfaf6] border-[#e6dfd3]'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-extrabold shrink-0 ${
                              checked ? 'bg-[#10b981] text-white' : 'border-2 border-[#cbd5e1] bg-white'
                            }`}
                          >
                            {checked ? '✓' : ''}
                          </span>
                          <span className="text-xs font-bold text-[#1f2924]">
                            {idx + 1}. {ruleText}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#6b7280]">
                        SIGN HERE WITH YOUR FINGER
                      </span>
                      <button
                        type="button"
                        onClick={clearSignaturePad}
                        className="text-xs font-bold text-[#6b7280] hover:text-[#1f2924] px-2 py-0.5 rounded-lg bg-[#f3ede2] cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>

                    <canvas
                      ref={signatureCanvasRef}
                      className="w-full h-28 rounded-2xl border-2 border-dashed border-[#d6cec0] bg-[#fffdf9] touch-none cursor-crosshair"
                    />
                    <p className="text-xs font-bold text-[#5c6b63]">{safeFriendName}</p>
                  </div>

                  {friendshipRenewed && (
                    <div className="bf-stamp-anim pointer-events-none absolute inset-0 flex items-center justify-center bg-black/5">
                      <div className="border-4 border-[#dc2626] text-[#dc2626] bg-white/85 px-5 py-2 rounded-xl text-center shadow-lg">
                        <p className="text-xl font-black tracking-wider leading-none">RENEWED</p>
                        <p className="text-[10px] font-extrabold tracking-widest uppercase mt-0.5">FOR LIFE</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                {friendshipRenewed ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfxChime();
                      setMode('certificate');
                    }}
                    className="w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>View certificate</span>
                    <span>🏅</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => renewFriendship(rulesList.length)}
                    className={`w-full py-4 px-5 rounded-2xl ${
                      allRulesChecked
                        ? 'bg-[#f39c38] hover:bg-[#e28922] text-white'
                        : 'bg-[#e5dfd3] text-[#78716c]'
                    } font-extrabold text-base shadow-sm transition flex items-center justify-center gap-2 cursor-pointer`}
                  >
                    <span>Renew our friendship</span>
                    <span>🤝</span>
                  </button>
                )}
                {renderRoomProgressBar(7)}
              </div>
            </div>
          )}

          {/* CERTIFICATE SCREEN */}
          {mode === 'certificate' && (
            <div key="certificate" className="bf-enter flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4 text-center">
                <div className="text-3xl">💛</div>
                <h1 className="text-2xl font-extrabold text-[#1f2924]">
                  All of that was for <span className="text-[#f39c38]">{safeFriendName}.</span>
                </h1>

                <div className="bg-gradient-to-b from-[#fffdf8] to-[#fdf4e3] border-2 border-[#e6cf9c] rounded-3xl p-5 shadow-sm relative space-y-3">
                  <p className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#92400e]">
                    CERTIFICATE OF FRIENDSHIP
                  </p>
                  <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#1f2924]">
                    {safeFriendName} &amp; {safeYourName}
                  </h2>
                  <p className="text-xs text-[#5c6b63] leading-relaxed">
                    Together since {startMonth} {startYear}. Renewed today, indefinitely, with no option to
                    cancel.
                  </p>

                  <div className="h-16 flex items-center justify-center border-b border-[#e6d5b0] mx-6">
                    {signatureDataUrl ? (
                      <img src={signatureDataUrl} alt="Signature" className="max-h-14 object-contain" />
                    ) : (
                      <span className="font-['Playfair_Display',Georgia,serif] italic text-lg text-[#1e3a8a]">
                        {safeFriendName}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-bold tracking-widest uppercase text-[#9ca3af]">
                    SIGNED BY THE VISITOR
                  </p>

                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fbbf24] to-[#d97706] text-white flex items-center justify-center text-lg shadow-md ml-auto -mt-4">
                    🤝
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#5c6b63]">
                  <p className="font-extrabold text-[#1f2924]">Happy with it? 👌</p>
                  <p>
                    Get the link and send it to {safeFriendName}. Use ← Back at the top if you want to change
                    something first.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    sfxPop();
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full py-4 px-5 rounded-2xl bg-[#f39c38] hover:bg-[#e28922] text-white font-extrabold text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Create the link for {safeFriendName}</span>
                  <span>→</span>
                </button>
                {renderRoomProgressBar(8)}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* CHECKOUT & GIFT LINK MODAL */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#fbf8f3] w-full max-w-[450px] max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#e6dfd3] shadow-2xl p-5 bf-enter">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#e6dfd3]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1b6b57]">Your gift</p>
                <h2 className="text-lg font-extrabold text-[#1f2924]">
                  Friendship museum for {safeFriendName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfxClick();
                  setCheckoutOpen(false);
                }}
                className="w-9 h-9 rounded-full bg-[#efe8dc] hover:bg-[#e3d9c8] flex items-center justify-center text-[#1f2924] font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 bg-white border border-[#e6dfd3] rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 bg-[#e6f3ef] text-[#1b6b57] text-xs font-bold px-3 py-1 rounded-full">
                  ⚡ Launch offer · 80% off
                </span>
                <span className="text-xs font-bold text-[#d97706] bg-[#fef3c7] px-2.5 py-1 rounded-full">
                  Offer ends in {String(checkoutMins).padStart(2, '0')}:{String(checkoutSecs).padStart(2, '0')}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#5c6b63]">To pay</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm line-through text-[#9ca3af] font-semibold">৳499</span>
                  <span className="text-2xl font-extrabold text-[#1f2924]">৳99</span>
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#374151]">
                <li className="flex items-center gap-2">
                  <span className="text-[#1b6b57] font-bold">✓</span> A private page made only for{' '}
                  <strong>{safeFriendName}</strong>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1b6b57] font-bold">✓</span> Opens on any phone, no app needed
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1b6b57] font-bold">✓</span> Stays live for 90 days
                </li>
              </ul>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1f2924] mb-1.5">Your WhatsApp number</label>
                <div className="flex items-center bg-white border-2 border-[#dfd5c5] focus-within:border-[#1b6b57] rounded-2xl overflow-hidden">
                  <div className="px-3.5 py-3 bg-[#f5efe4] border-r border-[#e6dfd3] text-sm font-extrabold text-[#1f2924] flex items-center gap-1.5 select-none">
                    <span>🇧🇩</span>
                    <span>+880</span>
                  </div>
                  <input
                    type="tel"
                    value={waNumber}
                    onChange={(e) => setWaNumber(e.target.value)}
                    placeholder="1712345678"
                    className="w-full px-3.5 py-3 text-sm font-semibold text-[#1f2924] outline-none bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1f2924] mb-1.5">
                  Email <span className="font-normal text-[#6b7280]">(optional)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-3 text-sm bg-white border-2 border-[#dfd5c5] focus:border-[#1b6b57] rounded-2xl outline-none text-[#1f2924]"
                />
              </div>

              <div className="bg-[#fdf2f8] border-2 border-[#f472b6]/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#e2136e] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                      bK
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-[#9d174d]">
                        bKash Payment (Send Money / Payment)
                      </p>
                      <p className="text-[11px] text-[#831843]">
                        Send <strong>৳99</strong> to the number below
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sfxClick();
                      copyText('01799615706', 'bKash number 01799615706 copied!');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#fce7f3] border border-[#f9a8d4] text-[#be185d] text-xs font-bold transition cursor-pointer"
                  >
                    Copy
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white border border-[#fbcfe8] rounded-xl px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-[#6b7280]">bKash Number:</span>
                  <span className="text-base font-extrabold tracking-wider text-[#be185d] select-all">
                    01799615706
                  </span>
                </div>

                <div>
                  <label htmlFor="bf-bkash-txnid" className="block text-xs font-bold text-[#831843] mb-1">
                    bKash Transaction ID (TxnID) *
                  </label>
                  <input
                    id="bf-bkash-txnid"
                    type="text"
                    value={txnId}
                    onChange={(e) => setTxnId(e.target.value)}
                    placeholder="Enter TxnID (e.g. TXN9842KLM)"
                    className="w-full px-3.5 py-2.5 text-sm font-bold uppercase bg-white border-2 border-[#f9a8d4] focus:border-[#db2777] rounded-xl outline-none text-[#1f2924]"
                  />
                  <p className="text-[11px] text-[#831843]/80 mt-1">
                    টাকা পাঠানোর পর বিকাশ থেকে পাওয়া TxnID এখানে লিখে পাঠান।
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-2.5 bg-white border border-[#e6dfd3] rounded-2xl p-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sendWaChecked}
                  onChange={(e) => setSendWaChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#1b6b57] rounded"
                />
                <span className="text-xs font-medium text-[#1f2924] leading-snug">
                  Send my OurMoments Friendship gift link on WhatsApp{' '}
                  <span className="text-[10px] font-bold bg-[#dcfce7] text-[#15803d] px-1.5 py-0.5 rounded-md ml-1">
                    Recommended
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold text-[#1f2924] mb-2">💬 From our customers</p>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                <div className="min-w-[175px] bg-[#18181b] text-white rounded-2xl p-3 text-[11px] shrink-0">
                  <p className="text-amber-400 font-bold mb-1">★★★★★</p>
                  <p className="text-white/90 leading-relaxed">
                    &ldquo;Nusrat couldn&apos;t stop smiling when the door knocked 3 times!&rdquo;
                  </p>
                  <p className="text-white/50 mt-1.5 font-semibold">— Arafat, Dhaka</p>
                </div>
                <div className="min-w-[175px] bg-[#18181b] text-white rounded-2xl p-3 text-[11px] shrink-0">
                  <p className="text-amber-400 font-bold mb-1">★★★★★</p>
                  <p className="text-white/90 leading-relaxed">
                    &ldquo;The scratch gallery and 9-piece photo puzzle felt so personal.&rdquo;
                  </p>
                  <p className="text-white/50 mt-1.5 font-semibold">— Nadia, Chattogram</p>
                </div>
                <div className="min-w-[175px] bg-[#18181b] text-white rounded-2xl p-3 text-[11px] shrink-0">
                  <p className="text-amber-400 font-bold mb-1">★★★★★</p>
                  <p className="text-white/90 leading-relaxed">
                    &ldquo;Signing the friendship rules at the end made it unforgettable.&rdquo;
                  </p>
                  <p className="text-white/50 mt-1.5 font-semibold">— Tanvir, Rajshahi</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={submitBkashOrder}
              className="mt-4 w-full py-4 px-5 rounded-2xl bg-[#1b6b57] hover:bg-[#134f40] active:scale-[0.99] text-white font-extrabold text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Pay ৳99 &amp; send to {safeYourName}</span>
              <span>→</span>
            </button>

            {orderConfirmed && (
              <div className="mt-4 bg-[#ecfdf5] border-2 border-[#34d399] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#065f46]">
                    ✓ Ready to Send on WhatsApp
                  </span>
                  <span className="text-xs font-extrabold bg-[#a7f3d0] text-[#064e3b] px-2.5 py-0.5 rounded-full">
                    TxnID: {orderConfirmed.txnId}
                  </span>
                </div>
                <p className="text-xs text-[#065f46] leading-relaxed">{orderConfirmed.summary}</p>
                <a
                  href={orderConfirmed.waTarget}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-center text-xs font-extrabold transition no-underline"
                >
                  📲 Send Full Details &amp; Photos on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    sfxClick();
                    copyText(orderConfirmed.fullText, 'Full order details copied!');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-[#a7f3d0] text-[#065f46] text-xs font-bold cursor-pointer"
                >
                  📋 Copy All Order Details
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 flex items-center justify-between text-[11px] font-semibold text-[#6b7280]">
              <span>🔒 Secure payment</span>
              <span>⚡ Link in seconds</span>
              <span>🕒 Live 90 days</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
