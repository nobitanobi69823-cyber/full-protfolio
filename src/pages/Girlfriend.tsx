import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend } from '../utils/whatsappOrder';
import girlfriendCardImg from '../assets/images/girlfriend_gift_card_1797317269108.jpg';

interface GirlfriendProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type Phase = 'splash' | 'wizard' | 'summary' | 'recipient' | 'checkout' | 'confirmed';
type RecipientStage =
  | 'pin'
  | 'giftbox'
  | 'envelope'
  | 'roses'
  | 'scroll'
  | 'bow'
  | 'banner'
  | 'tree'
  | 'door'
  | 'room1'
  | 'room2'
  | 'room3'
  | 'room4'
  | 'room5'
  | 'certificate';

type MoodId = 'soft' | 'silly' | 'butterflies' | 'ride';

interface PhotoItem {
  id: string;
  src: string;
  caption: string;
  isPuzzle: boolean;
}

interface ThemeTokens {
  bgMain: string;
  bgSoft: string;
  accent: string;
  accentDark: string;
  borderDashed: string;
  themeGrad: string;
}

const MOOD_THEMES: Record<MoodId, ThemeTokens> = {
  soft: {
    bgMain: '#FDF6F6',
    bgSoft: '#FCE4EC',
    accent: '#D81B60',
    accentDark: '#AD1457',
    borderDashed: '#F48FB1',
    themeGrad: 'linear-gradient(180deg, #FFF7F8 0%, #FCEEF2 100%)',
  },
  silly: {
    bgMain: '#FFF8F2',
    bgSoft: '#FFE8D6',
    accent: '#E65100',
    accentDark: '#BF360C',
    borderDashed: '#FFAB91',
    themeGrad: 'linear-gradient(180deg, #FFF9F3 0%, #FFEFE2 100%)',
  },
  butterflies: {
    bgMain: '#FFF3F8',
    bgSoft: '#F8BBD0',
    accent: '#C2185B',
    accentDark: '#880E4F',
    borderDashed: '#F06292',
    themeGrad: 'linear-gradient(180deg, #FFF0F6 0%, #FCE4EC 100%)',
  },
  ride: {
    bgMain: '#F7F2F9',
    bgSoft: '#E1BEE7',
    accent: '#6A1B9A',
    accentDark: '#4A148C',
    borderDashed: '#BA68C8',
    themeGrad: 'linear-gradient(180deg, #F8F3FA 0%, #EFE2F5 100%)',
  },
};

const MONTHS_EN = [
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

const FIRST_THINGS_PRESETS = [
  'I was thinking about you.',
  'You are my favourite person.',
  'Still you. Always you.',
  'I made you something.',
  'Every day, it is you.',
];

const OCCASIONS = [
  { id: 'just_because', icon: '💌', label: 'Just because' },
  { id: 'love_you', icon: '❤️', label: 'I love you' },
  { id: 'anniversary', icon: '🥂', label: 'Our anniversary' },
  { id: 'birthday', icon: '🎂', label: 'Her birthday' },
  { id: 'valentines', icon: '🌹', label: "Valentine's" },
  { id: 'gf_day', icon: '👑', label: "Girlfriend's Day" },
];

const RELATIONSHIPS = [
  { id: 'girlfriend', icon: '💕', label: 'My girlfriend' },
  { id: 'love_of_life', icon: '💖', label: 'Love of my life' },
  { id: 'long_distance', icon: '🌍', label: 'Long distance' },
  { id: 'best_friend', icon: '🫶', label: 'Best friend too' },
  { id: 'fiancee', icon: '💍', label: 'My fiancée' },
  { id: 'partner', icon: '🤝', label: 'My partner' },
];

const MOODS: { id: MoodId; icon: string; title: string; desc: string }[] = [
  { id: 'soft', icon: '🌙', title: 'Soft & quiet', desc: 'Long hugs and late-night talks' },
  { id: 'silly', icon: '😆', title: 'Silly & loud', desc: 'Inside jokes nobody else gets' },
  { id: 'butterflies', icon: '🔥', title: 'Still butterflies', desc: 'You still make me nervous' },
  { id: 'ride', icon: '🛡️', title: 'Ride or die', desc: 'One call and I am already there' },
];

const REASONS_PRESETS = [
  'You make ordinary days feel like something',
  'The way you laugh at your own jokes',
  'You always know when something is off',
  'You feel like home',
  'You never make me earn your kindness',
  'The way you look at me when I am not looking',
  'You are the best part of my day',
  'You make me want to be better',
];

const PROMISES_PRESETS = [
  'Pick you first. Every time.',
  'Answer the phone at 3am, always',
  'Hold your hand in every crowd',
  'Choose you again, every ordinary morning',
  'Always share the last bite',
  'Never go to bed angry',
  'Say the hard thing, gently',
];

const WAX_SEALS = ['💕', '💋', '🌹', '🔥', '♾️'];
const LETTER_STICKERS = ['🥰', '😘', '🥺', '😍', '🧸'];
const BKASH_NUMBER = '01799615706';

const DOCK_STEPS: { icon: string; stage: RecipientStage }[] = [
  { icon: '💕', stage: 'bow' },
  { icon: '🌹', stage: 'tree' },
  { icon: '🚪', stage: 'door' },
  { icon: '🖼️', stage: 'room1' },
  { icon: '🧩', stage: 'room2' },
  { icon: '📝', stage: 'room3' },
  { icon: '💌', stage: 'room4' },
  { icon: '🤝', stage: 'room5' },
  { icon: '🏆', stage: 'certificate' },
];

const SUMMARY_MODULES = [
  { icon: '🎁', label: 'The gift' },
  { icon: '🏹', label: 'The arrow' },
  { icon: '🚪', label: 'The door' },
  { icon: '🖼️', label: 'The gallery' },
  { icon: '🧩', label: 'The puzzle' },
  { icon: '📝', label: 'The note wall' },
  { icon: '💌', label: 'The letter' },
  { icon: '🤝', label: 'The promises' },
  { icon: '✨', label: 'Something to keep' },
];

function createSampleArtDataUrl(variant: number): string {
  const svgs = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF9A9E"/>
          <stop offset="55%" stop-color="#FECFEF"/>
          <stop offset="100%" stop-color="#F6D365"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g1)"/>
      <circle cx="440" cy="150" r="65" fill="#FFF8E7" opacity="0.85"/>
      <path d="M0 430 Q180 360 340 420 T600 390 L600 600 L0 600 Z" fill="#C2185B" opacity="0.22"/>
      <path d="M0 480 Q220 430 420 490 T600 460 L600 600 L0 600 Z" fill="#880E4F" opacity="0.32"/>
      <g transform="translate(225, 250)">
        <circle cx="45" cy="40" r="24" fill="#2D1622"/>
        <path d="M15 140 C15 95, 75 95, 75 140 Z" fill="#2D1622"/>
        <circle cx="105" cy="48" r="22" fill="#4A1530"/>
        <path d="M77 140 C77 100, 133 100, 133 140 Z" fill="#4A1530"/>
        <path d="M75 12 C68 2, 54 6, 54 17 C54 28, 75 40, 75 40 C75 40, 96 28, 96 17 C96 6, 82 2, 75 12 Z" fill="#E91E63"/>
      </g>
      <text x="300" y="545" font-family="sans-serif" font-size="24" fill="#FFFFFF" text-anchor="middle" font-weight="bold">Our Golden Sunset</text>
    </svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="60%" stop-color="#4C1D95"/>
          <stop offset="100%" stop-color="#BE185D"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g2)"/>
      <circle cx="120" cy="110" r="3" fill="#FFF"/><circle cx="260" cy="80" r="4" fill="#FDE68A"/>
      <circle cx="480" cy="130" r="3.5" fill="#FFF"/><circle cx="380" cy="190" r="2.5" fill="#FFF"/>
      <circle cx="190" cy="220" r="3" fill="#FBCFE8"/><circle cx="510" cy="240" r="3" fill="#FFF"/>
      <path d="M460 95 A45 45 0 1 0 505 145 A36 36 0 1 1 460 95 Z" fill="#FEF08A"/>
      <path d="M300 230 C275 190, 210 205, 210 265 C210 325, 300 385, 300 385 C300 385, 390 325, 390 265 C390 205, 325 190, 300 230 Z" fill="#F43F5E" opacity="0.9"/>
      <text x="300" y="535" font-family="sans-serif" font-size="24" fill="#FBCFE8" text-anchor="middle" font-weight="bold">Late Night Talks</text>
    </svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDE68A"/>
          <stop offset="50%" stop-color="#FBCFE8"/>
          <stop offset="100%" stop-color="#DDD6FE"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g3)"/>
      <rect x="140" y="230" width="130" height="150" rx="22" fill="#FFFFFF" stroke="#D81B60" stroke-width="6"/>
      <path d="M270 260 Q305 260 305 295 Q305 330 270 330" fill="none" stroke="#D81B60" stroke-width="8"/>
      <rect x="330" y="245" width="120" height="135" rx="22" fill="#FFF1F2" stroke="#9D174D" stroke-width="6"/>
      <path d="M205 195 Q195 170 210 150" fill="none" stroke="#9D174D" stroke-width="5" stroke-linecap="round"/>
      <path d="M390 210 Q380 185 395 165" fill="none" stroke="#9D174D" stroke-width="5" stroke-linecap="round"/>
      <path d="M300 140 C288 122, 260 128, 260 152 C260 178, 300 202, 300 202 C300 202, 340 178, 340 152 C340 128, 312 122, 300 140 Z" fill="#D81B60"/>
      <text x="300" y="535" font-family="sans-serif" font-size="24" fill="#880E4F" text-anchor="middle" font-weight="bold">Coffee &amp; You</text>
    </svg>`,
  ];
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgs[variant % svgs.length]);
}

function generateShuffledPuzzle(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (arr.every((v, i) => v === i));
  return arr;
}

function drawMiniHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(-size, -size * 0.5, -size * 0.5, -size * 1.2, 0, -size * 0.4);
  ctx.bezierCurveTo(size * 0.5, -size * 1.2, size, -size * 0.5, 0, size * 0.3);
  ctx.fill();
  ctx.restore();
}

export const Girlfriend: React.FC<GirlfriendProps> = ({ onNavigate, initialName = 'Nusrat' }) => {
  // Core flow state
  const [phase, setPhase] = useState<Phase>('splash');
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [recipientStage, setRecipientStage] = useState<RecipientStage>('pin');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Gift Data
  const [herName, setHerName] = useState<string>(initialName);
  const [yourName, setYourName] = useState<string>('Rahul');
  const [firstThing, setFirstThing] = useState<string>('You are my favourite person.');
  const [occasion, setOccasion] = useState<string>('love_you');
  const [relationship, setRelationship] = useState<string>('love_of_life');
  const [mood, setMood] = useState<MoodId>('soft');
  const [startMonth, setStartMonth] = useState<string>('6');
  const [startYear, setStartYear] = useState<string>('2021');

  const [photos, setPhotos] = useState<PhotoItem[]>(() => [
    { id: 'p1', src: girlfriendCardImg, caption: 'Our Golden Sunset ✨', isPuzzle: true },
    { id: 'p2', src: createSampleArtDataUrl(1), caption: 'Late Night Talks 🌙', isPuzzle: false },
  ]);

  const [reasons, setReasons] = useState<string[]>([
    'You make ordinary days feel like something',
    'The way you laugh at your own jokes',
    'You always know when something is off',
    'You feel like home',
    'You never make me earn your kindness',
  ]);
  const [customReasonInput, setCustomReasonInput] = useState<string>('');
  const [reasonWarning, setReasonWarning] = useState<boolean>(false);

  const [loveLetter, setLoveLetter] = useState<string>(
    'Three years in and you still make me nervous in the best way. I don’t say it enough, so here it is in writing. You are the best thing that ever happened to me.'
  );
  const [waxSeal, setWaxSeal] = useState<string>('💕');
  const [letterSticker, setLetterSticker] = useState<string>('🥰');

  // Voice Note State
  const [voiceRecorded, setVoiceRecorded] = useState<boolean>(true);
  const [voiceDuration, setVoiceDuration] = useState<number>(6);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState<string | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [isPlayingLetterVoice, setIsPlayingLetterVoice] = useState<boolean>(false);

  // Promises State
  const [promises, setPromises] = useState<string[]>([
    'Pick you first. Every time.',
    'Answer the phone at 3am, always',
    'Hold your hand in every crowd',
    'Choose you again, every ordinary morning',
    'Always share the last bite',
  ]);
  const [customPromiseInput, setCustomPromiseInput] = useState<string>('');
  const [promiseWarning, setPromiseWarning] = useState<boolean>(false);

  // PIN Setup State
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [pinCode, setPinCode] = useState<string>('1234');
  const [showPinWizard, setShowPinWizard] = useState<boolean>(true);
  const [pinHint, setPinHint] = useState<string>("It's easy");

  // Checkout & bKash State
  const [checkoutWhatsapp, setCheckoutWhatsapp] = useState<string>('');
  const [checkoutEmail, setCheckoutEmail] = useState<string>('');
  const [checkoutTrxId, setCheckoutTrxId] = useState<string>('');
  const [checkoutSendWhatsapp, setCheckoutSendWhatsapp] = useState<boolean>(true);
  const [offerSecondsLeft, setOfferSecondsLeft] = useState<number>(598);
  const [giftCode, setGiftCode] = useState<string>('OM-1234-718');
  const [confirmedOrderText, setConfirmedOrderText] = useState<string>('');
  const [confirmedWaUrl, setConfirmedWaUrl] = useState<string>('');

  // Recipient Interactive States
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);
  const [padlockUnlocked, setPadlockUnlocked] = useState<boolean>(false);
  const [bowPierced, setBowPierced] = useState<boolean>(false);
  const [bowArrowFlying, setBowArrowFlying] = useState<boolean>(false);
  const [doorKnocks, setDoorKnocks] = useState<number>(0);
  const [doorOpened, setDoorOpened] = useState<boolean>(false);
  const [doorShaking, setDoorShaking] = useState<boolean>(false);
  const [room1Index, setRoom1Index] = useState<number>(0);
  const [puzzleTiles, setPuzzleTiles] = useState<number[]>(() => generateShuffledPuzzle());
  const [puzzleSelectedIdx, setPuzzleSelectedIdx] = useState<number | null>(null);
  const [puzzleMoves, setPuzzleMoves] = useState<number>(0);
  const [puzzleSeconds, setPuzzleSeconds] = useState<number>(0);
  const [puzzleSolved, setPuzzleSolved] = useState<boolean>(false);
  const [puzzlePeeking, setPuzzlePeeking] = useState<boolean>(false);
  const [openedNotes, setOpenedNotes] = useState<number[]>([]);
  const [letterOpened, setLetterOpened] = useState<boolean>(false);
  const [checkedPromises, setCheckedPromises] = useState<number[]>([]);
  const [promisesSealed, setPromisesSealed] = useState<boolean>(false);

  // Toast State
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);

  // Refs for Web Audio, Recording, Canvas, Timers, Bow
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const voiceAudioUrlRef = useRef<string | null>(null);
  const letterVoiceTimerRef = useRef<number | null>(null);
  const doorAdvanceTimerRef = useRef<number | null>(null);
  const sealAdvanceTimerRef = useRef<number | null>(null);
  const bowTimeoutRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  const setupPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const recPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const heartTreeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Bow & Arrow DOM refs for 60fps pointer drag without re-rendering
  const bowStringRef = useRef<SVGPathElement | null>(null);
  const bowArrowGroupRef = useRef<SVGGElement | null>(null);
  const bowAimLineRef = useRef<SVGLineElement | null>(null);
  const bowInstructionRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    voiceAudioUrlRef.current = voiceAudioUrl;
  }, [voiceAudioUrl]);

  const theme = MOOD_THEMES[mood] || MOOD_THEMES.soft;

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  }, []);

  // Web Audio Engine
  const playTone = useCallback(
    (freq: number, type: OscillatorType = 'sine', duration = 0.25, gainVal = 0.08, delay = 0) => {
      if (!soundEnabledRef.current) return;
      try {
        if (!audioCtxRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration + 0.02);
      } catch {
        // Ignore audio context blocks
      }
    },
    []
  );

  const sfx = useMemo(
    () => ({
      tap: () => playTone(520, 'sine', 0.09, 0.05),
      chime: () => {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 'sine', 0.45, 0.07, i * 0.08));
      },
      knock: () => {
        playTone(135, 'triangle', 0.14, 0.22, 0);
        playTone(95, 'sine', 0.16, 0.2, 0.04);
      },
      arrowHit: () => {
        playTone(340, 'triangle', 0.15, 0.1, 0);
        [587.33, 783.99, 987.77, 1174.66].forEach((f, i) =>
          playTone(f, 'sine', 0.48, 0.09, 0.08 + i * 0.07)
        );
      },
      crack: () => {
        playTone(240, 'sawtooth', 0.12, 0.08, 0);
        playTone(620, 'sine', 0.35, 0.08, 0.08);
      },
      stamp: () => {
        playTone(110, 'square', 0.16, 0.15, 0);
        [587.33, 739.99, 880].forEach((f, i) => playTone(f, 'sine', 0.4, 0.08, 0.1 + i * 0.07));
      },
      voiceMelody: () => {
        const notes = [392, 440, 493.88, 523.25, 493.88, 440, 392, 329.63, 392, 440, 523.25];
        notes.forEach((n, idx) => playTone(n, 'sine', 0.48, 0.07, idx * 0.42));
      },
    }),
    [playTone]
  );

  // Incoming URL param check (?gf=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get('gf');
      if (encoded) {
        const jsonStr = decodeURIComponent(atob(encoded));
        const data = JSON.parse(jsonStr);
        if (data.herName) setHerName(String(data.herName));
        if (data.yourName) setYourName(String(data.yourName));
        if (data.firstThing) setFirstThing(String(data.firstThing));
        if (data.occasion) setOccasion(String(data.occasion));
        if (data.relationship) setRelationship(String(data.relationship));
        if (data.mood && MOOD_THEMES[data.mood as MoodId]) setMood(data.mood as MoodId);
        if (data.startMonth !== undefined) setStartMonth(String(data.startMonth));
        if (data.startYear !== undefined) setStartYear(String(data.startYear));
        if (Array.isArray(data.reasons) && data.reasons.length) setReasons(data.reasons);
        if (data.loveLetter) setLoveLetter(String(data.loveLetter));
        if (data.waxSeal) setWaxSeal(String(data.waxSeal));
        if (data.letterSticker) setLetterSticker(String(data.letterSticker));
        if (Array.isArray(data.promises) && data.promises.length) setPromises(data.promises);
        if (data.pinLength === 4 || data.pinLength === 6) setPinLength(data.pinLength);
        if (data.pinCode) setPinCode(String(data.pinCode));
        if (data.pinHint !== undefined) setPinHint(String(data.pinHint));
        setPhase('recipient');
        setRecipientStage('pin');
      }
    } catch {
      // Ignore malformed gift param
    }
  }, []);

  // Cleanup everything on unmount
  useEffect(() => {
    return () => {
      if (ambientTimerRef.current) window.clearInterval(ambientTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (letterVoiceTimerRef.current) window.clearTimeout(letterVoiceTimerRef.current);
      if (doorAdvanceTimerRef.current) window.clearTimeout(doorAdvanceTimerRef.current);
      if (sealAdvanceTimerRef.current) window.clearTimeout(sealAdvanceTimerRef.current);
      if (bowTimeoutRef.current) window.clearTimeout(bowTimeoutRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (voiceAudioUrlRef.current) {
        URL.revokeObjectURL(voiceAudioUrlRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Phase 0 Splash auto-advance
  useEffect(() => {
    if (phase !== 'splash') return;
    const t = window.setTimeout(() => {
      setPhase('wizard');
    }, 1850);
    return () => window.clearTimeout(t);
  }, [phase]);

  // Romantic Girlfriend music during recipient preview
  useOccasionMusic('girlfriend', phase === 'recipient', soundEnabled);

  // Roses cascade auto-advance
  useEffect(() => {
    if (phase !== 'recipient' || recipientStage !== 'roses') return;
    const t = window.setTimeout(() => {
      setRecipientStage('scroll');
    }, 2000);
    return () => window.clearTimeout(t);
  }, [phase, recipientStage]);

  // Checkout countdown
  useEffect(() => {
    if (phase !== 'checkout') return;
    const interval = window.setInterval(() => {
      setOfferSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  // Room 2 puzzle timer
  useEffect(() => {
    if (phase !== 'recipient' || recipientStage !== 'room2' || puzzleSolved) return;
    const interval = window.setInterval(() => {
      setPuzzleSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, recipientStage, puzzleSolved]);

  // Heart Tree canvas animation
  useEffect(() => {
    if (phase !== 'recipient' || recipientStage !== 'tree') return;
    const canvas = heartTreeCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);

    const w = rect.width;
    const h = rect.height;
    const colors = ['#EC407A', '#F48FB1', '#FF7043', '#FFD54F', '#AD1457', '#FFCDD2'];
    const cx = w / 2;
    const cy = h * 0.43;
    const scale = Math.min(w, h) * 0.022;

    const leaves: { x: number; y: number; size: number; color: string; delay: number }[] = [];
    for (let i = 0; i < 230; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      leaves.push({
        x: cx + hx * scale * r,
        y: cy + hy * scale * r,
        size: 5 + Math.random() * 7,
        color: colors[i % colors.length],
        delay: 0.25 + (i / 230) * 0.65,
      });
    }

    let progress = 0;
    let animId = 0;

    const drawFrame = () => {
      progress = Math.min(1, progress + 0.024);
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      for (let a = 0; a < 12; a++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -h);
        ctx.lineTo(14, -h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const trunkProg = Math.min(1, progress / 0.4);
      ctx.strokeStyle = '#4E342E';
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx, h);
      ctx.quadraticCurveTo(cx - 8, h - (h - cy) * 0.5 * trunkProg, cx, h - (h - cy) * 0.92 * trunkProg);
      ctx.stroke();

      if (trunkProg > 0.6) {
        ctx.lineWidth = 4;
        [
          [-45, -35],
          [45, -35],
          [-25, -58],
          [28, -55],
        ].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + 25);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.stroke();
        });
      }

      leaves.forEach((lf) => {
        if (progress > lf.delay) {
          const s = Math.min(1, (progress - lf.delay) * 5) * lf.size;
          drawMiniHeart(ctx, lf.x, lf.y, s, lf.color);
        }
      });

      if (progress < 1) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [phase, recipientStage]);

  // Room 1 Scratch-to-reveal canvas
  useEffect(() => {
    if (phase !== 'recipient' || recipientStage !== 'room1') return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    canvas.width = rect.width;
    canvas.height = rect.height;
    canvas.style.opacity = '1';
    canvas.style.transition = '';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#E6C27A');
    grad.addColorStop(0.5, '#D4AF37');
    grad.addColorStop(1, '#C59B27');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    for (let i = -canvas.height; i < canvas.width; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvas.height, canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#5D4037';
    ctx.font = 'bold 18px "Fraunces", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch to see it', canvas.width / 2, canvas.height / 2);
    ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DRAG YOUR FINGER ACROSS', canvas.width / 2, canvas.height / 2 + 22);

    let scratching = false;
    let cleared = false;

    const scratchAt = (clientX: number, clientY: number) => {
      if (cleared) return;
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 25, 0, Math.PI * 2);
      ctx.fill();
    };

    const checkClearPercent = () => {
      if (cleared) return;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      for (let i = 3; i < imgData.length; i += 32) {
        if (imgData[i] === 0) transparent++;
      }
      if (transparent / (imgData.length / 32) > 0.55) {
        cleared = true;
        canvas.style.transition = 'opacity 0.5s ease';
        canvas.style.opacity = '0';
        sfx.chime();
      }
    };

    const onDown = (e: PointerEvent) => {
      scratching = true;
      sfx.tap();
      scratchAt(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (!scratching) return;
      scratchAt(e.clientX, e.clientY);
    };
    const onUp = () => {
      if (scratching) {
        scratching = false;
        checkClearPercent();
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [phase, recipientStage, room1Index, sfx]);

  // Bow drag physics (window listeners cleaned up on unmount/stage change)
  useEffect(() => {
    if (phase !== 'recipient' || recipientStage !== 'bow' || bowPierced) return;

    let pulling = false;
    let startX = 0;
    let startY = 0;
    let pullY = 0;
    let pullX = 0;

    const onMove = (e: PointerEvent) => {
      if (!pulling) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const rawDist = Math.hypot(dx, dy);
      pullY = Math.max(0, Math.min(54, dy > -10 ? Math.max(dy, rawDist * 0.65) : rawDist * 0.65));
      pullX = Math.max(-24, Math.min(24, dx * 0.35));

      const midX = 90 + pullX;
      const midY = 75 + pullY * 1.15;
      if (bowStringRef.current) {
        bowStringRef.current.setAttribute('d', `M 28 75 Q ${midX} ${midY} 152 75`);
      }
      if (bowArrowGroupRef.current) {
        bowArrowGroupRef.current.style.transition = '';
        bowArrowGroupRef.current.setAttribute('transform', `translate(${pullX * 0.6}, ${pullY * 0.65})`);
      }
    };

    const onUp = () => {
      if (!pulling) return;
      pulling = false;
      if (bowAimLineRef.current) bowAimLineRef.current.setAttribute('opacity', '0');

      if (pullY >= 14) {
        if (bowStringRef.current) bowStringRef.current.setAttribute('d', 'M 28 75 Q 90 75 152 75');
        if (bowArrowGroupRef.current) {
          bowArrowGroupRef.current.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
          bowArrowGroupRef.current.setAttribute('transform', 'translate(0, -175)');
        }
        setBowArrowFlying(true);
        sfx.arrowHit();
        bowTimeoutRef.current = window.setTimeout(() => {
          setBowArrowFlying(false);
          setBowPierced(true);
        }, 230);
      } else {
        if (bowStringRef.current) bowStringRef.current.setAttribute('d', 'M 28 75 Q 90 75 152 75');
        if (bowArrowGroupRef.current) {
          bowArrowGroupRef.current.setAttribute('transform', 'translate(0, 0)');
        }
        if (bowInstructionRef.current) {
          bowInstructionRef.current.textContent = 'PULL & LET GO';
        }
      }
    };

    const startHandler = (e: CustomEvent<{ clientX: number; clientY: number }>) => {
      pulling = true;
      pullY = 0;
      pullX = 0;
      startX = e.detail.clientX;
      startY = e.detail.clientY;
      if (bowAimLineRef.current) bowAimLineRef.current.setAttribute('opacity', '0.55');
      if (bowInstructionRef.current) bowInstructionRef.current.textContent = 'RELEASE TO SHOOT 💘';
    };

    window.addEventListener('gf-bow-start', startHandler as EventListener);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      window.removeEventListener('gf-bow-start', startHandler as EventListener);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [phase, recipientStage, bowPierced, sfx]);

  const calculateDaysTogether = useCallback((): number => {
    if (startMonth === '' || startYear === '') return 1991;
    const start = new Date(Number(startYear), Number(startMonth), 1);
    const now = new Date();
    return Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }, [startMonth, startYear]);

  const buildShareableUrl = useCallback((): string => {
    const payload = {
      herName,
      yourName,
      firstThing,
      occasion,
      relationship,
      mood,
      startMonth,
      startYear,
      reasons,
      loveLetter,
      waxSeal,
      letterSticker,
      promises,
      pinLength,
      pinCode,
      pinHint,
    };
    const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
    const base = window.location.href.split('#')[0].split('?')[0];
    return `${base}?gf=${encoded}#girlfriend`;
  }, [
    herName,
    yourName,
    firstThing,
    occasion,
    relationship,
    mood,
    startMonth,
    startYear,
    reasons,
    loveLetter,
    waxSeal,
    letterSticker,
    promises,
    pinLength,
    pinCode,
    pinHint,
  ]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEnabledRef.current = next;
    if (next) {
      sfx.tap();
      showToast('🔊 Sound enabled');
    } else {
      showToast('🔇 Sound muted');
    }
  };

  // Wizard handlers
  const handlePrevWizardStep = () => {
    sfx.tap();
    if (wizardStep > 1) {
      setWizardStep((s) => s - 1);
    } else {
      onNavigate('projects');
    }
  };

  const handleNextWizardStep = () => {
    sfx.tap();
    if (wizardStep === 1) {
      if (!herName.trim()) setHerName('Nusrat');
      if (!yourName.trim()) setYourName('Rahul');
      if (!firstThing.trim()) setFirstThing(FIRST_THINGS_PRESETS[0]);
    }
    if (wizardStep === 3 && photos.length === 0) {
      setPhotos([{ id: 'sample_0', src: createSampleArtDataUrl(0), caption: 'Our Golden Sunset ✨', isPuzzle: true }]);
    }
    if (wizardStep === 4 && reasons.length === 0) {
      setReasons(REASONS_PRESETS.slice(0, 5));
    }
    if (wizardStep === 6 && promises.length === 0) {
      setPromises(PROMISES_PRESETS.slice(0, 5));
    }
    if (wizardStep < 7) {
      setWizardStep((s) => s + 1);
    }
  };

  const finishWizardToSummary = () => {
    if (pinCode.length < pinLength) {
      setPinCode(pinLength === 4 ? '1234' : '123456');
    }
    sfx.chime();
    setPhase('summary');
  };

  const fillQuickDemo = () => {
    sfx.chime();
    setHerName('Nusrat');
    setYourName('Rahul');
    setFirstThing('You are my favourite person.');
    setOccasion('love_you');
    setRelationship('love_of_life');
    setMood('soft');
    setStartMonth('6');
    setStartYear('2021');
    setPinLength(4);
    setPinCode('1234');
    setPinHint("It's easy");
    setPhase('summary');
    showToast('✨ Demo gift ready to preview!');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = typeof ev.target?.result === 'string' ? ev.target.result : '';
        if (!result) return;
        setPhotos((prev) => {
          if (prev.length >= 8) return prev;
          return [
            ...prev,
            {
              id: 'up_' + Date.now() + Math.random().toString(36).slice(2, 6),
              src: result,
              caption: 'Our favourite moment ❤️',
              isPuzzle: prev.length === 0,
            },
          ];
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const addSamplePhoto = () => {
    if (photos.length >= 8) {
      showToast('Maximum 8 photos allowed');
      return;
    }
    sfx.tap();
    const idx = photos.length % 3;
    const captions = ['Our Golden Sunset ✨', 'Late Night Talks 🌙', 'Coffee & You ☕'];
    setPhotos((prev) => [
      ...prev,
      {
        id: 'sample_' + Date.now(),
        src: createSampleArtDataUrl(idx),
        caption: captions[idx],
        isPuzzle: prev.length === 0,
      },
    ]);
  };

  const removePhoto = (idx: number) => {
    sfx.tap();
    setPhotos((prev) => {
      const wasPuzzle = prev[idx]?.isPuzzle;
      const next = prev.filter((_, i) => i !== idx);
      if (wasPuzzle && next.length > 0) {
        next[0] = { ...next[0], isPuzzle: true };
      }
      return next;
    });
  };

  const setPuzzlePhoto = (idx: number) => {
    sfx.tap();
    setPhotos((prev) => prev.map((p, i) => ({ ...p, isPuzzle: i === idx })));
  };

  const toggleReasonPreset = (txt: string) => {
    sfx.tap();
    setReasons((prev) => {
      if (prev.includes(txt)) {
        setReasonWarning(false);
        return prev.filter((r) => r !== txt);
      }
      if (prev.length >= 5) {
        setReasonWarning(true);
        return prev;
      }
      setReasonWarning(false);
      return [...prev, txt];
    });
  };

  const removeReason = (idx: number) => {
    sfx.tap();
    setReasons((prev) => prev.filter((_, i) => i !== idx));
    setReasonWarning(false);
  };

  const addCustomReason = () => {
    const val = customReasonInput.trim();
    if (!val) return;
    if (reasons.length >= 5) {
      setReasonWarning(true);
      return;
    }
    sfx.tap();
    setReasons((prev) => [...prev, val]);
    setCustomReasonInput('');
    setReasonWarning(false);
  };

  // Voice Recording
  const stopVoiceRecording = useCallback(() => {
    setIsRecordingVoice(false);
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setVoiceRecorded(true);
    setVoiceDuration((d) => (d < 2 ? 5 : d));
    sfx.chime();
  }, [sfx]);

  const toggleVoiceRecording = async () => {
    if (isRecordingVoice) {
      stopVoiceRecording();
      return;
    }

    setIsRecordingVoice(true);
    setVoiceDuration(0);
    if (voiceAudioUrlRef.current) {
      URL.revokeObjectURL(voiceAudioUrlRef.current);
      setVoiceAudioUrl(null);
    }

    recTimerRef.current = window.setInterval(() => {
      setVoiceDuration((prev) => {
        const next = prev + 1;
        if (next >= 45) {
          stopVoiceRecording();
        }
        return next;
      });
    }, 1000);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        audioChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setVoiceAudioUrl(url);
          stream.getTracks().forEach((t) => t.stop());
          audioStreamRef.current = null;
        };
        recorder.start();
      }
    } catch {
      showToast('🎙️ Simulated voice note ready');
    }
  };

  const playRecordedVoice = () => {
    if (voiceAudioUrl) {
      const audio = new Audio(voiceAudioUrl);
      audio.play().catch(() => sfx.voiceMelody());
    } else {
      sfx.voiceMelody();
    }
    showToast('🎵 Playing voice note...');
  };

  // Promises handlers
  const togglePromisePreset = (txt: string) => {
    sfx.tap();
    setPromises((prev) => {
      if (prev.includes(txt)) {
        setPromiseWarning(false);
        return prev.filter((p) => p !== txt);
      }
      if (prev.length >= 5) {
        setPromiseWarning(true);
        return prev;
      }
      setPromiseWarning(false);
      return [...prev, txt];
    });
  };

  const removePromise = (idx: number) => {
    sfx.tap();
    setPromises((prev) => prev.filter((_, i) => i !== idx));
    setPromiseWarning(false);
  };

  const addCustomPromise = () => {
    const val = customPromiseInput.trim();
    if (!val) return;
    if (promises.length >= 5) {
      setPromiseWarning(true);
      return;
    }
    sfx.tap();
    setPromises((prev) => [...prev, val]);
    setCustomPromiseInput('');
    setPromiseWarning(false);
  };

  // PIN Setup handlers
  const handleChangePinLength = (len: 4 | 6) => {
    sfx.tap();
    setPinLength(len);
    setPinCode((prev) => (len === 4 ? prev.slice(0, 4).padEnd(4, '1') : prev.padEnd(6, '5')));
  };

  const handleSetupPinInput = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const arr = pinCode.padEnd(pinLength, '0').split('');
    arr[idx] = clean || '0';
    setPinCode(arr.join('').slice(0, pinLength));
    if (clean && idx < pinLength - 1) {
      setupPinRefs.current[idx + 1]?.focus();
    }
  };

  const handleSetupPinKey = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !e.currentTarget.value && idx > 0) {
      setupPinRefs.current[idx - 1]?.focus();
    }
  };

  // Start Recipient Experience
  const startRecipientExperience = () => {
    unlockOccasionAudio();
    sfx.chime();
    setPhase('recipient');
    setRecipientStage('pin');
    setEnteredPin('');
    setPinError(false);
    setPadlockUnlocked(false);
    setBowPierced(false);
    setBowArrowFlying(false);
    setDoorKnocks(0);
    setDoorOpened(false);
    setRoom1Index(0);
    setOpenedNotes([]);
    setLetterOpened(false);
    setCheckedPromises([]);
    setPromisesSealed(false);
    setPuzzleTiles(generateShuffledPuzzle());
    setPuzzleSelectedIdx(null);
    setPuzzleMoves(0);
    setPuzzleSeconds(0);
    setPuzzleSolved(false);
    setPuzzlePeeking(false);
  };

  // Recipient PIN handlers
  const verifyRecipientPin = (candidate?: string) => {
    const code = candidate ?? enteredPin;
    if (code === pinCode) {
      sfx.chime();
      setPinError(false);
      setRecipientStage('giftbox');
    } else {
      setPinError(true);
      sfx.knock();
    }
  };

  const handleRecPinInput = (idx: number, val: string) => {
    const d = val.replace(/\D/g, '').slice(-1);
    const arr = enteredPin.padEnd(pinLength, ' ').split('');
    arr[idx] = d || ' ';
    const joined = arr.join('').slice(0, pinLength).replace(/\s+$/g, '');
    setEnteredPin(joined);
    setPinError(false);
    if (d && idx < pinLength - 1) {
      recPinRefs.current[idx + 1]?.focus();
    }
    if (joined.replace(/\s/g, '').length === pinLength) {
      verifyRecipientPin(joined);
    }
  };

  const handleRecPinKey = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !e.currentTarget.value && idx > 0) {
      recPinRefs.current[idx - 1]?.focus();
    }
  };

  // Door knock
  const knockMuseumDoor = () => {
    if (doorOpened) return;
    sfx.knock();
    setDoorShaking(false);
    window.requestAnimationFrame(() => setDoorShaking(true));

    const next = doorKnocks + 1;
    setDoorKnocks(next);
    if (next >= 3) {
      setDoorOpened(true);
      sfx.chime();
      doorAdvanceTimerRef.current = window.setTimeout(() => {
        setRecipientStage('room1');
      }, 1450);
    }
  };

  // Puzzle handlers
  const tapPuzzleTile = (posIdx: number) => {
    if (puzzleSolved) return;
    sfx.tap();
    if (puzzleSelectedIdx === null) {
      setPuzzleSelectedIdx(posIdx);
      return;
    }
    if (puzzleSelectedIdx === posIdx) {
      setPuzzleSelectedIdx(null);
      return;
    }
    const a = puzzleSelectedIdx;
    const b = posIdx;
    setPuzzleTiles((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      if (next.every((v, i) => v === i)) {
        setPuzzleSolved(true);
        sfx.chime();
      }
      return next;
    });
    setPuzzleSelectedIdx(null);
    setPuzzleMoves((m) => m + 1);
  };

  const solvePuzzleInstantly = () => {
    setPuzzleTiles([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    setPuzzleSolved(true);
    sfx.chime();
  };

  // Room 3 note wall
  const openWallNote = (idx: number) => {
    if (!openedNotes.includes(idx)) {
      sfx.tap();
      const next = [...openedNotes, idx];
      setOpenedNotes(next);
      if (next.length === reasons.length) {
        sfx.chime();
      }
    }
  };

  // Room 4 voice note playback
  const toggleLetterVoicePlay = () => {
    const next = !isPlayingLetterVoice;
    setIsPlayingLetterVoice(next);
    if (letterVoiceTimerRef.current) {
      window.clearTimeout(letterVoiceTimerRef.current);
      letterVoiceTimerRef.current = null;
    }
    if (next) {
      playRecordedVoice();
      letterVoiceTimerRef.current = window.setTimeout(() => {
        setIsPlayingLetterVoice(false);
      }, (voiceDuration || 5) * 1000);
    }
  };

  // Room 5 promises seal
  const togglePromiseCheck = (idx: number) => {
    if (promisesSealed) return;
    sfx.tap();
    setCheckedPromises((prev) => (prev.includes(idx) ? prev.filter((p) => p !== idx) : [...prev, idx]));
  };

  const sealPromisesWithLove = () => {
    sfx.stamp();
    setPromisesSealed(true);
    sealAdvanceTimerRef.current = window.setTimeout(() => {
      setRecipientStage('certificate');
    }, 1500);
  };

  // Checkout handlers
  const copyTextSafely = async (text: string, toastMessage: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Fallback ignored
    }
    sfx.tap();
    showToast(toastMessage);
  };

  const submitBkashCheckout = () => {
    const wa = checkoutWhatsapp.trim();
    const em = checkoutEmail.trim();
    const trx = checkoutTrxId.trim().toUpperCase();

    if (wa.length < 10) {
      sfx.knock();
      showToast('⚠️ Please enter a valid WhatsApp number');
      return;
    }
    if (!em || !em.includes('@')) {
      sfx.knock();
      showToast('⚠️ Please enter a valid Email address');
      return;
    }
    if (trx.length < 5) {
      sfx.knock();
      showToast('⚠️ Please enter your bKash Transaction ID');
      return;
    }

    sfx.chime();
    const generatedCode = `OM-${pinCode}-${Math.floor(100 + Math.random() * 900)}`;
    setGiftCode(generatedCode);

    const reasonsList = reasons.map((r, i) => `  ${i + 1}. ${r}`).join('\n');
    const promisesList = promises.map((p, i) => `  ${i + 1}. ${p}`).join('\n');
    const photoList = photos
      .map((p, i) => `  ${i + 1}. ${p.caption}${p.isPuzzle ? ' (Puzzle Photo)' : ''}`)
      .join('\n');

    const fullMsg =
      `🎀 *NEW GIRLFRIEND MUSEUM ORDER*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💕 *For:* ${her}\n` +
      `💝 *From:* ${you}\n` +
      `🏷️ *Relationship:* ${relObj.label}\n` +
      `🎉 *Occasion:* ${occObj.label}\n` +
      `🎨 *Theme/Mood:* ${moodObj.title}\n` +
      `📅 *Together Since:* ${startMonth}/${startYear} (${daysTogether} days)\n` +
      `✨ *First Thing Noticed:* ${firstThing}\n\n` +
      `💌 *Love Reasons (${reasons.length}):*\n${reasonsList}\n\n` +
      `📜 *Love Letter (${waxSeal} ${letterSticker}):*\n${loveLetter}\n` +
      `🎙️ *Voice Note Included:* ${voiceRecorded ? `Yes (~${voiceDuration}s)` : 'No'}\n\n` +
      `🤝 *Promises (${promises.length}):*\n${promisesList}\n\n` +
      `📸 *Photos Selected (${photos.length}):*\n${photoList}\n_(Please send your chosen photos right here in WhatsApp too!)_\n\n` +
      `🔐 *Unlock PIN:* ${pinCode}\n` +
      `💡 *PIN Hint:* ${pinHint || 'None'}\n` +
      `🎟️ *Ref Code:* ${generatedCode}\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💰 *Amount:* ৳99 (bKash)\n` +
      `🧾 *bKash TrxID:* ${trx}\n` +
      `📱 *Customer WhatsApp:* +880 ${wa.replace(/^0+/, '')}\n` +
      `📧 *Email:* ${em}`;

    const waUrl = triggerWhatsAppSend(fullMsg);
    setConfirmedOrderText(fullMsg);
    setConfirmedWaUrl(waUrl);
    setPhase('confirmed');
  };

  // Derived labels
  const her = herName.trim() || 'Nusrat';
  const you = yourName.trim() || 'Rahul';
  const daysTogether = calculateDaysTogether();
  const relObj = RELATIONSHIPS.find((r) => r.id === relationship) || RELATIONSHIPS[1];
  const occObj = OCCASIONS.find((o) => o.id === occasion) || OCCASIONS[1];
  const moodObj = MOODS.find((m) => m.id === mood) || MOODS[0];

  const primaryBtnStyle: React.CSSProperties = {
    background: `linear-gradient(135deg, ${theme.accent} 0%, ${theme.accentDark} 100%)`,
    boxShadow: '0 8px 20px rgba(216, 27, 96, 0.28)',
  };

  const dashedBoxStyle: React.CSSProperties = {
    border: `1.8px dashed ${theme.borderDashed}`,
    background: 'rgba(255, 255, 255, 0.88)',
  };

  const getDashedChipStyle = (selected: boolean): React.CSSProperties =>
    selected
      ? {
          border: `2px solid ${theme.accent}`,
          background: theme.bgSoft,
          boxShadow: '0 4px 12px rgba(216, 27, 96, 0.12)',
        }
      : {
          border: `1.5px dashed ${theme.borderDashed}`,
          background: '#FFFFFF',
        };

  const getOptionCardStyle = (selected: boolean): React.CSSProperties =>
    selected
      ? {
          border: `2px solid ${theme.accent}`,
          background: '#FFF0F5',
          boxShadow: '0 6px 16px rgba(216, 27, 96, 0.14)',
        }
      : {
          border: '1.5px solid #F3DCE3',
          background: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(45, 22, 34, 0.03)',
        };

  const renderMuseumBottomDock = (activeIdx: number) => (
    <div className="mt-4 flex justify-center">
      <div className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-full border border-pink-100 shadow-sm">
        {DOCK_STEPS.map((s, idx) => (
          <button
            key={s.stage}
            type="button"
            onClick={() => {
              setRecipientStage(s.stage);
              sfx.tap();
            }}
            className={`w-6 h-6 rounded-full text-xs flex items-center justify-center transition ${
              idx === activeIdx
                ? 'text-white scale-110 shadow-xs'
                : idx < activeIdx
                  ? 'bg-pink-100'
                  : 'text-gray-400'
            }`}
            style={
              idx === activeIdx
                ? { backgroundColor: theme.accent }
                : idx < activeIdx
                  ? { color: theme.accent }
                  : undefined
            }
          >
            {s.icon}
          </button>
        ))}
      </div>
    </div>
  );

  const renderWizardHeader = () => {
    const isLockStep = wizardStep === 7;
    const currentNum = isLockStep ? '01' : String(wizardStep).padStart(2, '0');
    const totalNum = isLockStep ? '07' : '06';

    return (
      <>
        <header className="px-5 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrevWizardStep}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-white border border-pink-100 shadow-xs flex items-center justify-center text-[#2D1622] active:scale-95"
            >
              ‹
            </button>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-pink-100 shadow-xs text-xs font-bold text-[#2D1622]">
              <span style={{ color: theme.accent }}>♡</span>
              <span>Girlfriend</span>
            </div>
          </div>

          <button
            type="button"
            onClick={fillQuickDemo}
            className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-pink-100/80 hover:bg-pink-100"
            style={{ color: theme.accent }}
          >
            ✨ Quick Demo
          </button>
        </header>

        <div className="px-5 pt-2 pb-3 flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold font-['Fraunces',Georgia,serif]" style={{ color: theme.accent }}>
              {currentNum}
            </span>
            <span className="text-sm font-semibold text-[#7B5868]">/ {totalNum}</span>
          </div>

          <svg width="64" height="44" viewBox="0 0 80 54" className="gf-float">
            <circle cx="14" cy="18" r="4" fill="#F8BBD0" />
            <circle cx="68" cy="12" r="3" fill="#F48FB1" />
            <rect x="20" y="14" width="44" height="30" rx="6" fill="#FFFFFF" stroke="#F48FB1" strokeWidth="2" />
            <path d="M21 16 L42 31 L63 16" fill="none" stroke="#F48FB1" strokeWidth="2" strokeLinecap="round" />
            <path
              d="M42 25 C40 22, 35 23, 35 27 C35 31, 42 35, 42 35 C42 35, 49 31, 49 27 C49 23, 44 22, 42 25 Z"
              fill={theme.accent}
            />
          </svg>
        </div>
      </>
    );
  };

  const renderWizardBody = () => {
    if (wizardStep === 1) {
      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] leading-snug font-bold text-[#2D1622] mb-5">
            Make The Best GIFT She Will Remember Forever
          </h1>

          <div className="space-y-4 flex-1">
            <div>
              <label
                className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md bg-pink-100/80 mb-1.5"
                style={{ color: theme.accent }}
              >
                Her name
              </label>
              <input
                type="text"
                value={herName}
                onChange={(e) => setHerName(e.target.value)}
                placeholder="e.g. Nusrat"
                className="w-full bg-white border-2 border-pink-200 focus:border-[#D81B60] rounded-2xl px-4 py-3 text-base font-medium outline-none transition"
              />
            </div>

            <div>
              <label
                className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md bg-pink-100/80 mb-1.5"
                style={{ color: theme.accent }}
              >
                Your name
              </label>
              <input
                type="text"
                value={yourName}
                onChange={(e) => setYourName(e.target.value)}
                placeholder="e.g. Rahul"
                className="w-full bg-white border-2 border-pink-200 focus:border-[#D81B60] rounded-2xl px-4 py-3 text-base font-medium outline-none transition"
              />
            </div>

            <div>
              <label
                className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md bg-pink-100/80 mb-1.5"
                style={{ color: theme.accent }}
              >
                The first thing she reads
              </label>
              <input
                type="text"
                value={firstThing}
                onChange={(e) => setFirstThing(e.target.value)}
                placeholder="I was thinking about you."
                className="w-full bg-white border border-pink-200 focus:border-[#D81B60] rounded-2xl px-4 py-3 text-sm font-medium outline-none mb-2.5"
              />

              <div className="grid grid-cols-2 gap-2">
                {FIRST_THINGS_PRESETS.map((txt) => {
                  const active = firstThing === txt;
                  return (
                    <button
                      key={txt}
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setFirstThing(txt);
                      }}
                      style={getDashedChipStyle(active)}
                      className="rounded-[14px] p-2.5 text-left text-xs font-medium text-[#2D1622] flex items-start gap-1.5 transition-all active:scale-[0.97]"
                    >
                      <span className="font-bold" style={{ color: theme.accent }}>
                        +
                      </span>
                      <span>{txt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-6 active:scale-[0.98] transition"
          >
            Start building →
          </button>
        </>
      );
    }

    if (wizardStep === 2) {
      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">
            What is this for?
          </h1>
          <p className="text-xs text-[#7B5868] mb-4">Any day works. This just sets the words she opens it with.</p>

          <div className="space-y-5 flex-1">
            <div className="grid grid-cols-3 gap-2">
              {OCCASIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setOccasion(o.id);
                    sfx.tap();
                  }}
                  style={getOptionCardStyle(occasion === o.id)}
                  className="rounded-[18px] py-3 px-2 flex flex-col items-center text-center gap-1 transition-all"
                >
                  <span className="text-xl">{o.icon}</span>
                  <span className="text-xs font-semibold leading-tight">{o.label}</span>
                </button>
              ))}
            </div>

            <div>
              <p className="text-xs font-bold text-[#2D1622] mb-2">
                And what is <span style={{ color: theme.accent }}>{her}</span> to you?
              </p>
              <div className="grid grid-cols-3 gap-2">
                {RELATIONSHIPS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRelationship(r.id);
                      sfx.tap();
                    }}
                    style={getOptionCardStyle(relationship === r.id)}
                    className="rounded-[18px] py-3 px-2 flex flex-col items-center text-center gap-1 transition-all"
                  >
                    <span className="text-xl">{r.icon}</span>
                    <span className="text-xs font-semibold leading-tight">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[#2D1622] mb-2">
                And how are you two together? <span className="font-normal text-[#7B5868]">— this sets the colours.</span>
              </p>
              <div className="space-y-2">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMood(m.id);
                      sfx.tap();
                    }}
                    style={getOptionCardStyle(mood === m.id)}
                    className="rounded-[18px] w-full p-3 flex items-center gap-3 text-left transition-all"
                  >
                    <span className="text-xl w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center shrink-0">
                      {m.icon}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#2D1622]">{m.title}</div>
                      <div className="text-xs text-[#7B5868]">{m.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white/85 rounded-2xl p-3.5 border border-pink-100">
              <p className="text-xs font-bold text-[#2D1622]">
                When did you two get together? <span className="font-normal text-[#7B5868]">— optional.</span>
              </p>
              <p className="text-[11px] text-[#7B5868] mb-2.5">We&apos;ll count every day for her.</p>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={startMonth}
                  onChange={(e) => {
                    setStartMonth(e.target.value);
                    sfx.tap();
                  }}
                  className="bg-white border border-pink-200 rounded-xl px-3 py-2.5 text-sm font-medium outline-none"
                >
                  <option value="">Month</option>
                  {MONTHS_EN.map((m, idx) => (
                    <option key={m} value={String(idx)}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={startYear}
                  onChange={(e) => {
                    setStartYear(e.target.value);
                    sfx.tap();
                  }}
                  className="bg-white border border-pink-200 rounded-xl px-3 py-2.5 text-sm font-medium outline-none"
                >
                  <option value="">Year</option>
                  {Array.from({ length: 12 }, (_, i) => 2026 - i).map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-center text-xs font-semibold mt-2.5" style={{ color: theme.accent }}>
                That&apos;s {daysTogether.toLocaleString()} days of us 💕
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-5 active:scale-[0.98] transition"
          >
            Next →
          </button>
        </>
      );
    }

    if (wizardStep === 3) {
      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">
            Add your favourite photos.
          </h1>
          <p className="text-xs text-[#7B5868] mb-4">
            Up to 8 of you two. Each one gets a caption — and one of them turns into a puzzle she has to put back
            together.
          </p>

          <div className="space-y-4 flex-1">
            <label
              style={dashedBoxStyle}
              className="rounded-[18px] p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white transition"
            >
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
              <span className="text-3xl mb-1.5">📸</span>
              <span className="text-sm font-bold text-[#2D1622]">Tap to add photos — or drop them here</span>
              <span className="text-[11px] text-[#7B5868] mt-0.5">JPG or PNG · up to 8 · we shrink them for you</span>
            </label>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#7B5868]">Added photos ({photos.length}/8)</span>
              <button
                type="button"
                onClick={addSamplePhoto}
                className="text-xs font-bold underline"
                style={{ color: theme.accent }}
              >
                + Add sample memory
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {photos.map((p, idx) => (
                <div key={p.id} className="bg-white rounded-2xl p-2 border border-pink-100 shadow-xs flex flex-col">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-pink-50 mb-2">
                    <img src={p.src} alt="Memory" className="w-full h-full object-cover" />
                    <span className="absolute top-1.5 left-1.5 bg-white/90 text-[#2D1622] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ Added
                    </span>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white text-xs flex items-center justify-center"
                      >
                        ✕
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPuzzlePhoto(idx)}
                      style={p.isPuzzle ? { backgroundColor: theme.accent, color: '#FFFFFF' } : undefined}
                      className={`absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                        p.isPuzzle ? 'shadow-sm' : 'bg-white/90 text-[#2D1622]'
                      }`}
                    >
                      <span>🧩</span>
                      <span>Puzzle</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={p.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhotos((prev) => prev.map((item, i) => (i === idx ? { ...item, caption: val } : item)));
                    }}
                    placeholder="Add a caption..."
                    className="w-full text-xs bg-[#FFF9FA] border border-pink-100 rounded-lg px-2 py-1.5 outline-none"
                  />
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#7B5868] text-center">
              Tap{' '}
              <span className="font-bold" style={{ color: theme.accent }}>
                🧩 Puzzle
              </span>{' '}
              on a photo above to choose which one she puts back together. It is a gentle 9-piece one — and she can
              always skip it.
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-5 active:scale-[0.98] transition"
          >
            Next →
          </button>
        </>
      );
    }

    if (wizardStep === 4) {
      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">
            Now the part only you can write.
          </h1>
          <p className="text-xs text-[#7B5868] mb-4">Two things: a few reasons, and the letter.</p>

          <div className="space-y-5 flex-1">
            <div>
              <p className="text-xs font-bold mb-2" style={{ color: theme.accent }}>
                1 · What you love about her{' '}
                <span className="font-normal text-[#7B5868]">— tap up to 5. She opens each note one by one.</span>
              </p>

              <div className="space-y-1.5 mb-2.5">
                {reasons.map((r, i) => (
                  <div
                    key={`${r}-${i}`}
                    className="bg-white border-2 border-[#D81B60]/40 rounded-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#2D1622]"
                  >
                    <span className="truncate">{r}</span>
                    <button
                      type="button"
                      onClick={() => removeReason(i)}
                      className="w-5 h-5 rounded-full bg-pink-100 shrink-0 flex items-center justify-center font-bold"
                      style={{ color: theme.accent }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 mb-2.5">
                {REASONS_PRESETS.map((r) => {
                  const chosen = reasons.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => toggleReasonPreset(r)}
                      style={getDashedChipStyle(chosen)}
                      className={`rounded-[14px] p-2.5 text-left text-[11px] leading-snug font-medium flex items-start gap-1.5 transition-all active:scale-[0.97] ${
                        chosen ? 'opacity-45' : ''
                      }`}
                    >
                      <span className="font-bold" style={{ color: theme.accent }}>
                        +
                      </span>
                      <span>{r}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customReasonInput}
                  onChange={(e) => setCustomReasonInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomReason();
                    }
                  }}
                  placeholder="Write your own..."
                  className="flex-1 bg-white border border-pink-200 rounded-xl px-3 py-2.5 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomReason}
                  style={primaryBtnStyle}
                  className="text-white rounded-2xl font-bold px-4 py-2.5 text-xs shrink-0"
                >
                  Add
                </button>
              </div>
              {reasonWarning && (
                <p className="text-xs font-semibold mt-1.5" style={{ color: theme.accent }}>
                  That is five already — remove one first.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-bold mb-1.5" style={{ color: theme.accent }}>
                2 · Your love letter{' '}
                <span className="font-normal text-[#7B5868]">
                  — it arrives sealed, so she has to break the wax to read it.
                </span>
              </p>
              <div className="bg-white border-2 border-pink-200 rounded-2xl p-3">
                <textarea
                  rows={4}
                  maxLength={500}
                  value={loveLetter}
                  onChange={(e) => setLoveLetter(e.target.value)}
                  placeholder="Write your heart out here..."
                  className="w-full text-sm leading-relaxed outline-none resize-none bg-transparent"
                />
                <div className="text-right text-[11px] text-[#7B5868]">{loveLetter.length} / 500</div>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7B5868] mb-2">
                THE WAX SEAL SHE BREAKS
              </p>
              <div className="grid grid-cols-5 gap-2">
                {WAX_SEALS.map((seal) => (
                  <button
                    key={seal}
                    type="button"
                    onClick={() => {
                      setWaxSeal(seal);
                      sfx.tap();
                    }}
                    style={getOptionCardStyle(waxSeal === seal)}
                    className="rounded-[18px] py-2.5 text-xl flex items-center justify-center transition-all"
                  >
                    {seal}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7B5868] mb-2">
                A STICKER FOR THE LETTER
              </p>
              <div className="grid grid-cols-5 gap-2">
                {LETTER_STICKERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setLetterSticker(st);
                      sfx.tap();
                    }}
                    style={getOptionCardStyle(letterSticker === st)}
                    className="rounded-[18px] py-2.5 text-xl flex items-center justify-center transition-all"
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-5 active:scale-[0.98] transition"
          >
            Next →
          </button>
        </>
      );
    }

    if (wizardStep === 5) {
      const mins = Math.floor(voiceDuration / 60);
      const secs = voiceDuration % 60;
      const timerStr = `${mins}:${String(secs).padStart(2, '0')}`;

      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">
            Say it out loud.
          </h1>
          <p className="text-xs text-[#7B5868] mb-5">
            Optional — but it is the one thing a typed letter can never do. She hears it inside the envelope, right
            under your letter.
          </p>

          <div className="flex-1 flex flex-col justify-center">
            <div className="bg-white rounded-3xl p-5 border border-pink-100 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  style={isRecordingVoice ? undefined : { backgroundColor: theme.accent }}
                  className={`px-5 py-2.5 rounded-full font-bold text-sm text-white flex items-center gap-2 transition ${
                    isRecordingVoice ? 'bg-red-600 animate-pulse' : ''
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white" />
                  <span>{isRecordingVoice ? 'Stop' : voiceRecorded ? 'Re-record' : 'Record'}</span>
                </button>

                <div className={`flex items-center gap-1 h-7 ${isRecordingVoice ? 'gf-eq-playing' : ''}`}>
                  {Array.from({ length: 10 }, (_, idx) => (
                    <div key={idx} className="gf-eq-bar" style={{ backgroundColor: theme.accent }} />
                  ))}
                </div>

                <span className="text-xs font-bold text-[#7B5868]">
                  {isRecordingVoice || voiceRecorded ? timerStr : 'up to 45s'}
                </span>
              </div>

              {voiceRecorded && !isRecordingVoice && (
                <div className="mt-4 pt-3 border-t border-pink-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={playRecordedVoice}
                    className="text-xs font-bold flex items-center gap-1.5"
                    style={{ color: theme.accent }}
                  >
                    <span>▶️ Play voice note ({timerStr})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceAudioUrl) URL.revokeObjectURL(voiceAudioUrl);
                      setVoiceRecorded(false);
                      setVoiceAudioUrl(null);
                      setVoiceDuration(0);
                    }}
                    className="text-xs text-gray-400 hover:text-red-500"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>

            <p className="text-center text-xs text-[#7B5868] mt-4">
              {isRecordingVoice
                ? 'Recording... tap Stop when you are done.'
                : 'Nothing is recorded until you tap Record, and you can delete it any time.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-6 active:scale-[0.98] transition"
          >
            Next →
          </button>
        </>
      );
    }

    if (wizardStep === 6) {
      return (
        <>
          <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">
            The things you&apos;ll keep doing.
          </h1>
          <p className="text-xs text-[#7B5868] mb-4">She ticks each one near the end of the walk, then it seals.</p>

          <div className="space-y-4 flex-1">
            <p className="text-xs font-bold" style={{ color: theme.accent }}>
              Your promises <span className="font-normal text-[#7B5868]">— pick up to 5, or write your own.</span>
            </p>

            <div className="space-y-1.5">
              {promises.map((p, idx) => (
                <div
                  key={`${p}-${idx}`}
                  className="bg-white border-2 border-[#D81B60]/40 rounded-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold"
                >
                  <span className="truncate">{p}</span>
                  <button
                    type="button"
                    onClick={() => removePromise(idx)}
                    className="w-5 h-5 rounded-full bg-pink-100 shrink-0 flex items-center justify-center font-bold"
                    style={{ color: theme.accent }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PROMISES_PRESETS.map((pr) => {
                const chosen = promises.includes(pr);
                return (
                  <button
                    key={pr}
                    type="button"
                    onClick={() => togglePromisePreset(pr)}
                    style={getDashedChipStyle(chosen)}
                    className={`rounded-[14px] p-2.5 text-left text-[11px] leading-snug font-medium flex items-start gap-1.5 transition-all active:scale-[0.97] ${
                      chosen ? 'opacity-45' : ''
                    }`}
                  >
                    <span className="font-bold" style={{ color: theme.accent }}>
                      +
                    </span>
                    <span>{pr}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customPromiseInput}
                onChange={(e) => setCustomPromiseInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomPromise();
                  }
                }}
                placeholder="Write your own promise..."
                className="flex-1 bg-white border border-pink-200 rounded-xl px-3 py-2.5 text-xs outline-none"
              />
              <button
                type="button"
                onClick={addCustomPromise}
                style={primaryBtnStyle}
                className="text-white rounded-2xl font-bold px-4 py-2.5 text-xs shrink-0"
              >
                Add
              </button>
            </div>
            {promiseWarning && (
              <p className="text-xs font-semibold" style={{ color: theme.accent }}>
                That is five already — remove one first.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleNextWizardStep}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-5 active:scale-[0.98] transition"
          >
            See how it looks →
          </button>
        </>
      );
    }

    // Step 7: Lock your gift
    const digits = pinCode.padEnd(pinLength, '').slice(0, pinLength).split('');

    return (
      <>
        <h1 className="font-['Fraunces',Georgia,serif] text-[24px] font-bold text-[#2D1622] mb-1">Lock your gift</h1>
        <p className="text-xs text-[#7B5868] mb-4">
          Only <span className="font-bold text-[#2D1622]">{her}</span> can open it, with this PIN.
        </p>

        <div className="space-y-4 flex-1">
          <div>
            <span
              className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md bg-pink-100/80 mb-2"
              style={{ color: theme.accent }}
            >
              Gift PIN
            </span>
            <div className="bg-white rounded-3xl p-4 border border-pink-100 shadow-xs">
              <div className="inline-flex bg-pink-50 p-1 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => handleChangePinLength(4)}
                  style={pinLength === 4 ? { backgroundColor: theme.accent, color: '#FFFFFF' } : undefined}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    pinLength === 4 ? '' : 'text-[#7B5868]'
                  }`}
                >
                  4 digits
                </button>
                <button
                  type="button"
                  onClick={() => handleChangePinLength(6)}
                  style={pinLength === 6 ? { backgroundColor: theme.accent, color: '#FFFFFF' } : undefined}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    pinLength === 6 ? '' : 'text-[#7B5868]'
                  }`}
                >
                  6 digits
                </button>
              </div>

              <div className={`grid ${pinLength === 4 ? 'grid-cols-4' : 'grid-cols-6'} gap-2.5 mb-3`}>
                {Array.from({ length: pinLength }, (_, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      setupPinRefs.current[i] = el;
                    }}
                    type={showPinWizard ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={1}
                    value={digits[i] || ''}
                    onChange={(e) => handleSetupPinInput(i, e.target.value)}
                    onKeyDown={(e) => handleSetupPinKey(i, e)}
                    style={digits[i] ? { borderColor: theme.accent } : undefined}
                    className={`aspect-square w-full text-center text-xl font-bold rounded-2xl border-2 outline-none ${
                      digits[i] ? 'bg-pink-50/40' : 'border-pink-200 bg-white'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowPinWizard((s) => !s)}
                  className="px-3 py-1 rounded-full border border-pink-200 text-xs font-semibold text-[#2D1622]"
                >
                  {showPinWizard ? '🙈 Hide' : '👁️ Show'}
                </button>
                <span className="text-xs text-[#7B5868]">
                  {pinLength === 4 ? 'Easy to remember. Want more security? Pick 6.' : 'Harder to guess.'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label
              className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md bg-pink-100/80 mb-1.5"
              style={{ color: theme.accent }}
            >
              Hint for {her} <span className="font-normal text-[#7B5868]">optional</span>
            </label>
            <input
              type="text"
              value={pinHint}
              onChange={(e) => setPinHint(e.target.value)}
              placeholder="e.g. the day we first met"
              className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm outline-none"
            />
          </div>

          <div className="bg-white/85 border border-pink-100 rounded-2xl p-3.5 text-xs text-[#7B5868] flex items-center gap-2.5">
            <span className="text-base">🔒</span>
            <span>{her} will type this PIN to open the gift. You will see it again with your link.</span>
          </div>
        </div>

        <button
          type="button"
          onClick={finishWizardToSummary}
          style={primaryBtnStyle}
          className="text-white rounded-2xl font-bold w-full py-3.5 text-base mt-6 active:scale-[0.98] transition"
        >
          See the preview →
        </button>
      </>
    );
  };

  const renderRecipientContent = () => {
    if (recipientStage === 'pin') {
      const chars = enteredPin.split('');
      return (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gf-screen-enter">
          <div className="w-16 h-16 rounded-2xl bg-white border border-pink-100 shadow-sm flex items-center justify-center mb-4 relative">
            <span className="text-3xl">✉️</span>
            <span
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full text-white text-xs flex items-center justify-center"
              style={{ backgroundColor: theme.accent }}
            >
              🔒
            </span>
          </div>

          <p className="text-[11px] font-bold tracking-widest uppercase text-[#7B5868] mb-1">A PRIVATE GIFT</p>
          <h1 className="font-['Fraunces',Georgia,serif] text-3xl font-bold text-[#2D1622] mb-2">For {her}</h1>
          <p className="text-xs text-[#7B5868] mb-6">
            {you} locked this gift. Enter the {pinLength}-digit PIN to open it.
          </p>

          <div
            className={`grid ${pinLength === 4 ? 'grid-cols-4' : 'grid-cols-6'} gap-2.5 w-full max-w-[300px] mb-3 ${
              pinError ? 'gf-shake' : ''
            }`}
          >
            {Array.from({ length: pinLength }, (_, i) => {
              const char = chars[i]?.trim() || '';
              return (
                <input
                  key={i}
                  ref={(el) => {
                    recPinRefs.current[i] = el;
                  }}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={char}
                  onChange={(e) => handleRecPinInput(i, e.target.value)}
                  onKeyDown={(e) => handleRecPinKey(i, e)}
                  style={!pinError && char ? { borderColor: theme.accent } : undefined}
                  className={`aspect-square w-full text-center text-2xl font-bold rounded-2xl border-2 outline-none ${
                    pinError
                      ? 'border-red-500 bg-red-50'
                      : char
                        ? 'bg-white'
                        : 'border-pink-200 bg-white/90'
                  }`}
                />
              );
            })}
          </div>

          {pinError ? (
            <p className="text-xs font-bold text-red-600 mb-2">Incorrect PIN — try again!</p>
          ) : (
            <p className="text-[11px] text-[#7B5868] mb-3">Ask {you} if you do not have it.</p>
          )}

          {pinHint && (
            <div className="w-full max-w-[320px] bg-white/90 border border-pink-100 rounded-2xl px-4 py-2.5 text-xs text-[#2D1622] mb-4">
              💡 <span className="font-semibold">Hint from {you}:</span> {pinHint}
            </div>
          )}

          <button
            type="button"
            onClick={() => verifyRecipientPin()}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full max-w-[320px] py-3.5 text-base mb-3 active:scale-[0.98] transition"
          >
            Open the gift
          </button>

          <button
            type="button"
            onClick={() => {
              setEnteredPin(pinCode);
              verifyRecipientPin(pinCode);
            }}
            className="text-xs font-semibold underline"
            style={{ color: theme.accent }}
          >
            Auto-fill PIN ({pinCode})
          </button>
        </div>
      );
    }

    if (recipientStage === 'giftbox') {
      return (
        <div
          onClick={() => {
            sfx.chime();
            setRecipientStage('envelope');
          }}
          className="flex-1 flex flex-col items-center justify-center px-6 text-center cursor-pointer select-none gf-screen-enter"
        >
          <div className="gf-float mb-6">
            <svg width="210" height="210" viewBox="0 0 220 220">
              <ellipse cx="110" cy="196" rx="70" ry="12" fill="rgba(216,27,96,0.12)" />
              <rect x="45" y="95" width="130" height="92" rx="14" fill="#FFF0F5" stroke="#D81B60" strokeWidth="3.5" />
              <rect x="37" y="72" width="146" height="28" rx="10" fill="#FCE4EC" stroke="#D81B60" strokeWidth="3.5" />
              <rect x="98" y="72" width="24" height="115" fill="#EC407A" />
              <path d="M110 72 C78 36, 48 56, 86 72 Z" fill="#F48FB1" stroke="#D81B60" strokeWidth="3" />
              <path d="M110 72 C142 36, 172 56, 134 72 Z" fill="#F48FB1" stroke="#D81B60" strokeWidth="3" />
              <circle cx="110" cy="72" r="10" fill="#D81B60" />
              <text x="32" y="55" fontSize="20">
                💕
              </text>
              <text x="168" y="48" fontSize="18">
                ✨
              </text>
            </svg>
          </div>
          <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622] mb-1">For you, {her}</h2>
          <p className="text-xs font-bold animate-pulse" style={{ color: theme.accent }}>
            Tap the gift box to unwrap 🎁
          </p>
        </div>
      );
    }

    if (recipientStage === 'envelope') {
      return (
        <div
          className="flex-1 flex flex-col items-center justify-center px-6 gf-screen-enter"
          style={{ background: 'linear-gradient(180deg, #FDF6E7 0%, #FAF0D7 100%)' }}
        >
          <div className="w-full bg-white rounded-3xl p-6 shadow-xl border border-amber-100 relative mb-7 -rotate-[1.5deg]">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#7B5868]">TO</p>
                <h2 className="font-['Caveat',cursive] text-4xl font-bold text-[#2D1622]">{her}</h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-full border border-dashed border-amber-400 flex items-center justify-center text-[10px] font-bold text-amber-700 -rotate-12">
                  TODAY
                </div>
                <div className="w-14 h-16 rounded-xl border-2 border-dashed border-pink-300 bg-pink-50 flex items-center justify-center text-2xl">
                  🎁
                </div>
              </div>
            </div>

            <p className="font-['Caveat',cursive] text-2xl leading-relaxed text-[#2D1622] mb-4">
              {her},
              <br />
              something is waiting for you.
              <br />
              Open it with the sound on.
            </p>

            <p className="font-['Caveat',cursive] text-right text-2xl font-bold" style={{ color: theme.accent }}>
              {you}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.chime();
              setRecipientStage('roses');
            }}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold px-8 py-4 text-base flex items-center gap-2 active:scale-[0.98] transition"
          >
            <span>Open your gift →</span>
          </button>
        </div>
      );
    }

    if (recipientStage === 'roses') {
      return (
        <div
          onClick={() => setRecipientStage('scroll')}
          className="flex-1 relative overflow-hidden flex items-center justify-center cursor-pointer"
          style={{ background: 'linear-gradient(180deg, #FDF6E7 0%, #FCE4EC 100%)' }}
        >
          {Array.from({ length: 36 }, (_, i) => {
            const left = (i * 19) % 94;
            const top = Math.floor(i / 6) * 16 + (i % 3) * 4;
            const emoji = i % 3 === 0 ? '🌹' : i % 3 === 1 ? '🌸' : '🌺';
            const delay = (i % 8) * 0.08;
            return (
              <span
                key={i}
                className="gf-screen-enter"
                style={{
                  position: 'absolute',
                  left: `${left}%`,
                  top: `${top}%`,
                  fontSize: `${32 + (i % 3) * 10}px`,
                  animationDelay: `${delay}s`,
                }}
              >
                {emoji}
              </span>
            );
          })}
          <div className="relative z-10 bg-white/90 backdrop-blur-xs px-6 py-3 rounded-full shadow-lg border border-pink-200">
            <p className="font-['Fraunces',Georgia,serif] text-base font-bold" style={{ color: theme.accent }}>
              Roses for you... 🌹
            </p>
          </div>
        </div>
      );
    }

    if (recipientStage === 'scroll') {
      const mainPhoto = photos[0] || { src: createSampleArtDataUrl(0), caption: 'Our Golden Sunset ✨' };
      return (
        <div
          className="flex-1 overflow-y-auto px-5 pb-10 space-y-8 gf-screen-enter"
          style={{ background: 'linear-gradient(180deg, #FDF7EA 0%, #FDF2F5 100%)' }}
        >
          <div className="text-center pt-4">
            <h2 className="font-['Caveat',cursive] text-4xl font-bold mb-1" style={{ color: theme.accent }}>
              From me to you.
            </h2>
            <p className="text-xs font-medium text-[#7B5868] mb-5">This is how much I love you.</p>

            <div className="mx-auto w-64 h-52 flex items-center justify-center">
              <svg viewBox="0 0 260 200" className="w-full h-full">
                <text x="122" y="34" fontSize="18" className="gf-float">
                  ❤️
                </text>
                <text x="95" y="52" fontSize="12" fill="#EC407A">
                  💕
                </text>
                <text x="152" y="48" fontSize="12" fill="#EC407A">
                  💕
                </text>
                <circle cx="96" cy="82" r="24" fill="#FFE0BD" stroke="#4E342E" strokeWidth="2.5" />
                <path d="M72 78 C72 52, 120 52, 120 78 C110 66, 82 66, 72 78 Z" fill="#3E2723" />
                <path d="M66 155 C66 114, 126 114, 126 155 Z" fill="#D7CCC8" stroke="#4E342E" strokeWidth="2.5" />
                <circle cx="164" cy="86" r="22" fill="#FFE0BD" stroke="#4E342E" strokeWidth="2.5" />
                <path
                  d="M140 86 C140 54, 190 54, 190 92 C192 118, 184 134, 178 136"
                  fill="none"
                  stroke="#3E2723"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path d="M136 155 C136 116, 192 116, 192 155 Z" fill="#F8BBD0" stroke="#880E4F" strokeWidth="2.5" />
                <path
                  d="M115 135 Q130 144 145 135"
                  fill="none"
                  stroke="#4E342E"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <ellipse cx="130" cy="162" rx="85" ry="6" fill="rgba(78,52,46,0.12)" />
              </svg>
            </div>
          </div>

          <div className="bg-white/95 rounded-3xl p-6 shadow-md border border-pink-100 text-center">
            <p className="font-['Fraunces',Georgia,serif] text-lg leading-loose text-[#2D1622]">
              In your{' '}
              <span className="font-bold" style={{ color: theme.accent }}>
                smile
              </span>
              , I found my <span className="text-emerald-700 font-bold">peace</span>.
              <br />
              In your{' '}
              <span className="font-bold" style={{ color: theme.accent }}>
                love
              </span>
              , I found my <span className="text-amber-700 font-bold">home</span>.
            </p>
          </div>

          <div className="text-center py-4">
            {!padlockUnlocked ? (
              <button
                type="button"
                onClick={() => {
                  sfx.chime();
                  setPadlockUnlocked(true);
                }}
                className="mx-auto flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-20 h-20 rounded-3xl bg-amber-50 border-2 border-amber-300 shadow-md flex items-center justify-center text-4xl group-active:scale-95 transition gf-float">
                  🔐
                </div>
                <span className="text-xs font-bold text-[#7B5868]">tap to open</span>
              </button>
            ) : (
              <div
                onClick={() => {
                  sfx.tap();
                  setRecipientStage('bow');
                }}
                className="cursor-pointer gf-screen-enter space-y-5"
              >
                <div className="mx-auto w-60 bg-white p-3 pb-7 rounded-xl shadow-xl border border-pink-100 -rotate-2 relative">
                  <div className="w-16 h-4 bg-pink-200/80 mx-auto -mt-5 mb-2 rounded-xs" />
                  <img src={mainPhoto.src} alt="Memory" className="w-full aspect-square object-cover rounded-lg" />
                  <p className="font-['Caveat',cursive] text-lg text-[#7B5868] mt-2">{mainPhoto.caption}</p>
                </div>

                <div>
                  <h3 className="font-['Caveat',cursive] text-3xl font-bold" style={{ color: theme.accent }}>
                    See what {you} built for you
                  </h3>
                  <div className="mt-3 inline-flex flex-col items-center gap-1">
                    <span className="w-11 h-11 rounded-full bg-white border border-pink-200 shadow-sm flex items-center justify-center text-lg animate-bounce">
                      👆
                    </span>
                    <span className="text-xs font-semibold text-[#7B5868]">tap anywhere to go in</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (recipientStage === 'bow') {
      const quote = firstThing || FIRST_THINGS_PRESETS[1];
      return (
        <div
          onClick={() => {
            if (bowPierced) {
              sfx.tap();
              setRecipientStage('banner');
            }
          }}
          onPointerDown={(e) => {
            if (!bowPierced && !bowArrowFlying) {
              window.dispatchEvent(
                new CustomEvent('gf-bow-start', { detail: { clientX: e.clientX, clientY: e.clientY } })
              );
            }
          }}
          className={`flex-1 flex flex-col items-center justify-between px-6 py-6 text-center relative overflow-hidden select-none gf-screen-enter ${
            bowPierced ? 'cursor-pointer' : 'touch-none'
          }`}
          style={{ background: 'radial-gradient(circle at 50% 42%, #FFE2EC 0%, #FFF8FA 72%)' }}
        >
          <p className="text-xs font-bold tracking-wider italic" style={{ color: theme.accent }}>
            someone made this, just for you
          </p>

          <div className="relative flex flex-col items-center justify-center my-2 min-h-[210px] w-full">
            {bowPierced &&
              Array.from({ length: 24 }, (_, i) => {
                const angle = (i / 24) * Math.PI * 2;
                const dist = 75 + (i % 4) * 35;
                const tx = `${Math.round(Math.cos(angle) * dist)}px`;
                const ty = `${Math.round(Math.sin(angle) * dist - 20)}px`;
                const rot = `${(i % 2 === 0 ? 1 : -1) * (25 + ((i * 17) % 60))}deg`;
                const icon = i % 3 === 0 ? '💖' : i % 3 === 1 ? '✨' : '💕';
                return (
                  <span
                    key={i}
                    className="gf-burst-particle text-lg"
                    style={
                      {
                        '--tx': tx,
                        '--ty': ty,
                        '--rot': rot,
                        animationDelay: `${(i % 5) * 0.03}s`,
                      } as React.CSSProperties
                    }
                  >
                    {icon}
                  </span>
                );
              })}

            <div className={`relative transition-all duration-500 ${bowPierced ? 'scale-105' : 'gf-float'}`}>
              <svg
                width="132"
                height="122"
                viewBox="0 0 140 130"
                style={{ filter: 'drop-shadow(0 18px 28px rgba(216,27,96,0.34))' }}
              >
                <defs>
                  <radialGradient id="gfPink3dHeart" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FF9EBB" />
                    <stop offset="45%" stopColor="#F03E7B" />
                    <stop offset="100%" stopColor="#AD1457" />
                  </radialGradient>
                </defs>
                <path
                  d="M70 118 C65 113, 12 76, 12 41 C12 20, 29 8, 47 8 C59 8, 66 15, 70 23 C74 15, 81 8, 93 8 C111 8, 128 20, 128 41 C128 76, 75 113, 70 118 Z"
                  fill="url(#gfPink3dHeart)"
                />
                <ellipse cx="42" cy="32" rx="13" ry="7" transform="rotate(-28 42 32)" fill="rgba(255,255,255,0.52)" />
              </svg>

              {bowPierced && (
                <svg width="160" height="80" viewBox="0 0 160 80" className="absolute inset-0 m-auto pointer-events-none">
                  <line x1="25" y1="68" x2="132" y2="14" stroke="#8D6E63" strokeWidth="4" strokeLinecap="round" />
                  <polygon points="140,10 124,11 131,23" fill="#D81B60" />
                  <path d="M22 62 L14 60 L20 70 L16 76 L28 74" fill="#F48FB1" stroke="#AD1457" strokeWidth="1.5" />
                </svg>
              )}
            </div>

            {bowPierced && (
              <div className="mt-4 bg-white/95 backdrop-blur-xs px-6 py-4 rounded-3xl shadow-lg border border-pink-100 gf-screen-enter max-w-[320px]">
                <p className="font-['Fraunces',Georgia,serif] text-xl font-bold mb-1" style={{ color: theme.accent }}>
                  {quote}
                </p>
                <p className="font-['Caveat',cursive] text-xl font-bold text-[#7B5868]">— {you}</p>
              </div>
            )}
          </div>

          <div className="w-full flex flex-col items-center pb-2">
            {!bowPierced ? (
              <div className="w-64 h-44 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none relative">
                <svg width="180" height="145" viewBox="0 0 180 145" className="overflow-visible">
                  <line
                    ref={bowAimLineRef}
                    x1="90"
                    y1="20"
                    x2="90"
                    y2="-110"
                    stroke="#D81B60"
                    strokeWidth="2"
                    strokeDasharray="4 6"
                    opacity="0"
                  />
                  <path
                    d="M 28 75 Q 90 14 152 75"
                    fill="none"
                    stroke="#5D4037"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 34 73 Q 90 19 146 73"
                    fill="none"
                    stroke="#8D6E63"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    ref={bowStringRef}
                    d="M 28 75 Q 90 75 152 75"
                    fill="none"
                    stroke="#D81B60"
                    strokeWidth="2.4"
                  />
                  <g ref={bowArrowGroupRef} transform="translate(0, 0)">
                    <line x1="90" y1="18" x2="90" y2="104" stroke="#8D6E63" strokeWidth="3.8" strokeLinecap="round" />
                    <path d="M90 8 L81 24 L90 20 L99 24 Z" fill="#D81B60" />
                    <path d="M90 95 L82 106 L90 103 L98 106 Z" fill="#F48FB1" />
                  </g>
                </svg>
                <span
                  ref={bowInstructionRef}
                  className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#7B5868] mt-1"
                >
                  PULL &amp; LET GO
                </span>
              </div>
            ) : (
              <p className="text-xs font-bold tracking-wider text-[#7B5868] animate-pulse pb-3">tap to keep going →</p>
            )}
          </div>
        </div>
      );
    }

    if (recipientStage === 'banner') {
      return (
        <div
          onClick={() => {
            sfx.tap();
            setRecipientStage('tree');
          }}
          className="flex-1 flex flex-col items-center justify-center px-6 text-center text-white cursor-pointer select-none gf-screen-enter"
          style={{
            backgroundColor: '#C2185B',
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          <p className="text-xs tracking-widest italic text-pink-200 mb-3">this one is for you...</p>
          <h1 className="font-['Caveat',cursive] text-6xl font-bold leading-none mb-3">
            I Love
            <br />
            You
          </h1>
          <div className="w-28 h-1 bg-amber-300 rounded-full mx-auto mb-4" />
          <p className="text-sm text-pink-100 max-w-[260px] leading-relaxed">
            to the best thing that ever happened to me
          </p>
          <span className="mt-10 text-xs text-pink-200 animate-pulse">tap anywhere to keep going →</span>
        </div>
      );
    }

    if (recipientStage === 'tree') {
      return (
        <div
          onClick={() => {
            sfx.tap();
            setRecipientStage('door');
          }}
          className="flex-1 flex flex-col justify-between relative overflow-hidden cursor-pointer select-none gf-screen-enter"
          style={{ background: 'radial-gradient(circle at 50% 32%, #FFFDF9 0%, #FDE4EC 100%)' }}
        >
          <canvas ref={heartTreeCanvasRef} className="w-full flex-1 block" />

          <div className="p-5 relative z-10">
            <div className="bg-white/95 backdrop-blur-xs rounded-3xl p-5 shadow-lg border border-pink-100">
              <p className="text-xs font-bold italic mb-0.5" style={{ color: theme.accent }}>
                made for you, by hand
              </p>
              <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">I love you</h2>
              <p className="text-xs text-[#7B5868] mt-1">and every ordinary day with you 💕</p>
            </div>
            <p className="text-center text-xs font-semibold text-[#7B5868] mt-3 animate-pulse">
              tap anywhere to keep going
            </p>
          </div>
        </div>
      );
    }

    if (recipientStage === 'door') {
      return (
        <div className="flex-1 flex flex-col items-center justify-between px-6 py-4 text-center gf-screen-enter">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-[11px] font-bold mb-2">
              ❤️ Someone wanted you to know
            </span>
            <p className="text-[11px] font-bold tracking-widest uppercase text-[#7B5868]">
              CLOSED TO EVERYONE, EXCEPT YOU.
            </p>
            <h1 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622] mt-1">
              {you} built you a <span style={{ color: theme.accent }}>museum.</span>
            </h1>
            <p className="text-xs text-[#7B5868] mt-1">Knock three times. That&apos;s the rule.</p>
          </div>

          <div className="gf-door-perspective my-3">
            <div
              onClick={knockMuseumDoor}
              onAnimationEnd={() => setDoorShaking(false)}
              className={`w-60 h-80 rounded-t-full p-2.5 bg-[#4A1530] shadow-2xl cursor-pointer select-none relative ${
                doorShaking ? 'gf-shake' : ''
              }`}
            >
              <div
                className="w-full h-full rounded-t-full flex flex-col items-center justify-center px-5 text-center"
                style={{ background: 'radial-gradient(circle, #FFF8E1 0%, #FFE082 70%, #FFB300 100%)' }}
              >
                <h3 className="font-['Fraunces',Georgia,serif] text-xl font-bold text-[#4A1530] mb-1">
                  Come in, {her}.
                </h3>
                <p className="text-xs text-[#5D4037]">5 rooms, and every one of them is about you.</p>
              </div>

              <div
                className={`gf-door-leaf ${
                  doorOpened ? 'open' : ''
                } absolute inset-2.5 rounded-t-full bg-gradient-to-b from-[#7B1E4A] to-[#561233] border-2 border-[#9C2B60] flex flex-col items-center justify-center p-4 shadow-inner`}
              >
                <div className="bg-[#FFF9F0] px-4 py-2.5 rounded-xl shadow-md border border-amber-200 -rotate-1 mb-5">
                  <div className="font-['Fraunces',Georgia,serif] text-sm font-bold text-[#2D1622]">
                    The Museum of {her}
                  </div>
                  <div className="text-[10px] font-semibold text-[#7B5868]">one visitor only</div>
                </div>

                <div className="w-16 h-16 rounded-full border-[5px] border-amber-300 shadow-lg flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-amber-200 -mt-12" />
                </div>
              </div>
            </div>
          </div>

          <div className="pb-3">
            <div className="flex items-center justify-center gap-2.5 mb-1.5">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  style={doorKnocks >= n ? { backgroundColor: theme.accent } : undefined}
                  className={`w-3 h-3 rounded-full transition-all ${doorKnocks >= n ? 'scale-125' : 'bg-pink-200'}`}
                />
              ))}
            </div>
            <p className="text-xs font-semibold text-[#7B5868]">
              {doorOpened ? 'Opening...' : `Knocks: ${doorKnocks} / 3`}
            </p>
          </div>
        </div>
      );
    }

    if (recipientStage === 'room1') {
      const total = photos.length || 1;
      const idx = Math.min(room1Index, total - 1);
      const photo = photos[idx] || { src: createSampleArtDataUrl(0), caption: 'Untitled' };

      return (
        <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center gf-screen-enter">
          <div>
            <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: theme.accent }}>
              ROOM 1 · THE GALLERY
            </p>
            <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
              Our <span style={{ color: theme.accent }}>photos</span>
            </h2>
            <p className="text-xs text-[#7B5868] mt-0.5">Each one is covered. Rub your finger across to see it.</p>
          </div>

          <div className="my-3">
            <div className="mx-auto w-full max-w-[320px] aspect-square bg-white p-3 rounded-3xl shadow-xl border border-amber-200 relative">
              <div className="relative w-full h-full rounded-2xl overflow-hidden">
                <img src={photo.src} alt="Gallery" className="w-full h-full object-cover select-none pointer-events-none" />
                <canvas ref={scratchCanvasRef} className="absolute inset-0 w-full h-full cursor-crosshair touch-none" />
              </div>
            </div>

            <div className="mt-3 bg-[#FFF8EA] border border-amber-200 rounded-2xl py-2.5 px-4 max-w-[320px] mx-auto">
              <div className="font-['Fraunces',Georgia,serif] text-sm font-bold text-[#2D1622]">
                {photo.caption || 'Untitled'}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                EXHIBIT {idx + 1} · FROM THE {you.toUpperCase()} COLLECTION
              </div>
            </div>

            {total > 1 && (
              <div className="flex items-center justify-center gap-4 mt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setRoom1Index((prev) => (prev - 1 + total) % total);
                    sfx.tap();
                  }}
                  className="w-8 h-8 rounded-full bg-white border border-pink-100 text-sm font-bold"
                >
                  ←
                </button>
                <span className="text-xs font-bold text-[#7B5868]">
                  {idx + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRoom1Index((prev) => (prev + 1) % total);
                    sfx.tap();
                  }}
                  className="w-8 h-8 rounded-full bg-white border border-pink-100 text-sm font-bold"
                >
                  →
                </button>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setRecipientStage('room2');
              }}
              style={primaryBtnStyle}
              className="text-white rounded-2xl font-bold w-full py-3.5 text-base active:scale-[0.98] transition"
            >
              Keep walking →
            </button>
            {renderMuseumBottomDock(3)}
          </div>
        </div>
      );
    }

    if (recipientStage === 'room2') {
      const pObj = photos.find((p) => p.isPuzzle) || photos[0] || { src: createSampleArtDataUrl(0) };
      const m = Math.floor(puzzleSeconds / 60);
      const s = puzzleSeconds % 60;

      return (
        <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center gf-screen-enter">
          <div>
            <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: theme.accent }}>
              ROOM 2 · THE RESTORATION DESK
            </p>
            <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
              This photo <span style={{ color: theme.accent }}>fell apart.</span>
            </h2>
            <p className="text-xs text-[#7B5868] mt-0.5">
              Nine pieces. Tap two to swap them, or drag one where you want it.
            </p>
          </div>

          <div className="my-2">
            <div className="mx-auto w-full max-w-[310px] aspect-square bg-white p-2.5 rounded-3xl shadow-xl border border-amber-200 relative">
              {puzzlePeeking || puzzleSolved ? (
                <img src={pObj.src} alt="Solved" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <div className="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full">
                  {puzzleTiles.map((tileId, posIdx) => {
                    const row = Math.floor(tileId / 3);
                    const col = tileId % 3;
                    const isSel = puzzleSelectedIdx === posIdx;
                    return (
                      <button
                        key={posIdx}
                        type="button"
                        onClick={() => tapPuzzleTile(posIdx)}
                        className={`w-full h-full rounded-xl overflow-hidden transition-transform ${
                          isSel ? 'ring-3 ring-[#D81B60] scale-95 z-10' : ''
                        }`}
                        style={{
                          backgroundImage: `url("${pObj.src}")`,
                          backgroundSize: '300% 300%',
                          backgroundPosition: `${col * 50}% ${row * 50}%`,
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="px-3 py-1.5 rounded-full bg-white border border-pink-100 text-xs font-bold">
                Moves {puzzleMoves}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white border border-pink-100 text-xs font-bold">
                ⏱️ {m}:{String(s).padStart(2, '0')}
              </span>
              <button
                type="button"
                onPointerDown={() => setPuzzlePeeking(true)}
                onPointerUp={() => setPuzzlePeeking(false)}
                onPointerLeave={() => setPuzzlePeeking(false)}
                className="px-3 py-1.5 rounded-full bg-white border border-pink-200 text-xs font-bold text-[#2D1622] select-none"
              >
                👁️ Hold to peek
              </button>
            </div>

            {!puzzleSolved ? (
              <button
                type="button"
                onClick={solvePuzzleInstantly}
                className="mt-2.5 text-xs font-semibold text-[#7B5868] underline"
              >
                Just show me the photo →
              </button>
            ) : (
              <p className="mt-2.5 text-xs font-semibold" style={{ color: theme.accent }}>
                There it is. {you} picked this one out of all of them ✨
              </p>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setRecipientStage('room3');
              }}
              style={puzzleSolved ? primaryBtnStyle : { color: theme.accent }}
              className={`w-full ${
                puzzleSolved
                  ? 'text-white rounded-2xl font-bold text-base py-3.5'
                  : 'py-3 rounded-2xl bg-white border border-pink-200 text-xs font-bold'
              }`}
            >
              Next room →
            </button>
            {renderMuseumBottomDock(4)}
          </div>
        </div>
      );
    }

    if (recipientStage === 'room3') {
      const total = reasons.length;
      const openedCount = openedNotes.length;
      const allOpened = openedCount >= total;

      return (
        <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center gf-screen-enter">
          <div>
            <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: theme.accent }}>
              ROOM 3 · THE NOTE WALL
            </p>
            <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
              {you} wrote these <span style={{ color: theme.accent }}>about you</span>
            </h2>
            <p className="text-xs text-[#7B5868] mt-0.5">Tap each note to open it.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 my-4">
            {reasons.map((reason, idx) => {
              const isOpen = openedNotes.includes(idx);
              return (
                <button
                  key={`${reason}-${idx}`}
                  type="button"
                  onClick={() => openWallNote(idx)}
                  style={isOpen ? { borderColor: theme.accent } : undefined}
                  className={`min-h-[112px] p-3.5 rounded-2xl transition-all flex flex-col items-center justify-center text-center shadow-sm ${
                    isOpen
                      ? 'bg-white border-2 text-[#2D1622]'
                      : 'bg-[#FFF8EA] border border-amber-200 text-amber-900 active:scale-95'
                  }`}
                >
                  {isOpen ? (
                    <p className="font-['Fraunces',Georgia,serif] text-xs font-bold leading-relaxed">{reason}</p>
                  ) : (
                    <>
                      <span className="text-2xl mb-1">📄</span>
                      <span className="text-[11px] font-bold tracking-wider uppercase">NOTE {idx + 1}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-xs font-semibold text-[#7B5868] mb-2">
              {openedCount} of {total} opened
            </p>
            <button
              type="button"
              disabled={!allOpened}
              onClick={() => {
                sfx.tap();
                setRecipientStage('room4');
              }}
              style={primaryBtnStyle}
              className="text-white rounded-2xl font-bold w-full py-3.5 text-base disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {allOpened ? 'Next room →' : 'Open every note first'}
            </button>
            {renderMuseumBottomDock(5)}
          </div>
        </div>
      );
    }

    if (recipientStage === 'room4') {
      const timerStr = `0:${String(voiceDuration || 6).padStart(2, '0')}`;

      return (
        <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center gf-screen-enter">
          <div>
            <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: theme.accent }}>
              ROOM 4 · THE READING ROOM
            </p>
            <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
              {letterOpened ? (
                <>
                  {you} wrote you <span style={{ color: theme.accent }}>this.</span>
                </>
              ) : (
                <>
                  A letter, sealed just for <span style={{ color: theme.accent }}>you.</span>
                </>
              )}
            </h2>
          </div>

          <div className="my-3 flex-1 flex flex-col justify-center">
            {!letterOpened ? (
              <>
                <div
                  onClick={() => {
                    sfx.crack();
                    setLetterOpened(true);
                  }}
                  className="mx-auto w-full max-w-[330px] aspect-[4/3] rounded-3xl shadow-2xl relative overflow-hidden cursor-pointer flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #C8965A 0%, #A9743B 100%)' }}
                >
                  <svg viewBox="0 0 320 240" className="absolute inset-0 w-full h-full">
                    <polygon points="0,0 160,125 320,0" fill="#B58045" opacity="0.85" />
                    <polygon points="0,240 160,115 320,240" fill="#9E6A32" opacity="0.7" />
                  </svg>
                  <div className="relative z-10 w-20 h-20 rounded-full bg-[#B71C1C] border-4 border-[#8E1313] shadow-xl flex items-center justify-center text-3xl gf-float">
                    {waxSeal}
                  </div>
                </div>
                <p className="text-xs font-bold text-[#7B5868] mt-3 animate-pulse">👆 Tap the seal to open it</p>
              </>
            ) : (
              <div className="space-y-4 gf-screen-enter text-left">
                <div className="gf-lined-paper rounded-3xl p-5 shadow-lg border border-amber-200 relative">
                  <p className="font-['Caveat',cursive] text-2xl leading-[32px] text-[#2D1622] whitespace-pre-line">
                    {loveLetter}
                  </p>
                  <p
                    className="font-['Caveat',cursive] text-right text-2xl font-bold mt-2"
                    style={{ color: theme.accent }}
                  >
                    — {you}
                  </p>
                </div>

                {voiceRecorded && (
                  <div className="bg-white rounded-2xl p-3.5 border border-pink-100 shadow-sm flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={toggleLetterVoicePlay}
                      style={{ backgroundColor: theme.accent }}
                      className="w-11 h-11 rounded-full text-white flex items-center justify-center text-base shrink-0 shadow-md"
                    >
                      {isPlayingLetterVoice ? '⏸' : '▶'}
                    </button>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-[#2D1622]">Hear {you} say it</div>
                      <div className={`flex items-center gap-1 h-4 mt-1 ${isPlayingLetterVoice ? 'gf-eq-playing' : ''}`}>
                        {Array.from({ length: 12 }, (_, idx) => (
                          <div key={idx} className="gf-eq-bar" style={{ backgroundColor: theme.accent }} />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#7B5868]">{timerStr}</span>
                  </div>
                )}

                <div className="text-center text-5xl gf-float">{letterSticker}</div>
              </div>
            )}
          </div>

          <div>
            {letterOpened && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setRecipientStage('room5');
                }}
                style={primaryBtnStyle}
                className="text-white rounded-2xl font-bold w-full py-3.5 text-base active:scale-[0.98] transition"
              >
                One last room →
              </button>
            )}
            {renderMuseumBottomDock(6)}
          </div>
        </div>
      );
    }

    if (recipientStage === 'room5') {
      const total = promises.length;
      const checkedCount = checkedPromises.length;
      const allChecked = checkedCount >= total;

      return (
        <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center gf-screen-enter">
          <div>
            <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: theme.accent }}>
              ROOM 5 · THE PROMISES
            </p>
            <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
              Tick the ones you&apos;ll <span style={{ color: theme.accent }}>hold on to.</span>
            </h2>
          </div>

          <div className="my-3">
            <div className="bg-[#FFFDF8] rounded-3xl p-5 border-2 border-dashed border-amber-300 shadow-lg text-left relative overflow-hidden">
              <div className="text-center border-b border-amber-200 pb-3 mb-3">
                <h3 className="font-['Fraunces',Georgia,serif] text-xl font-bold text-[#2D1622]">Our Promises</h3>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#7B5868]">
                  BETWEEN {you.toUpperCase()} AND {her.toUpperCase()}
                </p>
              </div>

              <div className="space-y-3">
                {promises.map((pr, idx) => {
                  const checked = checkedPromises.includes(idx);
                  return (
                    <button
                      key={`${pr}-${idx}`}
                      type="button"
                      onClick={() => togglePromiseCheck(idx)}
                      className="w-full flex items-start gap-3 text-left group"
                    >
                      <span
                        style={checked ? { backgroundColor: theme.accent, borderColor: theme.accent } : undefined}
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition ${
                          checked ? 'text-white' : 'border-pink-300 bg-white'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </span>
                      <span className="text-xs font-semibold leading-relaxed text-[#2D1622]">
                        {idx + 1}. {pr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {promisesSealed && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-white/25">
                  <div
                    className="gf-stamp-animate border-4 px-5 py-2.5 rounded-xl bg-white/95 shadow-lg text-center"
                    style={{ borderColor: theme.accent, color: theme.accent }}
                  >
                    <div className="font-['Fraunces',Georgia,serif] text-2xl font-bold tracking-wider">SEALED</div>
                    <div className="text-[10px] font-bold tracking-widest uppercase">WITH LOVE 💕</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            {!promisesSealed ? (
              <button
                type="button"
                disabled={!allChecked}
                onClick={sealPromisesWithLove}
                style={primaryBtnStyle}
                className="text-white rounded-2xl font-bold w-full py-3.5 text-base disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed"
              >
                {allChecked ? 'Seal with love 💕' : `Tick every promise (${checkedCount}/${total})`}
              </button>
            ) : (
              <div
                className="w-full py-3.5 rounded-2xl bg-pink-100 font-bold text-sm"
                style={{ color: theme.accent }}
              >
                Sealed 💞
              </div>
            )}
            {renderMuseumBottomDock(7)}
          </div>
        </div>
      );
    }

    // Final Certificate
    const favQuote = reasons[0] || FIRST_THINGS_PRESETS[0];
    return (
      <div className="flex-1 flex flex-col justify-between px-5 py-3 text-center relative overflow-y-auto gf-screen-enter">
        <div className="pointer-events-none select-none text-xs tracking-widest mb-1" style={{ color: theme.accent }}>
          🎉 ✨ 💕 🎊 💖 ✨ 🎉
        </div>

        <div>
          <div className="text-2xl mb-1">💕</div>
          <h1 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
            I love you, <span style={{ color: theme.accent }}>{her}.</span>
          </h1>
          <div className="font-['Fraunces',Georgia,serif] text-4xl font-bold mt-1" style={{ color: theme.accent }}>
            {daysTogether.toLocaleString()}
          </div>
          <p className="text-[11px] font-bold tracking-widest uppercase text-[#7B5868]">DAYS OF US, SO FAR</p>
        </div>

        <div className="my-3 bg-[#FFFDF9] rounded-3xl p-5 border-2 border-pink-200 shadow-xl relative">
          <p className="text-[10px] font-bold tracking-widest uppercase text-[#7B5868] mb-1">I LOVE YOU</p>
          <h2 className="font-['Caveat',cursive] text-4xl font-bold mb-3" style={{ color: theme.accent }}>
            {her} &amp; {you}
          </h2>

          <div className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622]">
            {daysTogether.toLocaleString()}
          </div>
          <p className="text-[10px] font-bold tracking-widest uppercase text-[#7B5868] mb-3">
            DAYS OF US, AND COUNTING
          </p>

          <p className="font-['Fraunces',Georgia,serif] italic text-xs text-[#2D1622] px-2 mb-3">“{favQuote}”</p>
          <div className="text-xl mb-1" style={{ color: theme.accent }}>
            ❤️
          </div>
          <p className="text-[10px] text-[#7B5868]">made by hand, for one person</p>
        </div>

        <p className="text-[11px] text-[#7B5868] mb-2">
          That is the whole thing — end to end, exactly as {her} will get it.
        </p>

        <div className="bg-white rounded-3xl p-4 border border-pink-100 shadow-md">
          <h3 className="font-['Fraunces',Georgia,serif] text-base font-bold text-[#2D1622]">Happy with it? 👌</h3>
          <p className="text-[11px] text-[#7B5868] mt-0.5 mb-3">
            Get the link and send it to {her}. Use ← Back at the top if you want to change something first.
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.chime();
              setPhase('checkout');
            }}
            style={primaryBtnStyle}
            className="text-white rounded-2xl font-bold w-full py-3.5 text-sm active:scale-[0.98] transition"
          >
            Create the link for {her} →
          </button>
          <p className="text-[10px] text-[#7B5868] mt-2">🔒 One-time payment · no account needed</p>
        </div>

        {renderMuseumBottomDock(8)}
      </div>
    );
  };

  return (
    <div className="min-h-dvh w-full bg-[#F1E4E8] text-[#2D1622] font-['Plus_Jakarta_Sans',sans-serif] flex justify-center overflow-x-hidden">
      <div
        className="w-full max-w-[460px] min-h-dvh relative overflow-x-hidden shadow-[0_24px_64px_rgba(45,22,34,0.16)] flex flex-col"
        style={{ background: theme.themeGrad }}
      >
        {/* Toast Notification Banner */}
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300 ${
            toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          }`}
        >
          <div className="bg-[#2D1622] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 whitespace-nowrap">
            {toastMsg}
          </div>
        </div>

        {/* PHASE 0: SPLASH */}
        {phase === 'splash' && (
          <div
            onClick={() => setPhase('wizard')}
            className="flex-1 flex flex-col items-center justify-center p-8 cursor-pointer select-none"
          >
            <svg viewBox="0 0 360 160" className="w-full max-w-[320px] overflow-visible">
              <path
                className="gf-heart-line-path"
                d="M 15 95 C 75 95, 130 95, 165 82 C 185 74, 178 44, 160 44 C 142 44, 142 74, 178 96 C 214 74, 214 44, 196 44 C 178 44, 171 74, 192 82 C 228 95, 285 95, 345 95"
                fill="none"
                stroke="#D81B60"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-4 text-xs tracking-widest uppercase text-[#7B5868] animate-pulse">
              Preparing your museum...
            </p>
          </div>
        )}

        {/* PHASE 1: WIZARD */}
        {phase === 'wizard' && (
          <div key={wizardStep} className="flex-1 flex flex-col pb-6 gf-screen-enter">
            {renderWizardHeader()}
            <div className="px-5 flex-1 flex flex-col">{renderWizardBody()}</div>
          </div>
        )}

        {/* PHASE 2: SUMMARY */}
        {phase === 'summary' && (
          <div className="flex-1 flex flex-col justify-between p-5 gf-screen-enter">
            <div className="bg-white rounded-3xl p-5 border border-pink-100 shadow-lg text-center relative overflow-hidden">
              <svg viewBox="0 0 360 36" className="w-full h-7 mb-2">
                <path d="M 10 8 Q 180 34 350 8" fill="none" stroke="#F48FB1" strokeWidth="2" />
                <circle cx="55" cy="17" r="7" fill="#EC407A" />
                <circle cx="115" cy="23" r="8" fill="#AB47BC" />
                <circle cx="180" cy="25" r="9" fill="#FFA726" />
                <circle cx="245" cy="23" r="8" fill="#26A69A" />
                <circle cx="305" cy="17" r="7" fill="#EF5350" />
              </svg>

              <h2 className="font-['Fraunces',Georgia,serif] text-2xl font-bold" style={{ color: theme.accent }}>
                For {her}
              </h2>
              <p className="text-xs text-[#7B5868] mt-0.5">
                from {you} — {relObj.label.toLowerCase()}
              </p>

              <div className="grid grid-cols-3 gap-2 my-4">
                {SUMMARY_MODULES.map((m) => (
                  <div
                    key={m.label}
                    className="bg-[#FFF8FA] border border-pink-100 rounded-xl py-2 px-1.5 text-[11px] font-semibold text-[#2D1622] flex items-center justify-center gap-1"
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-pink-50" style={{ color: theme.accent }}>
                  {occObj.icon} {occObj.label}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-800">
                  {moodObj.icon} {moodObj.title}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700">
                  📅 together since {MONTHS_EN[Number(startMonth)] || 'July'} {startYear || 2021}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">📝 {reasons.length} notes</span>
                <span className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-800">🖼️ {photos.length} photos</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">🧩 9-piece puzzle</span>
                {voiceRecorded && (
                  <span className="px-2.5 py-1 rounded-full bg-pink-50" style={{ color: theme.accent }}>
                    🎙️ your voice
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800">
                  {waxSeal} a sealed love letter
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
                  🤝 {promises.length} promises
                </span>
              </div>
            </div>

            <div className="space-y-2.5 mt-5">
              <button
                type="button"
                onClick={startRecipientExperience}
                style={primaryBtnStyle}
                className="text-white rounded-2xl font-bold w-full py-4 text-base flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <span>👀 See What You Made</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase('wizard');
                  setWizardStep(1);
                }}
                className="w-full py-3 rounded-2xl bg-white border border-pink-100 text-xs font-bold text-[#7B5868]"
              >
                ← Change something
              </button>
            </div>
          </div>
        )}

        {/* PHASE 3: RECIPIENT MUSEUM */}
        {phase === 'recipient' && (
          <div className="flex-1 flex flex-col relative">
            <div className="px-4 pt-3 pb-2 flex items-center justify-between z-30 relative">
              <button
                type="button"
                onClick={() => setPhase('summary')}
                className="px-3 py-1.5 rounded-full bg-white/90 border border-pink-100 shadow-xs text-xs font-bold text-[#2D1622] active:scale-95"
              >
                ← Back
              </button>

              <span className="px-3.5 py-1 rounded-full bg-[#2D1622] text-white text-[11px] font-bold tracking-wider uppercase shadow-xs">
                PREVIEW
              </span>

              <button
                type="button"
                onClick={toggleSound}
                aria-label="Toggle Sound"
                className="w-9 h-9 rounded-full bg-white/90 border border-pink-100 shadow-xs flex items-center justify-center text-sm"
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
            </div>

            <div key={recipientStage} className="flex-1 flex flex-col">
              {renderRecipientContent()}
            </div>
          </div>
        )}

        {/* PHASE 4: CHECKOUT & bKash */}
        {phase === 'checkout' && (
          <div
            className="flex-1 flex flex-col justify-between px-5 py-4 overflow-y-auto gf-screen-enter"
            style={{ background: '#FDF8F9' }}
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setPhase('recipient');
                    setRecipientStage('certificate');
                  }}
                  className="w-9 h-9 rounded-full bg-white border border-pink-100 shadow-xs flex items-center justify-center text-[#2D1622] font-bold"
                >
                  ←
                </button>
                <div>
                  <p className="text-[11px] font-semibold text-[#7B5868]">Your gift</p>
                  <h1 className="font-['Fraunces',Georgia,serif] text-xl font-bold text-[#2D1622]">
                    Museum for {her}
                  </h1>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-4 border border-pink-100 shadow-sm mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[11px] font-bold"
                    style={{ color: theme.accent }}
                  >
                    Launch offer · 80% off
                  </span>
                  <span className="text-xs text-gray-400 line-through font-semibold">৳499 −৳400</span>
                </div>

                <div className="flex items-baseline justify-between border-b border-pink-100 pb-3 mb-3">
                  <span className="text-sm font-bold text-[#2D1622]">To pay</span>
                  <span className="font-['Fraunces',Georgia,serif] text-3xl font-bold" style={{ color: theme.accent }}>
                    ৳99
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl mb-3">
                  <span>⏱</span>
                  <span>
                    Offer price ends in {String(Math.floor(offerSecondsLeft / 60)).padStart(2, '0')}:
                    {String(offerSecondsLeft % 60).padStart(2, '0')}
                  </span>
                </div>

                <ul className="space-y-1.5 text-xs text-[#2D1622] font-medium">
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold">✓</span> A private page made only for {her}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold">✓</span> Opens on any phone, no app needed
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold">✓</span> Stays live for 90 days
                  </li>
                </ul>
              </div>

              <div className="bg-[#FFF0F6] rounded-3xl p-4 border-2 border-[#E2136E]/30 shadow-xs mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#E2136E] text-white text-xs font-extrabold tracking-wide">
                      bKash
                    </span>
                    <span className="text-xs font-bold text-[#2D1622]">Send Money (Personal)</span>
                  </div>
                  <span className="text-xs font-extrabold text-[#E2136E]">৳99</span>
                </div>

                <p className="text-[11px] text-[#7B5868] mb-2.5 leading-relaxed">
                  Send <strong className="text-[#2D1622]">৳99</strong> via bKash to the number below, then enter your
                  WhatsApp, Email &amp; bKash Transaction ID to receive your gift link &amp; secret code on WhatsApp.
                </p>

                <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-pink-200 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#7B5868]">bKash Number</div>
                    <div className="text-lg font-extrabold tracking-wider text-[#E2136E]">{BKASH_NUMBER}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyTextSafely(BKASH_NUMBER, `📋 bKash number ${BKASH_NUMBER} copied!`)}
                    className="px-3.5 py-2 rounded-xl bg-[#E2136E] text-white text-xs font-bold active:scale-95 shadow-xs"
                  >
                    📋 Copy Number
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-xs font-bold text-[#2D1622] mb-1">
                    Your WhatsApp number <span style={{ color: theme.accent }}>*</span>
                  </label>
                  <div className="flex items-center bg-white border border-pink-200 focus-within:border-[#D81B60] rounded-2xl overflow-hidden">
                    <span className="px-3 py-3 bg-pink-50/70 text-xs font-bold text-[#2D1622] border-r border-pink-100">
                      +880
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={checkoutWhatsapp}
                      onChange={(e) => setCheckoutWhatsapp(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="flex-1 px-3 py-3 text-sm font-medium outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-[#7B5868] mt-1">
                    💬 Your secret link &amp; PIN code will be sent directly to this WhatsApp.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D1622] mb-1">
                    Email address <span style={{ color: theme.accent }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={checkoutEmail}
                    onChange={(e) => setCheckoutEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-pink-200 focus:border-[#D81B60] rounded-2xl px-3.5 py-3 text-sm font-medium outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D1622] mb-1">
                    bKash Transaction ID (TrxID) <span style={{ color: theme.accent }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={checkoutTrxId}
                    onChange={(e) => setCheckoutTrxId(e.target.value.toUpperCase())}
                    placeholder="e.g. BHG74K92LP"
                    className="w-full bg-white border-2 border-[#E2136E]/40 focus:border-[#E2136E] rounded-2xl px-3.5 py-3 text-sm font-bold uppercase tracking-wider outline-none"
                  />
                </div>

                <label className="flex items-center gap-3 bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkoutSendWhatsapp}
                    onChange={(e) => setCheckoutSendWhatsapp(e.target.checked)}
                    className="w-5 h-5 accent-emerald-600 rounded"
                  />
                  <div>
                    <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600 text-white mb-0.5">
                      Recommended
                    </span>
                    <div className="text-xs font-bold text-[#2D1622]">
                      Send my OurMoments gift link &amp; code on WhatsApp
                    </div>
                  </div>
                </label>
              </div>

              <div className="mb-4">
                <p className="text-[11px] font-bold text-[#7B5868] mb-2">From our customers</p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#111B21] text-white rounded-xl p-2 text-[9px] leading-tight">
                    <div className="bg-[#005C4B] rounded-lg p-1.5 mb-1">
                      “Bro she literally cried when the door opened 😭❤️”
                    </div>
                    <div className="text-gray-400 text-right">11:42 PM ✓✓</div>
                  </div>
                  <div className="bg-[#111B21] text-white rounded-xl p-2 text-[9px] leading-tight">
                    <div className="bg-[#005C4B] rounded-lg p-1.5 mb-1">
                      “Best anniversary surprise ever! Worth every taka ✨”
                    </div>
                    <div className="text-gray-400 text-right">9:18 PM ✓✓</div>
                  </div>
                  <div className="bg-[#111B21] text-white rounded-xl p-2 text-[9px] leading-tight">
                    <div className="bg-[#005C4B] rounded-lg p-1.5 mb-1">
                      “The puzzle + voice note got her speechless 🥰”
                    </div>
                    <div className="text-gray-400 text-right">10:05 PM ✓✓</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={submitBkashCheckout}
                style={primaryBtnStyle}
                className="text-white rounded-2xl font-bold w-full py-4 text-base flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <span>Pay ৳99 &amp; send to {her} →</span>
              </button>
              <p className="text-center text-[10px] text-[#7B5868] mt-2">
                🔒 Secure bKash verification · Instant WhatsApp code · Live 90 days
              </p>
            </div>
          </div>
        )}

        {/* PHASE 5: CONFIRMED */}
        {phase === 'confirmed' && (() => {
          const shareUrl = buildShareableUrl();
          const waClean = checkoutWhatsapp.replace(/\D/g, '').replace(/^0/, '880');
          const waMessage = encodeURIComponent(
            `💕 *OurMoments — Museum for ${herName}*\n\n` +
              `✅ bKash Payment Verified (TrxID: ${checkoutTrxId})\n` +
              `🔐 Secret Unlock PIN: *${pinCode}*\n` +
              `🎟️ Gift Code: *${giftCode}*\n\n` +
              `Open your private museum here:\n${shareUrl}`
          );

          return (
            <div className="flex-1 flex flex-col justify-between p-5 text-center overflow-y-auto gf-screen-enter">
              <div className="pt-3">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 text-3xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                  ✓
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  Payment Submitted · Code Dispatched
                </span>
                <h1 className="font-['Fraunces',Georgia,serif] text-2xl font-bold text-[#2D1622] mt-2">
                  Your Museum for <span style={{ color: theme.accent }}>{her}</span> is Live!
                </h1>
                <p className="text-xs text-[#7B5868] mt-1">
                  We&apos;ve logged your bKash payment to <strong>{BKASH_NUMBER}</strong> and queued the secret link
                  &amp; code to your WhatsApp (<strong>+880 {checkoutWhatsapp}</strong>) and Email (
                  <strong>{checkoutEmail}</strong>).
                </p>
              </div>

              <div className="bg-white rounded-3xl p-4 border border-pink-100 shadow-md text-left my-4 space-y-2.5">
                <div className="flex justify-between text-xs border-b border-pink-50 pb-2">
                  <span className="text-[#7B5868]">bKash Paid To:</span>
                  <span className="font-bold text-[#E2136E]">{BKASH_NUMBER} (৳99)</span>
                </div>
                <div className="flex justify-between text-xs border-b border-pink-50 pb-2">
                  <span className="text-[#7B5868]">Transaction ID:</span>
                  <span className="font-bold text-[#2D1622]">{checkoutTrxId}</span>
                </div>
                <div className="flex justify-between text-xs border-b border-pink-50 pb-2">
                  <span className="text-[#7B5868]">Secret Unlock PIN:</span>
                  <span className="font-extrabold tracking-widest" style={{ color: theme.accent }}>
                    {pinCode}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#7B5868]">Gift Access Code:</span>
                  <span className="font-bold text-emerald-700">{giftCode}</span>
                </div>

                <div className="pt-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#7B5868] mb-1">
                    Private Shareable Link
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="w-full bg-[#FFF7F9] border border-pink-100 rounded-xl px-3 py-2 text-[11px] text-gray-600 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={confirmedWaUrl || `https://wa.me/8801799615706?text=${waMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-2xl bg-[#25D366] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md no-underline"
                >
                  <span>📲 Send All Details &amp; Photos on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    copyTextSafely(
                      confirmedOrderText || `OurMoments for ${herName} 💕\nSecret PIN: ${pinCode}\nCode: ${giftCode}`,
                      '📋 Full order details copied!'
                    )
                  }
                  style={primaryBtnStyle}
                  className="text-white rounded-2xl font-bold w-full py-3.5 text-sm active:scale-[0.98] transition cursor-pointer"
                >
                  📋 Copy Full Order Details
                </button>

                <button
                  type="button"
                  onClick={startRecipientExperience}
                  className="w-full py-3 rounded-2xl bg-white border border-pink-200 text-xs font-bold cursor-pointer"
                  style={{ color: theme.accent }}
                >
                  👀 Preview Gift Again
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default Girlfriend;
