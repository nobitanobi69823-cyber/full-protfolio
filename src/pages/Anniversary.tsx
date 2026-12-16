import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend } from '../utils/whatsappOrder';
import anniversaryCardImg from '../assets/images/anniversary_gift_card_1797317268496.jpg';

interface AnniversaryProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type ScreenMode = 'splash' | 'builder' | 'wrapping' | 'pin_lock' | 'preview' | 'checkout';

interface MemoryPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  dateLabel: string;
}

interface ThenNowData {
  oldPhoto: string;
  recentPhoto: string;
  oldDate: string;
  recentDate: string;
  oldCaption: string;
  recentCaption: string;
}

interface VoiceNoteData {
  audioDataUrl: string;
  durationSec: number;
}

interface ConfirmedOrder {
  id: string;
  partnerName: string;
  senderName: string;
  toBkashNumber: string;
  senderBkashNumber: string;
  txnId: string;
  amount: number;
  pin: string;
  createdAt: string;
  waUrl?: string;
  fullText?: string;
}

interface SparkleItem {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  char: string;
}

interface SavedGiftPayload {
  partnerName: string;
  senderName: string;
  firstMessage: string;
  anniversaryDate: string;
  firstMetDate: string;
  photos: MemoryPhoto[];
  thenNow: ThenNowData;
  reasons: string[];
  letter: string;
  voiceNote: VoiceNoteData;
  promises: string[];
  pinLength: 4 | 6;
  pin: string;
  pinHint: string;
  soundEnabled: boolean;
}

const STORAGE_KEY = 'ourmoments_anniversary_gift_v1';
const ORDERS_KEY = 'ourmoments_bkash_orders_v1';
const BKASH_NUMBER = '01799615706';
const GIFT_PRICE_BDT = 99;

const PRESET_REASONS = [
  'The way you laugh with your whole heart',
  'You feel like home',
  'You choose me on the hard days too',
  'The whole world is softer with you in it',
  'Your hand always finds mine',
  'You make an ordinary Tuesday feel special',
];

const LETTER_STARTERS = [
  "Another year with you, and I'd choose you again...",
  'The day we met, I never imagined...',
  'My favourite place in the world is beside you...',
];

const PRESET_PROMISES = [
  'I will still plan our dates',
  'Chai in bed, every Sunday',
  'One new city every year',
  'No phones at dinner',
  'I will choose you on the hard days too',
  'I will listen before I fix',
  'I will say sorry first',
  'Our anniversary is always a day off',
];

const WRAPPING_STEPS = [
  'Winding up your time-together counter',
  'Laying out memories',
  'Lining up then and now',
  'Filling hearts with your words',
  'Marking your letter by hand',
  'Tucking your voice under the letter',
  'Tying the bow',
];

const DEFAULT_DATA: SavedGiftPayload = {
  partnerName: 'Nusrat',
  senderName: 'Rahul',
  firstMessage: '',
  anniversaryDate: '2018-12-15',
  firstMetDate: '2026-12-17',
  photos: [
    {
      id: 'default-1',
      dataUrl: anniversaryCardImg,
      caption: 'Every year with you ♥',
      dateLabel: 'Anniversary',
    },
  ],
  thenNow: {
    oldPhoto: '',
    recentPhoto: '',
    oldDate: 'March 2021',
    recentDate: 'Today',
    oldCaption: 'Our first trip',
    recentCaption: 'Still us',
  },
  reasons: [
    'The way you laugh with your whole heart',
    'You feel like home',
    'You choose me on the hard days too',
    'The whole world is softer with you in it',
    'Your hand always finds mine',
  ],
  letter: "Another year with you, and I'd choose you again...",
  voiceNote: { audioDataUrl: '', durationSec: 0 },
  promises: [],
  pinLength: 4,
  pin: '1234',
  pinHint: 'When we first meet',
  soundEnabled: true,
};

function createFallbackSvgUrl(label: string, bgStart = '#F6DCE2', bgEnd = '#EEDADF', fg = '#7A2E3F'): string {
  const safe = label.replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="0 0 440 440"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgStart}"/><stop offset="100%" stop-color="${bgEnd}"/></linearGradient></defs><rect width="440" height="440" fill="url(#g)"/><circle cx="220" cy="185" r="52" fill="${fg}" fill-opacity="0.12"/><text x="220" y="200" font-size="44" text-anchor="middle" fill="${fg}">♥</text><text x="220" y="268" font-family="Georgia, serif" font-size="26" font-weight="bold" text-anchor="middle" fill="${fg}">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function getAnniversaryStats(annivStr: string, metStr: string) {
  const start = new Date(`${annivStr}T00:00:00`);
  const validStart = Number.isNaN(start.getTime()) ? new Date('2018-12-15T00:00:00') : start;
  const now = new Date();

  const diffMs = Math.max(0, now.getTime() - validStart.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  const weekends = Math.floor(totalDays / 7);

  let years = now.getFullYear() - validStart.getFullYear();
  let months = now.getMonth() - validStart.getMonth();
  let days = now.getDate() - validStart.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  years = Math.max(0, years);
  months = Math.max(0, months);
  days = Math.max(0, days);

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  let nextAnniv = new Date(now.getFullYear(), validStart.getMonth(), validStart.getDate());
  if (nextAnniv < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    nextAnniv = new Date(now.getFullYear() + 1, validStart.getMonth(), validStart.getDate());
  }
  const daysUntilNext = Math.max(
    0,
    Math.ceil(
      (nextAnniv.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000
    )
  );

  const nthNumber = Math.max(1, years + 1);
  const ordinal = getOrdinal(nthNumber);
  const nextOrdinal = getOrdinal(nthNumber + 1);

  const formattedDate = validStart.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  let formattedMetDate = '';
  if (metStr) {
    const m = new Date(`${metStr}T00:00:00`);
    if (!Number.isNaN(m.getTime())) {
      formattedMetDate = m.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  }

  return {
    years,
    months,
    days,
    hours,
    minutes,
    seconds,
    weekends,
    totalDays,
    daysUntilNext,
    nthNumber,
    ordinal,
    nextOrdinal,
    formattedDate,
    formattedMetDate,
  };
}

function formatSec(sec = 0): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

function readImageCompressed(file: File, maxDim = 850, quality = 0.76): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid JPG or PNG image.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = typeof e.target?.result === 'string' ? e.target.result : '';
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not load image file.'));
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadSavedData(): SavedGiftPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as Partial<SavedGiftPayload>;
    return {
      ...DEFAULT_DATA,
      ...parsed,
      photos: parsed.photos && parsed.photos.length > 0 ? parsed.photos : DEFAULT_DATA.photos,
      thenNow: { ...DEFAULT_DATA.thenNow, ...(parsed.thenNow || {}) },
      voiceNote: { ...DEFAULT_DATA.voiceNote, ...(parsed.voiceNote || {}) },
      pinLength: parsed.pinLength === 6 ? 6 : 4,
    };
  } catch {
    return DEFAULT_DATA;
  }
}

function loadSavedOrders(): ConfirmedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as ConfirmedOrder[]) : [];
  } catch {
    return [];
  }
}

export default function Anniversary({ onNavigate, initialName }: AnniversaryProps) {
  const initialData = useMemo(() => loadSavedData(), []);

  // Core navigation state
  const [screen, setScreen] = useState<ScreenMode>('splash');
  const [builderStep, setBuilderStep] = useState<number>(1);
  const [previewScene, setPreviewScene] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialData.soundEnabled);

  // Gift content state
  const [partnerName, setPartnerName] = useState(initialName || initialData.partnerName);
  const [senderName, setSenderName] = useState(initialData.senderName);
  const [firstMessage, setFirstMessage] = useState(initialData.firstMessage);
  const [anniversaryDate, setAnniversaryDate] = useState(initialData.anniversaryDate);
  const [firstMetDate, setFirstMetDate] = useState(initialData.firstMetDate);
  const [photos, setPhotos] = useState<MemoryPhoto[]>(initialData.photos);
  const [thenNow, setThenNow] = useState<ThenNowData>(initialData.thenNow);
  const [reasons, setReasons] = useState<string[]>(initialData.reasons);
  const [letter, setLetter] = useState(initialData.letter);
  const [voiceNote, setVoiceNote] = useState<VoiceNoteData>(initialData.voiceNote);
  const [promises, setPromises] = useState<string[]>(initialData.promises);
  const [customPromiseInput, setCustomPromiseInput] = useState('');
  const [pinLength, setPinLength] = useState<4 | 6>(initialData.pinLength);
  const [pin, setPin] = useState(initialData.pin);
  const [pinHint, setPinHint] = useState(initialData.pinHint);
  const [hidePinInBuilder, setHidePinInBuilder] = useState(false);

  // Wrapping & Lock screen state
  const [wrappingCompletedCount, setWrappingCompletedCount] = useState(0);
  const [lockEnteredDigits, setLockEnteredDigits] = useState<string[]>([]);
  const [lockErrorShake, setLockErrorShake] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingElapsedSec, setRecordingElapsedSec] = useState(0);
  const [micErrorMessage, setMicErrorMessage] = useState('');

  // Preview interactive scene states
  const [sparkles, setSparkles] = useState<SparkleItem[]>([]);
  const [bowShotFired, setBowShotFired] = useState(false);
  const [liveTick, setLiveTick] = useState(0);
  const [polaroidIdx, setPolaroidIdx] = useState(0);
  const [polaroidDragX, setPolaroidDragX] = useState(0);
  const [splitPercent, setSplitPercent] = useState(52);
  const [puzzleTiles, setPuzzleTiles] = useState<number[]>([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const [selectedPuzzleIdx, setSelectedPuzzleIdx] = useState<number | null>(null);
  const [puzzlePeekActive, setPuzzlePeekActive] = useState(false);
  const [poppedBalloons, setPoppedBalloons] = useState<number[]>([]);
  const [redrawCounter, setRedrawCounter] = useState(0);
  const [isPlayingVoiceNote, setIsPlayingVoiceNote] = useState(false);
  const [voiceCurrentTime, setVoiceCurrentTime] = useState(0);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [foreverMeter, setForeverMeter] = useState(0);
  const [foreverNoted, setForeverNoted] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [tiltState, setTiltState] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 });

  // Checkout state
  const [senderBkashNumber, setSenderBkashNumber] = useState('');
  const [txnId, setTxnId] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [sendWhatsappLink, setSendWhatsappLink] = useState(false);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [savedOrders, setSavedOrders] = useState<ConfirmedOrder[]>(() => loadSavedOrders());

  // Toast
  const [toast, setToast] = useState<{ msg: string; variant: 'info' | 'success' | 'error' } | null>(null);

  // Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientTimerRef = useRef<number | null>(null);
  const ambientStepRef = useRef(0);
  const soundEnabledRef = useRef(soundEnabled);
  const screenRef = useRef(screen);
  const toastTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  const recordingSecRef = useRef(0);
  const builderPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const lockPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const polaroidStartXRef = useRef<number | null>(null);
  const isDraggingSplitRef = useRef(false);
  const thenNowStageRef = useRef<HTMLDivElement | null>(null);
  const previewVoiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const keepsakeCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  const showToast = useCallback((msg: string, variant: 'info' | 'success' | 'error' = 'info') => {
    setToast({ msg, variant });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  // Persist builder content cleanly to localStorage
  useEffect(() => {
    try {
      const payload: SavedGiftPayload = {
        partnerName,
        senderName,
        firstMessage,
        anniversaryDate,
        firstMetDate,
        photos,
        thenNow,
        reasons,
        letter,
        voiceNote,
        promises,
        pinLength,
        pin,
        pinHint,
        soundEnabled,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      showToast('Storage full: some large media could not be saved locally.', 'error');
    }
  }, [
    partnerName,
    senderName,
    firstMessage,
    anniversaryDate,
    firstMetDate,
    photos,
    thenNow,
    reasons,
    letter,
    voiceNote,
    promises,
    pinLength,
    pin,
    pinHint,
    soundEnabled,
    showToast,
  ]);

  // Web Audio Engine
  const ensureAudioCtx = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback(
    (freq = 523.25, duration = 0.25, type: OscillatorType = 'sine', gainVal = 0.06, delay = 0) => {
      if (!soundEnabledRef.current) return;
      const c = ensureAudioCtx();
      if (!c) return;
      try {
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.03);
      } catch {
        // Ignore browser audio lock
      }
    },
    [ensureAudioCtx]
  );

  const playTap = useCallback(() => playTone(587.33, 0.11, 'sine', 0.045, 0), [playTone]);
  const playStepAdvance = useCallback(() => {
    playTone(523.25, 0.18, 'triangle', 0.05, 0);
    playTone(659.25, 0.22, 'triangle', 0.045, 0.07);
  }, [playTone]);

  const playPop = useCallback(() => {
    if (!soundEnabledRef.current) return;
    const c = ensureAudioCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Ignore
    }
  }, [ensureAudioCtx]);

  const playUnlockChord = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => playTone(n, 0.7, 'sine', 0.055, idx * 0.09));
  }, [playTone]);

  const stopAmbient = useCallback(() => {
    if (ambientTimerRef.current) {
      window.clearInterval(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }
  }, []);

  useOccasionMusic('anniversary', screen === 'pin_lock' || screen === 'preview', soundEnabled);

  const startAmbient = useCallback(() => {
    unlockOccasionAudio();
  }, []);

  // Splash auto-advance & cleanup
  useEffect(() => {
    const splashTimer = window.setTimeout(() => {
      setScreen((curr) => (curr === 'splash' ? 'builder' : curr));
    }, 1750);

    return () => {
      window.clearTimeout(splashTimer);
      stopAmbient();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopAmbient]);

  // Live ticking counter for Scene 6
  useEffect(() => {
    if (screen !== 'preview' || previewScene !== 6) return;
    const id = window.setInterval(() => {
      setLiveTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, previewScene]);

  // Wrapping progress sequence
  useEffect(() => {
    if (screen !== 'wrapping') return;
    setWrappingCompletedCount(0);
    let count = 0;
    const id = window.setInterval(() => {
      count += 1;
      setWrappingCompletedCount(count);
      playTone(440 + count * 55, 0.16, 'sine', 0.04);
      if (count >= WRAPPING_STEPS.length) {
        window.clearInterval(id);
        window.setTimeout(() => {
          setLockEnteredDigits([]);
          setLockErrorShake(false);
          setScreen('pin_lock');
        }, 420);
      }
    }, 420);
    return () => window.clearInterval(id);
  }, [screen, playTone]);

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) {
      ensureAudioCtx();
      startAmbient();
      playTone(659.25, 0.2, 'sine', 0.05);
      showToast('Sound enabled');
    } else {
      stopAmbient();
      showToast('Sound muted');
    }
  };

  const stopPreviewVoicePlayback = useCallback(() => {
    if (previewVoiceAudioRef.current) {
      try {
        previewVoiceAudioRef.current.pause();
      } catch {
        // Ignore
      }
    }
    setIsPlayingVoiceNote(false);
    setVoiceCurrentTime(0);
  }, []);

  const safePartner = partnerName.trim() || 'Nusrat';
  const safeSender = senderName.trim() || 'Rahul';
  const stats = useMemo(
    () => getAnniversaryStats(anniversaryDate, firstMetDate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [anniversaryDate, firstMetDate, liveTick]
  );

  // Fallback offline images
  const fallbackMemoryImg = useMemo(() => createFallbackSvgUrl('Our Memory', '#F4E4E7', '#EAD0D5', '#7A2E3F'), []);
  const fallbackThenImg = useMemo(() => createFallbackSvgUrl('Then', '#E9D5D2', '#DFC6C2', '#5E3A40'), []);
  const fallbackNowImg = useMemo(() => createFallbackSvgUrl('Now', '#F3E2D8', '#EAD2C7', '#7A2E3F'), []);

  // Copy helper
  const copyText = (text: string, successMsg: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg, 'success'),
        () => showToast('Could not copy automatically. Please copy manually.', 'error')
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
      showToast(successMsg, 'success');
    } catch {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
    document.body.removeChild(temp);
  };

  // Builder navigation
  const goToBuilderStep = (step: number) => {
    playTap();
    setScreen('builder');
    setBuilderStep(Math.min(8, Math.max(1, step)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterPreviewScene = useCallback(
    (sceneIdx: number) => {
      stopPreviewVoicePlayback();
      const clamped = Math.max(0, Math.min(12, sceneIdx));
      setScreen('preview');
      setPreviewScene(clamped);
      setBowShotFired(false);
      if (clamped === 9) {
        const shuffled = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
        setPuzzleTiles(shuffled.every((v, i) => v === i) ? [2, 1, 0, 4, 3, 5, 7, 6, 8] : shuffled);
        setSelectedPuzzleIdx(null);
        setPuzzlePeekActive(false);
      }
      if (clamped === 10) {
        setPoppedBalloons([]);
      }
      if (clamped === 12) {
        setForeverMeter(0);
        setForeverNoted(false);
        setShowFireworks(false);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [stopPreviewVoicePlayback]
  );

  const nextPreviewScene = () => {
    playStepAdvance();
    enterPreviewScene(previewScene + 1);
  };

  const backFromPreview = () => {
    stopPreviewVoicePlayback();
    if (previewScene > 0) {
      enterPreviewScene(previewScene - 1);
    } else {
      setScreen('pin_lock');
    }
  };

  // Media handlers
  const handleMemoryPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const remaining = 8 - photos.length;
    if (remaining <= 0) {
      showToast('Maximum 8 memory photos allowed.', 'error');
      return;
    }
    const toProcess = files.slice(0, remaining);
    const added: MemoryPhoto[] = [];
    for (const file of toProcess) {
      try {
        const dataUrl = await readImageCompressed(file, 850, 0.76);
        added.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          dataUrl,
          caption: '',
          dateLabel: '',
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load image', 'error');
      }
    }
    if (added.length) {
      setPhotos((prev) => [...prev, ...added]);
      showToast(`Added ${added.length} photo(s).`, 'success');
    }
  };

  const handleThenNowUpload = async (key: 'oldPhoto' | 'recentPhoto', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageCompressed(file, 850, 0.76);
      setThenNow((prev) => ({ ...prev, [key]: dataUrl }));
      showToast('Then & Now photo updated!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load image', 'error');
    }
  };

  // Voice recording handlers
  const stopVoiceRecording = useCallback(() => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const startVoiceRecording = async () => {
    setMicErrorMessage('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicErrorMessage('Microphone API is not supported in this browser.');
      return;
    }
    try {
      ensureAudioCtx();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const finalSec = Math.max(1, recordingSecRef.current);
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          setVoiceNote({ audioDataUrl: dataUrl, durationSec: finalSec });
          showToast(`Voice note saved (${formatSec(finalSec)})!`, 'success');
        };
        reader.readAsDataURL(blob);
      };

      recordingSecRef.current = 0;
      setRecordingElapsedSec(0);
      setIsRecording(true);
      mr.start(250);

      recordingTimerRef.current = window.setInterval(() => {
        recordingSecRef.current += 1;
        setRecordingElapsedSec(recordingSecRef.current);
        if (recordingSecRef.current >= 45) {
          stopVoiceRecording();
        }
      }, 1000);
    } catch (err) {
      setIsRecording(false);
      if (recordingTimerRef.current) {
        window.clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      const isDenied = err instanceof DOMException && err.name === 'NotAllowedError';
      setMicErrorMessage(
        isDenied
          ? 'Microphone permission was blocked. Please allow mic access or skip the voice note.'
          : 'Unable to access microphone right now. You can still skip or continue.'
      );
    }
  };

  const deleteVoiceNote = () => {
    stopPreviewVoicePlayback();
    setVoiceNote({ audioDataUrl: '', durationSec: 0 });
    showToast('Voice note removed.');
  };

  // Reasons & Promises handlers
  const togglePresetReason = (spark: string) => {
    playTap();
    setReasons((prev) => {
      const idx = prev.findIndex((r) => r.trim().toLowerCase() === spark.toLowerCase());
      if (idx >= 0) return prev.filter((_, i) => i !== idx);
      const emptyIdx = prev.findIndex((r) => !r.trim());
      if (emptyIdx >= 0) return prev.map((r, i) => (i === emptyIdx ? spark : r));
      if (prev.length < 5) return [...prev, spark];
      showToast('You can add up to 5 reasons. Remove one to add another.', 'error');
      return prev;
    });
  };

  const applyLetterStarter = (starter: string) => {
    playTap();
    setLetter((prev) => {
      const curr = prev.trim();
      if (!curr) return starter;
      if (curr.includes(starter)) return prev;
      return `${curr}\n\n${starter}`;
    });
  };

  const togglePromiseChip = (text: string) => {
    playTap();
    setPromises((prev) => {
      if (prev.includes(text)) return prev.filter((item) => item !== text);
      if (prev.length >= 5) {
        showToast('You can pick up to 5 promises.', 'error');
        return prev;
      }
      return [...prev, text];
    });
  };

  const addCustomPromise = () => {
    const val = customPromiseInput.trim();
    if (!val) return;
    if (promises.length >= 5) {
      showToast('You already picked 5 promises. Remove one to add another.', 'error');
      return;
    }
    if (!promises.includes(val)) {
      setPromises((prev) => [...prev, val]);
      setCustomPromiseInput('');
      playTap();
    }
  };

  // PIN handlers
  const handleBuilderPinInput = (idx: number, rawVal: string) => {
    const digit = rawVal.replace(/\D/g, '').slice(-1);
    const arr = Array.from({ length: pinLength }, (_, i) => pin[i] || '');
    arr[idx] = digit;
    setPin(arr.join(''));
    playTap();
    if (digit && idx < pinLength - 1) {
      window.setTimeout(() => builderPinRefs.current[idx + 1]?.focus(), 15);
    }
  };

  const startWrappingSequence = () => {
    const cleanPin = pin.replace(/\D/g, '');
    if (cleanPin.length < pinLength) {
      const fallback = '123456'.slice(0, pinLength);
      setPin(fallback);
      showToast(`Default PIN set to ${fallback} so you can test the preview right away.`);
    }
    playStepAdvance();
    setScreen('wrapping');
  };

  const handleLockPinInput = (idx: number, val: string) => {
    setLockErrorShake(false);
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = Array.from({ length: pinLength }, (_, i) => (i === idx ? digit : lockEnteredDigits[i] || ''));
    setLockEnteredDigits(next);
    playTap();
    if (digit && idx < pinLength - 1) {
      window.setTimeout(() => lockPinRefs.current[idx + 1]?.focus(), 15);
    }
  };

  const verifyLockPinAndOpen = () => {
    const entered = lockEnteredDigits.join('');
    const expected = (pin || '1234').slice(0, pinLength);
    if (entered !== expected) {
      setLockErrorShake(true);
      playTone(220, 0.25, 'sawtooth', 0.05);
      showToast(`Incorrect PIN. Expected ${pinLength} digits (hint: ${expected}).`, 'error');
      return;
    }
    setLockErrorShake(false);
    playUnlockChord();
    startAmbient();
    enterPreviewScene(0);
  };

  // Interactive Scene helpers
  const spawnTapSparkle = (e: React.MouseEvent<HTMLDivElement>) => {
    playTone(780 + Math.random() * 260, 0.16, 'sine', 0.04);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const batchId = Date.now();
    const items: SparkleItem[] = Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const dist = 28 + Math.random() * 24;
      return {
        id: batchId + i,
        x,
        y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        char: i % 2 === 0 ? '✦' : '♥',
      };
    });
    setSparkles((prev) => [...prev, ...items]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id < batchId || s.id >= batchId + 8));
    }, 550);
  };

  const shootCupidArrow = () => {
    if (bowShotFired) return;
    setBowShotFired(true);
    playPop();
    window.setTimeout(() => playUnlockChord(), 240);
    window.setTimeout(() => {
      setBowShotFired(false);
      nextPreviewScene();
    }, 1050);
  };

  const updateSplitFromClientX = (clientX: number) => {
    if (!thenNowStageRef.current) return;
    const rect = thenNowStageRef.current.getBoundingClientRect();
    const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
    setSplitPercent(pct);
  };

  const handlePuzzleTileTap = (idx: number) => {
    playTap();
    if (selectedPuzzleIdx === null) {
      setSelectedPuzzleIdx(idx);
      return;
    }
    if (selectedPuzzleIdx === idx) {
      setSelectedPuzzleIdx(null);
      return;
    }
    setPuzzleTiles((prev) => {
      const next = [...prev];
      const temp = next[selectedPuzzleIdx];
      next[selectedPuzzleIdx] = next[idx];
      next[idx] = temp;
      if (next.every((v, i) => v === i)) {
        playUnlockChord();
        showToast('You put our memory back together!', 'success');
      }
      return next;
    });
    setSelectedPuzzleIdx(null);
  };

  const handleKeepsakeTilt = (clientX: number, clientY: number) => {
    if (!keepsakeCardRef.current) return;
    const rect = keepsakeCardRef.current.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;
    setTiltState({
      sx: Math.max(0, Math.min(100, px)),
      sy: Math.max(0, Math.min(100, py)),
      ry: ((px - 50) / 50) * 10,
      rx: -((py - 50) / 50) * 10,
    });
  };

  const confirmBkashOrder = () => {
    const senderNum = senderBkashNumber.trim();
    const cleanTxn = txnId.trim().toUpperCase();
    if (!senderNum || senderNum.length < 10) {
      showToast('Please enter the bKash number you sent money from.', 'error');
      return;
    }
    if (!cleanTxn || cleanTxn.length < 4) {
      showToast('Please enter a valid bKash Transaction ID (TxnID).', 'error');
      return;
    }

    const reasonsList = reasons.map((r, i) => `  ${i + 1}. ${r}`).join('\n');
    const promisesList = promises.map((p, i) => `  ${i + 1}. ${p}`).join('\n');
    const photoList = photos
      .map((p, i) => `  ${i + 1}. ${p.caption || `Memory ${i + 1}`}`)
      .join('\n');

    const fullText =
      `💞 *NEW ANNIVERSARY GIFT ORDER*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💕 *For:* ${safePartner}\n` +
      `💝 *From:* ${safeSender}\n` +
      `📅 *First Met:* ${firstMetDate || 'Not set'}\n` +
      `🥂 *Anniversary Date:* ${anniversaryDate || 'Not set'}\n` +
      `💬 *First Message:* ${firstMessage || 'None'}\n\n` +
      `💖 *Reasons (${reasons.length}):*\n${reasonsList}\n\n` +
      `💌 *Anniversary Letter:*\n${letter}\n\n` +
      `🤝 *Promises (${promises.length}):*\n${promisesList}\n\n` +
      `📸 *Photos Selected (${photos.length}):*\n${photoList}\n` +
      `🔄 *Then & Now Captions:* ${thenNow.oldCaption} → ${thenNow.recentCaption}\n_(Please send your chosen photos right here in WhatsApp too!)_\n\n` +
      `🎙️ *Voice Note Included:* ${voiceNote.audioDataUrl ? `Yes (${voiceNote.durationSec}s)` : 'No'}\n` +
      `🔐 *Unlock PIN:* ${pin || '1234'}\n` +
      `💡 *PIN Hint:* ${pinHint || 'None'}\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💰 *Amount:* ৳${GIFT_PRICE_BDT} (bKash)\n` +
      `📱 *Sender bKash No:* ${senderNum}\n` +
      `🧾 *bKash TrxID:* ${cleanTxn}\n` +
      (whatsappNumber.trim() ? `💬 *Customer WhatsApp:* ${whatsappNumber.trim()}\n` : '') +
      (email.trim() ? `📧 *Email:* ${email.trim()}\n` : '');

    const waUrl = triggerWhatsAppSend(fullText);

    const orderRecord: ConfirmedOrder = {
      id: `ORD_${Date.now().toString(36).toUpperCase()}`,
      partnerName: safePartner,
      senderName: safeSender,
      toBkashNumber: BKASH_NUMBER,
      senderBkashNumber: senderNum,
      txnId: cleanTxn,
      amount: GIFT_PRICE_BDT,
      pin: pin || '1234',
      createdAt: new Date().toLocaleString(),
      waUrl,
      fullText,
    };
    setTxnId(cleanTxn);
    setLastConfirmedOrder(orderRecord);
    setSavedOrders((prev) => {
      const updated = [orderRecord, ...prev].slice(0, 20);
      try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
    playUnlockChord();
    showToast(`Opening WhatsApp with complete details! TxnID: ${cleanTxn}`, 'success');
  };

  // Top header renderer
  const renderTopBar = ({
    showBack,
    onBack,
    centerBadge,
    showCheckoutShortcut,
  }: {
    showBack: boolean;
    onBack?: () => void;
    centerBadge: React.ReactNode;
    showCheckoutShortcut: boolean;
  }) => (
    <header className="sticky top-0 z-40 px-4 py-3 bg-[#FAF4F1]/90 backdrop-blur-md border-b border-[#EEDADF] flex items-center justify-between">
      <div className="flex items-center gap-2 min-w-[74px]">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EEDADF] text-[#221A1D] text-xs font-semibold shadow-2xs hover:bg-[#FDF7F5] active:scale-95 transition cursor-pointer"
          >
            <span>←</span>
            <span>Back</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/80 border border-[#EEDADF] text-[#7A2E3F] text-xs font-bold hover:bg-white transition cursor-pointer"
          >
            <span>←</span>
            <span>Back</span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-center">{centerBadge}</div>

      <div className="flex items-center justify-end gap-1.5 min-w-[74px]">
        {showCheckoutShortcut && (
          <button
            type="button"
            onClick={() => {
              stopPreviewVoicePlayback();
              playStepAdvance();
              setScreen('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            title="bKash Checkout"
            className="px-2.5 py-1.5 rounded-full bg-[#FCE8F1] border border-[#F5B8D2] text-[#E2136E] text-[11px] font-bold hover:bg-[#FAD6E6] active:scale-95 transition cursor-pointer"
          >
            bKash
          </button>
        )}
        <button
          type="button"
          onClick={toggleSound}
          aria-label="Toggle Sound"
          className="w-9 h-9 rounded-full bg-white border border-[#EEDADF] text-[#221A1D] flex items-center justify-center shadow-2xs hover:bg-[#FDF7F5] active:scale-95 transition cursor-pointer"
        >
          {soundEnabled ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );

  // Derived preview data
  const activeReasons = reasons.filter((r) => r.trim().length > 0);
  const balloonReasons = activeReasons.length > 0 ? activeReasons : PRESET_REASONS.slice(0, 5);
  const deck =
    photos.length > 0
      ? photos
      : [
          {
            id: 'fallback',
            dataUrl: fallbackMemoryImg,
            caption: 'Add photos in Step 03/07 to see your full deck',
            dateLabel: stats.formattedDate,
          },
        ];
  const currentPolaroid = deck[((polaroidIdx % deck.length) + deck.length) % deck.length];
  const puzzleSourceImg =
    photos[0]?.dataUrl || thenNow.recentPhoto || thenNow.oldPhoto || fallbackMemoryImg;
  const isPuzzleSolved = puzzleTiles.every((val, idx) => val === idx);
  const customPromisesList = promises.filter((p) => !PRESET_PROMISES.includes(p));

  const heartDots = useMemo(() => {
    const arr: { cx: string; cy: string; r: string; color: string }[] = [];
    const total = 240;
    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const r = 0.25 + ((i * 37) % 100) / 135;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const cx = (150 + hx * 6.2 * r).toFixed(1);
      const cy = (115 + hy * 6.2 * r).toFixed(1);
      const rad = (1.4 + (i % 3) * 0.7).toFixed(1);
      const color = i % 3 === 0 ? '#8B2635' : i % 3 === 1 ? '#C85A6B' : '#D4AF37';
      arr.push({ cx, cy, r: rad, color });
    }
    return arr;
  }, []);

  const treeLeaves = useMemo(() => {
    const arr: { d: string; fill: string }[] = [];
    const count = 88;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const r = 0.25 + ((i * 29) % 100) / 130;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const lx = 160 + hx * 4.7 * r;
      const ly = 115 + hy * 4.7 * r;
      const fill = i % 3 === 0 ? '#E85D75' : i % 3 === 1 ? '#F4978E' : '#F6BD60';
      const d = `M ${lx.toFixed(1)} ${(ly + 3).toFixed(1)} C ${(lx - 4).toFixed(1)} ${(ly - 2).toFixed(1)}, ${(lx - 7).toFixed(1)} ${(ly + 2).toFixed(1)}, ${lx.toFixed(1)} ${(ly + 8).toFixed(1)} C ${(lx + 7).toFixed(1)} ${(ly + 2).toFixed(1)}, ${(lx + 4).toFixed(1)} ${(ly - 2).toFixed(1)}, ${lx.toFixed(1)} ${(ly + 3).toFixed(1)} Z`;
      arr.push({ d, fill });
    }
    return arr;
  }, []);

  return (
    <div className="min-h-screen bg-[#EFE5E0] text-[#221A1D] font-['Plus_Jakarta_Sans',system-ui,sans-serif]">
      {/* Toast Banner */}
      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[400px] w-[90%] px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-all ${
            toast.variant === 'error'
              ? 'bg-[#6B1D2F] text-white border-[#9B344C]'
              : toast.variant === 'success'
              ? 'bg-[#214E34] text-white border-[#3B7A55]'
              : 'bg-[#221A1D] text-white border-[#49383E]'
          }`}
        >
          <span>{toast.msg}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="opacity-75 hover:opacity-100 text-xs font-bold px-1.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <div className="anniv-shell-bg relative min-h-screen w-full max-w-[460px] mx-auto shadow-[0_24px_70px_rgba(58,22,31,0.14)] flex flex-col">
        {/* 1. SPLASH SCREEN */}
        {screen === 'splash' && (
          <div
            onClick={() => setScreen('builder')}
            className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-[#FAF4F1] select-none cursor-pointer"
          >
            <svg viewBox="0 0 360 110" className="w-full max-w-[330px] h-28 overflow-visible" fill="none">
              <path
                className="anniv-heartbeat-path"
                d="M 10 62 C 65 62, 92 62, 126 62 C 142 62, 148 34, 166 34 C 181 34, 184 52, 184 52 C 184 52, 189 30, 206 30 C 224 30, 232 52, 212 72 C 195 88, 184 94, 184 94 C 184 94, 172 86, 156 70 C 148 62, 138 62, 126 62 M 222 62 C 260 62, 305 62, 350 62"
                stroke="#B92538"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="62" r="2.5" fill="#B92538" opacity="0.6" />
              <circle cx="350" cy="62" r="3" fill="#B92538" />
            </svg>
            <p className="mt-2 font-['Dancing_Script',cursive] text-xl text-[#7A2E3F]/80 tracking-wide">
              {safeSender} &amp; {safePartner}
            </p>
          </div>
        )}

        {/* 2. BUILDER STEPS */}
        {screen === 'builder' && (
          <>
            {renderTopBar({
              showBack: builderStep > 1,
              onBack: () => {
                if (builderStep === 8) goToBuilderStep(7);
                else goToBuilderStep(builderStep - 1);
              },
              centerBadge: (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EEDADF] text-xs font-semibold text-[#221A1D]">
                  <span>💍</span>
                  <span>Anniversary</span>
                </div>
              ),
              showCheckoutShortcut: true,
            })}

            <main className="flex-1 px-5 pt-4 pb-10">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-extrabold tracking-tight text-[#7A2E3F] tabular-nums">
                  {builderStep === 8 ? '08' : `0${builderStep}`}
                </span>
                <span className="text-sm font-semibold text-[#9B858C] tabular-nums">
                  {builderStep === 8 ? '/ 08' : '/ 07'}
                </span>
              </div>

              {/* STEP 01 */}
              {builderStep === 1 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    The two of you
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-6">
                    A private page they&apos;ll open again on every anniversary.
                  </p>

                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs">
                      <label className="block text-xs font-bold text-[#8E3B4E] mb-2">Your partner&apos;s name</label>
                      <input
                        type="text"
                        value={partnerName}
                        placeholder="e.g. Nusrat"
                        onChange={(e) => setPartnerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1]/70 border border-[#EEDADF] text-[#221A1D] font-medium text-sm focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>

                    <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs">
                      <label className="block text-xs font-bold text-[#8E3B4E] mb-2">Your name</label>
                      <input
                        type="text"
                        value={senderName}
                        placeholder="e.g. Rahul"
                        onChange={(e) => setSenderName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1]/70 border border-[#EEDADF] text-[#221A1D] font-medium text-sm focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>

                    <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs">
                      <label className="block text-xs font-bold text-[#8E3B4E] mb-2">
                        The first thing they read{' '}
                        <span className="font-normal text-[#8D7B81]">(inside the heart, optional)</span>
                      </label>
                      <input
                        type="text"
                        value={firstMessage}
                        placeholder="e.g. Five years ago today, I got lucky."
                        onChange={(e) => setFirstMessage(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1]/70 border border-[#EEDADF] text-[#221A1D] text-sm focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>
                  </div>

                  <div className="mt-7 text-center">
                    <p className="font-['Dancing_Script',cursive] text-2xl text-[#8A394C] mb-4">
                      From {safeSender}, for {safePartner}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (!partnerName.trim() || !senderName.trim()) {
                          showToast('Please enter both your name and your partner’s name.', 'error');
                          return;
                        }
                        playStepAdvance();
                        goToBuilderStep(2);
                      }}
                      className={`w-full py-3.5 px-6 rounded-2xl font-bold text-white text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer ${
                        partnerName.trim() && senderName.trim()
                          ? 'bg-[#7A2E3F] hover:bg-[#642332]'
                          : 'bg-[#B98B95]'
                      }`}
                    >
                      <span>Begin</span>
                      <span>→</span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 02 */}
              {builderStep === 2 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    Your special dates
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-6">
                    The anniversary date powers a live counter that keeps ticking, every year after this one.
                  </p>

                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs">
                      <label className="block text-xs font-bold text-[#8E3B4E] mb-2">Your anniversary date</label>
                      <input
                        type="date"
                        value={anniversaryDate}
                        onChange={(e) => setAnniversaryDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1]/70 border border-[#EEDADF] text-[#221A1D] font-medium text-sm focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>

                    <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs">
                      <label className="block text-xs font-bold text-[#8E3B4E] mb-2">
                        The day you first met <span className="font-normal text-[#8D7B81]">(optional)</span>
                      </label>
                      <input
                        type="date"
                        value={firstMetDate}
                        onChange={(e) => setFirstMetDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1]/70 border border-[#EEDADF] text-[#221A1D] font-medium text-sm focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>

                    <div className="rounded-2xl bg-[#F9ECEB] border border-[#ECCFD2] p-5 text-center">
                      <div className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#7A2E3F]">
                        {stats.ordinal} anniversary
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-[#6E5E63] mt-1 tabular-nums">
                        {stats.years} {stats.years === 1 ? 'year' : 'years'} together ·{' '}
                        {stats.totalDays.toLocaleString()} days so far
                      </div>
                    </div>
                  </div>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => {
                        playStepAdvance();
                        goToBuilderStep(3);
                      }}
                      className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue</span>
                      <span>→</span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 03 */}
              {builderStep === 3 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    Add your photos{' '}
                    <span className="font-sans text-lg font-semibold text-[#8D7B81]">(optional)</span>
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-5">
                    Up to 8 memories from your years together. They become a photo deck, and one of them a puzzle.
                  </p>

                  <label className="block cursor-pointer rounded-2xl bg-white border-2 border-dashed border-[#E6C7D0] hover:border-[#7A2E3F] p-5 text-center transition mb-4">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleMemoryPhotosUpload}
                      className="hidden"
                    />
                    <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-[#F9ECEB] text-[#7A2E3F] flex items-center justify-center text-lg">
                      🖼️
                    </div>
                    <div className="text-sm font-bold text-[#221A1D]">
                      Tap to add photos ({photos.length}/8)
                    </div>
                    <div className="text-xs text-[#8D7B81] mt-0.5">
                      JPG or PNG, auto-optimized for browser storage
                    </div>
                  </label>

                  {photos.length > 0 && (
                    <div className="space-y-2.5 mb-6">
                      {photos.map((ph, idx) => (
                        <div
                          key={ph.id}
                          className="relative rounded-2xl bg-white border border-[#EEDADF] p-2.5 flex items-center gap-3 shadow-2xs"
                        >
                          <img
                            src={ph.dataUrl}
                            alt={`Memory ${idx + 1}`}
                            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#EEDADF]"
                          />
                          <div className="flex-1 min-w-0">
                            <input
                              type="text"
                              value={ph.caption}
                              placeholder="Caption, e.g. Goa trip"
                              onChange={(e) => {
                                const val = e.target.value;
                                setPhotos((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, caption: val } : item))
                                );
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#FAF4F1] border border-[#EEDADF] text-xs font-medium text-[#221A1D] focus:outline-none focus:border-[#7A2E3F]"
                            />
                            <div className="text-[11px] text-[#8D7B81] mt-1">Memory #{idx + 1}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            className="w-7 h-7 rounded-full bg-[#FDECEF] text-[#7A2E3F] font-bold text-xs flex items-center justify-center hover:bg-[#FAD7DF] cursor-pointer"
                            title="Remove photo"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Then and Now Card */}
                  <div className="bg-white rounded-3xl border border-[#EEDADF] p-4 shadow-2xs mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#221A1D]">
                        Then and now
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F9ECEB] text-[11px] font-bold text-[#7A2E3F]">
                        Optional
                      </span>
                    </div>
                    <p className="text-xs text-[#6E5E63] mb-3">
                      Add one old photo of you two and one recent photo. {safePartner} slides between them to see how
                      far you&apos;ve come.
                    </p>

                    <div className="relative h-36 rounded-2xl overflow-hidden border border-[#EEDADF] bg-[#F5E8E6] mb-4 flex items-center justify-center">
                      {thenNow.oldPhoto && thenNow.recentPhoto ? (
                        <>
                          <img
                            src={thenNow.recentPhoto}
                            className="absolute inset-0 w-full h-full object-cover"
                            alt="Now preview"
                          />
                          <img
                            src={thenNow.oldPhoto}
                            style={{ clipPath: 'inset(0 50% 0 0)' }}
                            className="absolute inset-0 w-full h-full object-cover"
                            alt="Then preview"
                          />
                          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white shadow" />
                          <div className="relative z-10 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-xs font-extrabold text-[#7A2E3F]">
                            &lt;&gt;
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 w-full h-full">
                            <div className="bg-[#EED9D6] flex flex-col items-center justify-center p-2">
                              {thenNow.oldPhoto ? (
                                <img src={thenNow.oldPhoto} className="w-full h-full object-cover" alt="Old" />
                              ) : (
                                <>
                                  <span className="text-[11px] font-bold text-[#6E5E63] mb-1">Then</span>
                                  <div className="w-10 h-10 rounded-full bg-[#D9C2BF]" />
                                </>
                              )}
                            </div>
                            <div className="bg-[#E4C5C8] flex flex-col items-center justify-center p-2">
                              {thenNow.recentPhoto ? (
                                <img src={thenNow.recentPhoto} className="w-full h-full object-cover" alt="Now" />
                              ) : (
                                <>
                                  <span className="text-[11px] font-bold text-[#6E5E63] mb-1">Now</span>
                                  <div className="w-10 h-10 rounded-full bg-[#CFA8AC]" />
                                </>
                              )}
                            </div>
                          </div>
                          <div className="absolute z-10 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-xs font-extrabold text-[#7A2E3F]">
                            &lt;&gt;
                          </div>
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <div className="text-xs font-bold text-[#221A1D] mb-1.5">1. An old photo</div>
                        <label className="relative h-28 rounded-2xl border border-dashed border-[#E2C3CC] bg-[#FAF4F1] overflow-hidden cursor-pointer flex flex-col items-center justify-center text-center">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleThenNowUpload('oldPhoto', e)}
                            className="hidden"
                          />
                          {thenNow.oldPhoto ? (
                            <>
                              <img src={thenNow.oldPhoto} className="w-full h-full object-cover" alt="Old photo" />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setThenNow((prev) => ({ ...prev, oldPhoto: '' }));
                                }}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white text-xs font-bold cursor-pointer"
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-lg mb-1">🖼️+</span>
                              <span className="text-[11px] font-semibold text-[#6E5E63]">Tap to add</span>
                            </>
                          )}
                        </label>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-[#221A1D] mb-1.5">2. A recent photo</div>
                        <label className="relative h-28 rounded-2xl border border-dashed border-[#E2C3CC] bg-[#FAF4F1] overflow-hidden cursor-pointer flex flex-col items-center justify-center text-center">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleThenNowUpload('recentPhoto', e)}
                            className="hidden"
                          />
                          {thenNow.recentPhoto ? (
                            <>
                              <img src={thenNow.recentPhoto} className="w-full h-full object-cover" alt="Recent photo" />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setThenNow((prev) => ({ ...prev, recentPhoto: '' }));
                                }}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white text-xs font-bold cursor-pointer"
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-lg mb-1">🖼️+</span>
                              <span className="text-[11px] font-semibold text-[#6E5E63]">Tap to add</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#6E5E63] mb-1">
                          When was it taken?
                        </label>
                        <input
                          type="text"
                          value={thenNow.oldDate}
                          placeholder="March 2021"
                          onChange={(e) => setThenNow((p) => ({ ...p, oldDate: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs font-medium text-[#221A1D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#6E5E63] mb-1">
                          When was it taken?
                        </label>
                        <input
                          type="text"
                          value={thenNow.recentDate}
                          placeholder="Today"
                          onChange={(e) => setThenNow((p) => ({ ...p, recentDate: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs font-medium text-[#221A1D]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#6E5E63] mb-1">
                          A short caption (optional)
                        </label>
                        <input
                          type="text"
                          value={thenNow.oldCaption}
                          placeholder="Our first trip"
                          onChange={(e) => setThenNow((p) => ({ ...p, oldCaption: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs font-medium text-[#221A1D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#6E5E63] mb-1">
                          A short caption (optional)
                        </label>
                        <input
                          type="text"
                          value={thenNow.recentCaption}
                          placeholder="Still us"
                          onChange={(e) => setThenNow((p) => ({ ...p, recentCaption: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs font-medium text-[#221A1D]"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playStepAdvance();
                      goToBuilderStep(4);
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => goToBuilderStep(4)}
                    className="w-full mt-3 py-2 text-xs font-semibold text-[#8D7B81] hover:text-[#7A2E3F] transition cursor-pointer"
                  >
                    Skip photos for now
                  </button>
                </>
              )}

              {/* STEP 04 */}
              {builderStep === 4 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    Write from your heart
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-6">
                    Up to five reasons, then your letter. {safePartner} reads every word.
                  </p>

                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-[#7A2E3F]">
                        Why you still choose them (up to 5)
                      </h2>
                      <span className="text-xs font-bold text-[#6E5E63] tabular-nums">
                        {activeReasons.length}/5
                      </span>
                    </div>

                    <div className="space-y-2.5 mb-4">
                      {Array.from({ length: 5 }).map((_, idx) => {
                        const val = reasons[idx] || '';
                        const hasVal = val.trim().length > 0;
                        return (
                          <div
                            key={idx}
                            className={`flex items-center gap-2.5 bg-white rounded-2xl border ${
                              hasVal ? 'border-[#E6B8C3]' : 'border-[#EEDADF]'
                            } px-3.5 py-2.5 shadow-2xs`}
                          >
                            <span className={`text-base ${hasVal ? 'text-[#C83755]' : 'text-[#D6C3C8]'}`}>♥</span>
                            <input
                              type="text"
                              value={val}
                              placeholder={`e.g. Why you still choose ${safePartner}...`}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setReasons((prev) => {
                                  const copy = [...prev];
                                  copy[idx] = nextVal;
                                  return copy;
                                });
                              }}
                              className="flex-1 bg-transparent text-xs sm:text-sm text-[#221A1D] placeholder-[#A8969C] focus:outline-none"
                            />
                            {hasVal && (
                              <button
                                type="button"
                                onClick={() => setReasons((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-xs text-[#9B858C] hover:text-[#7A2E3F] px-1 cursor-pointer"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-[11px] font-bold tracking-widest uppercase text-center text-[#8D7B81] mb-2.5">
                      NEED A SPARK? TAP TO USE
                    </div>

                    <div className="space-y-2">
                      {PRESET_REASONS.map((spark) => {
                        const added = reasons.some((r) => r.trim().toLowerCase() === spark.toLowerCase());
                        return (
                          <button
                            key={spark}
                            type="button"
                            onClick={() => togglePresetReason(spark)}
                            className={`w-full py-2.5 px-4 rounded-2xl border text-xs sm:text-sm font-medium transition text-center cursor-pointer ${
                              added
                                ? 'bg-[#FCE8ED] border-[#7A2E3F] text-[#7A2E3F] font-semibold'
                                : 'bg-white border-[#EEDADF] text-[#4A3B40] hover:border-[#C89AA6]'
                            }`}
                          >
                            {added ? '✓ ' : '+ '}
                            {spark}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl border border-[#EEDADF] p-4 shadow-2xs mb-6">
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#221A1D] mb-3">
                      Your letter
                    </h2>

                    <div className="grid grid-cols-1 gap-2 mb-3">
                      {LETTER_STARTERS.map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          onClick={() => applyLetterStarter(starter)}
                          className="text-left p-3 rounded-2xl bg-white border border-[#EEDADF] hover:border-[#7A2E3F] transition group cursor-pointer"
                        >
                          <span className="inline-block text-xs font-bold text-[#7A2E3F] mr-1">+</span>
                          <span className="text-xs font-medium text-[#3B2E33] group-hover:text-[#7A2E3F]">
                            {starter}
                          </span>
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={5}
                      maxLength={1000}
                      value={letter}
                      placeholder="My love, write your anniversary letter here..."
                      onChange={(e) => setLetter(e.target.value.slice(0, 1000))}
                      className="w-full p-3.5 rounded-2xl bg-[#FAF4F1] border border-[#EEDADF] text-sm text-[#221A1D] leading-relaxed focus:outline-none focus:border-[#7A2E3F]"
                    />

                    <div className="flex items-center justify-between mt-2 text-xs text-[#6E5E63]">
                      <span className="font-['Dancing_Script',cursive] text-base text-[#8A394C]">
                        Keep going, this is beautiful
                      </span>
                      <span className="font-semibold tabular-nums">{letter.length} / 1000</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playStepAdvance();
                      goToBuilderStep(5);
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue</span>
                    <span>→</span>
                  </button>
                </>
              )}

              {/* STEP 05 */}
              {builderStep === 5 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    Say it out loud
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-6">
                    Optional, up to 45 seconds. {safePartner} hears it right under your letter.
                  </p>

                  <div className="bg-white rounded-3xl border border-[#EEDADF] p-5 shadow-2xs mb-6">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={startVoiceRecording}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-sm shadow-sm active:scale-95 transition cursor-pointer"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B8B]" />
                          <span>{voiceNote.audioDataUrl ? 'Record again' : 'Record'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopVoiceRecording}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#B92538] hover:bg-[#9C1D2D] text-white font-bold text-sm shadow-sm active:scale-95 transition cursor-pointer"
                        >
                          <span className="w-2.5 h-2.5 rounded-sm bg-white" />
                          <span>Stop</span>
                        </button>
                      )}

                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span
                            key={i}
                            className={`w-2 rounded-sm transition-all ${
                              isRecording ? 'bg-[#C83755]' : 'bg-[#DFC7CE]'
                            } ${
                              isRecording
                                ? i % 2 === 0
                                  ? 'h-5 animate-pulse'
                                  : 'h-3 animate-bounce'
                                : 'h-2.5'
                            }`}
                          />
                        ))}
                      </div>

                      <span className="text-xs font-bold text-[#6E5E63] tabular-nums">
                        {isRecording ? formatSec(recordingElapsedSec) : 'up to 45s'}
                      </span>
                    </div>

                    {isRecording ? (
                      <p className="text-xs font-semibold text-[#B92538] text-center">
                        Recording... tap Stop when you are done.
                      </p>
                    ) : voiceNote.audioDataUrl ? (
                      <div className="mt-3 p-3.5 rounded-2xl bg-[#FAF4F1] border border-[#EEDADF] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#7A2E3F]">
                            ✓ Recorded voice note ({formatSec(voiceNote.durationSec)})
                          </span>
                          <button
                            type="button"
                            onClick={deleteVoiceNote}
                            className="text-xs font-semibold text-[#9E2A3B] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                        <audio controls src={voiceNote.audioDataUrl} className="w-full h-9" />
                      </div>
                    ) : (
                      <p className="text-xs text-[#8D7B81] text-center">
                        Nothing is recorded until you tap Record, and you can delete it any time.
                      </p>
                    )}

                    {micErrorMessage && (
                      <div className="mt-3 p-3 rounded-xl bg-[#FDECEF] border border-[#F5C2CE] text-xs font-medium text-[#7A2E3F]">
                        {micErrorMessage}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isRecording) stopVoiceRecording();
                      playStepAdvance();
                      goToBuilderStep(6);
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isRecording) stopVoiceRecording();
                      deleteVoiceNote();
                      goToBuilderStep(6);
                    }}
                    className="w-full mt-3 py-2 text-xs font-semibold text-[#8D7B81] hover:text-[#7A2E3F] transition cursor-pointer"
                  >
                    Skip the voice note
                  </button>
                </>
              )}

              {/* STEP 06 */}
              {builderStep === 6 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    Promises for the year ahead
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-5">
                    Your promises — pick up to 5, or write your own. They tick each one they want kept.
                  </p>

                  <div className="space-y-2 mb-4">
                    {PRESET_PROMISES.map((pText) => {
                      const active = promises.includes(pText);
                      return (
                        <button
                          key={pText}
                          type="button"
                          onClick={() => togglePromiseChip(pText)}
                          className={`w-full py-2.5 px-4 rounded-2xl border text-xs sm:text-sm font-medium transition cursor-pointer ${
                            active
                              ? 'bg-[#FCE8ED] border-[#7A2E3F] text-[#7A2E3F] font-bold shadow-2xs'
                              : 'bg-white border-[#EEDADF] text-[#3B2E33] hover:border-[#C89AA6]'
                          }`}
                        >
                          {active ? '♥ ' : ''}
                          {pText}
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-xs font-bold text-center text-[#7A2E3F] mb-4 tabular-nums">
                    Pick up to 5 ({promises.length}/5 selected)
                  </div>

                  <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs mb-4">
                    <label className="block text-xs font-bold text-[#8E3B4E] mb-2">Write your own promise</label>
                    <div className="flex items-center gap-2">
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
                        placeholder="e.g. I will plan our next trip"
                        className="flex-1 px-3 py-2.5 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs sm:text-sm text-[#221A1D] focus:outline-none focus:border-[#7A2E3F]"
                      />
                      <button
                        type="button"
                        onClick={addCustomPromise}
                        className="px-4 py-2.5 rounded-xl bg-white border border-[#EEDADF] hover:border-[#7A2E3F] text-xs sm:text-sm font-bold text-[#221A1D] active:scale-95 transition cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    {customPromisesList.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {customPromisesList.map((cp) => (
                          <span
                            key={cp}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8ED] text-[#7A2E3F] text-xs font-semibold"
                          >
                            <span>{cp}</span>
                            <button
                              type="button"
                              onClick={() => togglePromiseChip(cp)}
                              className="font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playStepAdvance();
                      goToBuilderStep(7);
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPromises([]);
                      goToBuilderStep(7);
                    }}
                    className="w-full mt-3 py-2 text-xs font-semibold text-[#8D7B81] hover:text-[#7A2E3F] transition cursor-pointer"
                  >
                    Skip the promises
                  </button>
                </>
              )}

              {/* STEP 07: SUMMARY */}
              {builderStep === 7 && (
                <>
                  <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-2">
                    It is ready
                  </h1>
                  <p className="text-sm text-[#6E5E63] leading-relaxed mb-6">
                    Walk through it yourself first. This is exactly what {safePartner} will see.
                  </p>

                  <div className="bg-white rounded-3xl border border-[#EEDADF] divide-y divide-[#F4E7EB] shadow-2xs mb-7 overflow-hidden">
                    {[
                      ['For', safePartner],
                      ['From', safeSender],
                      ['Together since', stats.formattedDate],
                      ['Photos', String(photos.length)],
                      ['Then and now', thenNow.oldPhoto || thenNow.recentPhoto ? 'Yes' : 'No'],
                      ['Reasons', String(activeReasons.length)],
                      ['Letter', `${letter.length} characters`],
                      ['Voice note', voiceNote.audioDataUrl ? 'Yes' : 'No'],
                      ['Promises', String(promises.length)],
                    ].map(([label, value]) => (
                      <div key={label} className="px-5 py-3.5 flex items-center justify-between text-sm">
                        <span className="text-[#6E5E63] font-medium">{label}</span>
                        <span className="font-bold text-[#221A1D] tabular-nums">{value}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playStepAdvance();
                      goToBuilderStep(8);
                    }}
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>See what you made</span>
                    <span>→</span>
                  </button>
                </>
              )}

              {/* STEP 08: LOCK GIFT WITH PIN */}
              {builderStep === 8 && (
                <>
                  {(() => {
                    const digits = Array.from({ length: pinLength }, (_, i) => pin[i] || '');
                    const isComplete = digits.every((d) => /\d/.test(d));
                    return (
                      <>
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                            isComplete ? 'bg-[#E9F7EF] text-[#1E6B42]' : 'bg-[#FDECEF] text-[#7A2E3F]'
                          }`}
                        >
                          <span>{isComplete ? '🔒' : '🔓'}</span>
                          <span>{isComplete ? 'Locked' : 'Not locked yet'}</span>
                        </div>

                        <h1 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] tracking-tight mb-1">
                          Lock your gift
                        </h1>
                        <p className="text-sm text-[#6E5E63] mb-5">
                          Only {safePartner} can open it, with this PIN.
                        </p>

                        <div className="bg-white rounded-3xl border border-[#EEDADF] p-4 shadow-2xs mb-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold text-[#8E3B4E]">Gift PIN</span>
                            <div className="flex rounded-xl bg-[#FAF4F1] p-1 border border-[#EEDADF]">
                              <button
                                type="button"
                                onClick={() => {
                                  playTap();
                                  setPinLength(4);
                                  setPin((p) => p.slice(0, 4));
                                }}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  pinLength === 4 ? 'bg-[#7A2E3F] text-white' : 'text-[#6E5E63]'
                                }`}
                              >
                                4 digits
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  playTap();
                                  setPinLength(6);
                                  setPin((p) => p.slice(0, 6));
                                }}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  pinLength === 6 ? 'bg-[#7A2E3F] text-white' : 'text-[#6E5E63]'
                                }`}
                              >
                                6 digits
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-center gap-2 my-3">
                            {digits.map((d, idx) => (
                              <input
                                key={idx}
                                ref={(el) => {
                                  builderPinRefs.current[idx] = el;
                                }}
                                type="tel"
                                inputMode="numeric"
                                maxLength={1}
                                value={hidePinInBuilder && d ? '•' : d}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => handleBuilderPinInput(idx, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Backspace' && !pin[idx] && idx > 0) {
                                    builderPinRefs.current[idx - 1]?.focus();
                                  }
                                }}
                                className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 ${
                                  d ? 'border-[#7A2E3F] bg-[#FFF8F9]' : 'border-[#E5CBD2] bg-white'
                                } text-center text-xl font-extrabold text-[#221A1D] focus:outline-none focus:border-[#7A2E3F] transition`}
                              />
                            ))}
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            <button
                              type="button"
                              onClick={() => setHidePinInBuilder((h) => !h)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs font-bold text-[#6E5E63] hover:text-[#7A2E3F] cursor-pointer"
                            >
                              <span>{hidePinInBuilder ? '👁' : '🙈'}</span>
                              <span>{hidePinInBuilder ? 'Show' : 'Hide'}</span>
                            </button>
                            <span className="text-[11px] text-[#8D7B81]">
                              Easy to remember. Want more security? Pick 6.
                            </span>
                          </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-[#EEDADF] p-4 shadow-2xs mb-4">
                          <label className="block text-xs font-bold text-[#8E3B4E] mb-2">
                            Hint for {safePartner} <span className="font-normal text-[#8D7B81]">optional</span>
                          </label>
                          <input
                            type="text"
                            value={pinHint}
                            placeholder="e.g. the day we first met"
                            onChange={(e) => setPinHint(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-sm text-[#221A1D] focus:outline-none focus:border-[#7A2E3F]"
                          />
                        </div>

                        <div className="rounded-2xl bg-[#F9ECEB] border border-[#ECCFD2] p-3.5 text-xs text-[#6E5E63] mb-6 flex items-start gap-2.5">
                          <span className="text-[#7A2E3F] font-bold mt-0.5">🔒</span>
                          <span>
                            {safePartner} will type this PIN to open the gift. You will see it again with your link.
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={startWrappingSequence}
                          className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>See the preview</span>
                          <span>→</span>
                        </button>
                      </>
                    );
                  })()}
                </>
              )}
            </main>
          </>
        )}

        {/* 3. WRAPPING LOADING SCREEN */}
        {screen === 'wrapping' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
            <div className="w-full bg-white rounded-3xl border border-[#EEDADF] p-6 shadow-sm text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#FCE8ED] text-[#C83755] flex items-center justify-center text-2xl anniv-float-slow">
                💞
              </div>
              <h1 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#221A1D] mb-5">
                Wrapping {safePartner}&apos;s anniversary...
              </h1>

              <div className="text-left space-y-1 mb-6">
                {WRAPPING_STEPS.map((label, idx) => {
                  const done = idx < wrappingCompletedCount;
                  const active = idx === wrappingCompletedCount;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3 py-1.5 transition-all ${
                        done ? 'opacity-100' : active ? 'opacity-95' : 'opacity-45'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          done
                            ? 'bg-[#2E8B57] text-white'
                            : active
                            ? 'bg-[#FCE8ED] text-[#7A2E3F] border border-[#E2B8C3]'
                            : 'bg-[#F3E6E9] text-[#A89298]'
                        }`}
                      >
                        {done ? '✓' : '✦'}
                      </span>
                      <span
                        className={`text-xs sm:text-sm ${
                          done ? 'font-semibold text-[#221A1D]' : 'font-medium text-[#6E5E63]'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="w-full h-2 rounded-full bg-[#F3E6E9] overflow-hidden">
                <div
                  className="h-full bg-[#7A2E3F] rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((wrappingCompletedCount / WRAPPING_STEPS.length) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* 4. PIN LOCK SCREEN */}
        {screen === 'pin_lock' && (
          <>
            {renderTopBar({
              showBack: false,
              centerBadge: (
                <span className="px-3 py-1 rounded-full bg-[#F6ECE7] border border-[#E5D3CE] text-[11px] font-extrabold tracking-wider text-[#6E5E63] uppercase">
                  PREVIEW
                </span>
              ),
              showCheckoutShortcut: true,
            })}

            <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 text-center">
              <div className="relative w-20 h-16 rounded-2xl bg-white border-2 border-[#EEDADF] shadow-sm flex items-center justify-center mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#7A2E3F] text-white flex items-center justify-center text-base shadow">
                  🔒
                </div>
              </div>

              <div className="text-[11px] font-extrabold tracking-[0.18em] text-[#8D7B81] uppercase mb-1.5">
                A PRIVATE GIFT
              </div>

              <h1 className="font-['Playfair_Display',Georgia,serif] text-4xl font-bold text-[#221A1D] mb-2">
                For {safePartner}
              </h1>

              <p className="text-sm text-[#6E5E63] max-w-[300px] mx-auto mb-6">
                {safeSender} locked this gift. Enter the {pinLength}-digit PIN to open it.
              </p>

              <div className={`flex items-center justify-center gap-2.5 mb-3 ${lockErrorShake ? 'anniv-shake' : ''}`}>
                {Array.from({ length: pinLength }).map((_, idx) => {
                  const d = lockEnteredDigits[idx] || '';
                  return (
                    <input
                      key={idx}
                      ref={(el) => {
                        lockPinRefs.current[idx] = el;
                      }}
                      type="tel"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleLockPinInput(idx, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !lockEnteredDigits[idx] && idx > 0) {
                          lockPinRefs.current[idx - 1]?.focus();
                        } else if (e.key === 'Enter') {
                          verifyLockPinAndOpen();
                        }
                      }}
                      className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 ${
                        lockErrorShake
                          ? 'border-[#C83755] bg-[#FFF2F5]'
                          : d
                          ? 'border-[#7A2E3F] bg-[#FFF9FA]'
                          : 'border-[#E6CCD3] bg-white'
                      } text-center text-xl font-extrabold text-[#221A1D] focus:outline-none focus:border-[#7A2E3F] transition`}
                    />
                  );
                })}
              </div>

              <div className="text-xs text-[#8D7B81] mb-4">
                Ask {safeSender} if you do not have it.
                <button
                  type="button"
                  onClick={() => {
                    const target = (pin || '1234').padEnd(pinLength, '0');
                    setLockEnteredDigits(target.split('').slice(0, pinLength));
                    setLockErrorShake(false);
                    playTap();
                  }}
                  className="ml-1 underline font-semibold text-[#7A2E3F] hover:text-[#5E202E] cursor-pointer"
                >
                  (Fill PIN: {pin || '1234'})
                </button>
              </div>

              {pinHint.trim() && (
                <div className="w-full max-w-[330px] rounded-2xl bg-white border border-[#EEDADF] px-4 py-3 mb-5 flex items-center justify-center gap-2 text-xs text-[#6E5E63] shadow-2xs">
                  <span>💡</span>
                  <span>
                    <strong className="text-[#221A1D]">Hint from {safeSender}:</strong> {pinHint.trim()}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={verifyLockPinAndOpen}
                className="w-full max-w-[330px] py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] mb-4 cursor-pointer"
              >
                Open the gift
              </button>

              <div className="flex items-center justify-center gap-6 text-xs font-bold text-[#6E5E63]">
                <button
                  type="button"
                  onClick={() => goToBuilderStep(7)}
                  className="hover:text-[#7A2E3F] transition cursor-pointer"
                >
                  Back to edit
                </button>
                <button
                  type="button"
                  onClick={() => goToBuilderStep(8)}
                  className="hover:text-[#7A2E3F] transition cursor-pointer"
                >
                  Change PIN
                </button>
              </div>
            </main>
          </>
        )}

        {/* 5. INTERACTIVE PREVIEW SCENES (0..12) */}
        {screen === 'preview' && (
          <>
            {renderTopBar({
              showBack: true,
              onBack: backFromPreview,
              centerBadge: (
                <span className="px-3 py-1 rounded-full bg-[#F6ECE7] border border-[#E5D3CE] text-[11px] font-extrabold tracking-wider text-[#6E5E63] uppercase">
                  PREVIEW
                </span>
              ),
              showCheckoutShortcut: true,
            })}

            <main className="flex-1 flex flex-col">
              {/* Scene 0: Particle Heart & Unlocked Screen */}
              {previewScene === 0 && (
                <div
                  onClick={spawnTapSparkle}
                  className="relative flex-1 flex flex-col items-center justify-center px-6 py-10 text-center cursor-pointer overflow-hidden select-none"
                >
                  {sparkles.map((sp) => (
                    <span
                      key={sp.id}
                      className="pointer-events-none absolute text-xs text-[#C83755] font-bold transition-all duration-500"
                      style={{
                        left: `${sp.x + sp.dx}px`,
                        top: `${sp.y + sp.dy}px`,
                      }}
                    >
                      {sp.char}
                    </span>
                  ))}

                  <svg viewBox="0 0 300 220" className="w-64 h-44 mb-2">
                    {heartDots.map((dot, idx) => (
                      <circle key={idx} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.color} opacity="0.82" />
                    ))}
                  </svg>

                  <div className="font-['Dancing_Script',cursive] text-3xl text-[#8A394C] mb-1">
                    for {safePartner}
                  </div>
                  <div className="text-xs font-medium text-[#6E5E63] mb-7">Opening your gift</div>

                  <div className="w-16 h-16 rounded-2xl bg-[#7A2E3F] text-white flex items-center justify-center text-2xl shadow-md mb-3">
                    🔓
                  </div>
                  <div className="text-[11px] font-bold tracking-widest uppercase text-[#8D7B81]">
                    ONLY FOR YOU
                  </div>
                  <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mt-0.5">
                    Unlocked, {safePartner}
                  </h2>
                  <p className="text-xs text-[#6E5E63] mt-1.5 mb-6">Tap anywhere and watch it sparkle</p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextPreviewScene();
                    }}
                    className="px-6 py-2.5 rounded-full bg-white border border-[#EEDADF] text-xs font-bold text-[#7A2E3F] shadow-2xs hover:bg-[#FFF8F9] cursor-pointer"
                  >
                    Continue →
                  </button>
                </div>
              )}

              {/* Scene 1: Hero Anniversary Card */}
              {previewScene === 1 && (
                <div className="relative flex-1 flex items-center justify-center px-5 py-10 overflow-hidden bg-gradient-to-b from-[#FAF4F1] to-[#F3E5E7]">
                  <div className="pointer-events-none absolute top-10 left-8 text-3xl text-[#7A2E3F]/25 rotate-[-15deg]">
                    ♥
                  </div>
                  <div className="pointer-events-none absolute top-20 right-10 text-4xl text-[#C5A059]/35 rotate-[18deg]">
                    ♥
                  </div>
                  <div className="pointer-events-none absolute bottom-16 left-10 text-4xl text-[#7A2E3F]/20 rotate-[12deg]">
                    ♥
                  </div>
                  <div className="pointer-events-none absolute bottom-20 right-8 text-3xl text-[#7A2E3F]/25 rotate-[-12deg]">
                    ♥
                  </div>

                  <div className="relative z-10 w-full max-w-[360px] bg-white rounded-3xl border border-[#EEDADF] p-7 text-center shadow-lg">
                    <div className="text-xs font-semibold text-[#8D7B81] mb-2">
                      For your {stats.ordinal} anniversary
                    </div>
                    <h1 className="font-['Playfair_Display',Georgia,serif] text-4xl font-bold text-[#7A2E3F] mb-3">
                      {safePartner}
                    </h1>
                    <p className="text-sm text-[#6E5E63] leading-relaxed mb-7">
                      {safeSender} made something for you. Turn your sound up, then open it.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        playUnlockChord();
                        nextPreviewScene();
                      }}
                      className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>♥</span>
                      <span>Open it</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Scene 2: Cupid Bow & Arrow Mini-Game */}
              {previewScene === 2 && (
                <div
                  onClick={shootCupidArrow}
                  className="flex-1 flex flex-col items-center justify-between px-6 py-10 text-center bg-gradient-to-b from-[#FDECE8] via-[#FAF0EC] to-[#F7E5E2] cursor-pointer select-none"
                >
                  <p className="font-['Playfair_Display',Georgia,serif] text-xl text-[#6E5E63]">
                    {stats.years === 1 ? 'One year' : `${stats.years} years`} together. Aim for the heart.
                  </p>

                  <div className="relative w-full flex-1 flex flex-col items-center justify-center my-4">
                    <div
                      className={`w-28 h-28 rounded-full bg-gradient-to-tr from-[#FF6B8B]/20 to-[#FF9EBB]/30 flex items-center justify-center transition-transform duration-300 ${
                        bowShotFired ? 'scale-125' : 'scale-100'
                      }`}
                    >
                      <span className="text-7xl drop-shadow-md">🩷</span>
                    </div>

                    {bowShotFired && (
                      <div className="mt-2 font-['Dancing_Script',cursive] text-2xl text-[#7A2E3F]">
                        Bullseye! Right in the heart ♥
                      </div>
                    )}

                    <div className="mt-10 transition-all duration-500">
                      <svg viewBox="0 0 140 110" className="w-36 h-28 mx-auto overflow-visible">
                        <line x1="22" y1="22" x2="70" y2="62" stroke="#9C7A68" strokeWidth="1.5" strokeDasharray="3 2" />
                        <line x1="118" y1="22" x2="70" y2="62" stroke="#9C7A68" strokeWidth="1.5" strokeDasharray="3 2" />
                        <path
                          d="M 20 20 Q 70 52 120 20"
                          stroke="#7A4933"
                          strokeWidth="4.5"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <g
                          style={{
                            transition: 'transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1)',
                            transform: bowShotFired ? 'translateY(-135px) scale(0.85)' : 'translateY(0px) scale(1)',
                          }}
                        >
                          <line x1="70" y1="95" x2="70" y2="28" stroke="#8A4B32" strokeWidth="3" strokeLinecap="round" />
                          <polygon points="70,18 63,31 77,31" fill="#D94E6A" />
                          <polygon points="70,96 65,86 70,90 75,86" fill="#E87A90" />
                        </g>
                      </svg>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-extrabold tracking-[0.16em] text-[#8D7B81] uppercase">
                      PULL &amp; LET GO
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        shootCupidArrow();
                      }}
                      className="text-sm font-bold text-[#7A2E3F] underline hover:text-[#5E202E] cursor-pointer"
                    >
                      Or tap to shoot
                    </button>
                  </div>
                </div>
              )}

              {/* Scene 3: Pink Grid Greeting Screen */}
              {previewScene === 3 && (
                <div
                  onClick={nextPreviewScene}
                  className="relative flex-1 flex flex-col items-center justify-center px-6 py-12 text-center text-white anniv-pink-grid cursor-pointer select-none overflow-hidden"
                >
                  <p className="font-['Dancing_Script',cursive] text-2xl text-white/90 mb-2">
                    this one is for you...
                  </p>
                  <h1 className="font-['Dancing_Script',cursive] text-5xl sm:text-6xl font-bold leading-tight drop-shadow-sm mb-4">
                    Happy {stats.ordinal}
                    <br />
                    anniversary,
                    <br />
                    {safePartner}
                  </h1>
                  <div className="w-36 h-1 rounded-full bg-amber-300/80 mb-5" />
                  <p className="text-xs sm:text-sm font-medium text-white/90">
                    {stats.formattedDate}, and every day since
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextPreviewScene();
                    }}
                    className="mt-8 px-5 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold backdrop-blur-xs transition cursor-pointer"
                  >
                    Continue →
                  </button>
                </div>
              )}

              {/* Scene 4: Growing Heart-Leaf Tree Animation */}
              {previewScene === 4 && (
                <div
                  onClick={nextPreviewScene}
                  className="flex-1 flex flex-col justify-between px-6 py-8 bg-gradient-to-b from-[#FCEAE4] via-[#FAF0EC] to-[#F7E8E4] cursor-pointer select-none"
                >
                  <div className="pt-2">
                    <div className="font-['Dancing_Script',cursive] text-xl text-[#8A394C]">
                      made for you, by {safeSender}
                    </div>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#7A2E3F] mt-1">
                      {stats.years} {stats.years === 1 ? 'year' : 'years'} of us
                    </h2>
                    <p className="font-['Dancing_Script',cursive] text-2xl text-[#6E5E63] mt-1">
                      and I&apos;d choose you all over again
                    </p>
                  </div>

                  <div className="my-2 flex justify-center">
                    <svg viewBox="0 0 320 260" className="w-full max-w-[310px] h-64 overflow-visible">
                      <g stroke="#E9C46A" strokeWidth="1.2" opacity="0.35">
                        <line x1="160" y1="115" x2="160" y2="10" />
                        <line x1="160" y1="115" x2="70" y2="25" />
                        <line x1="160" y1="115" x2="250" y2="25" />
                        <line x1="160" y1="115" x2="30" y2="75" />
                        <line x1="160" y1="115" x2="290" y2="75" />
                      </g>
                      <path d="M 160 250 L 160 140" stroke="#5A382E" strokeWidth="5.5" strokeLinecap="round" />
                      <path d="M 160 175 Q 125 145 110 120" stroke="#5A382E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                      <path d="M 160 170 Q 195 140 212 118" stroke="#5A382E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                      <path d="M 160 150 Q 142 118 135 95" stroke="#5A382E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      <path d="M 160 150 Q 178 118 186 95" stroke="#5A382E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      {treeLeaves.map((leaf, i) => (
                        <path key={i} d={leaf.d} fill={leaf.fill} opacity="0.92" />
                      ))}
                    </svg>
                  </div>

                  <div className="text-center text-xs text-[#8D7B81]">tap anywhere to keep going</div>
                </div>
              )}

              {/* Scene 5: Heart Outline Reveal */}
              {previewScene === 5 && (
                <div className="flex-1 flex flex-col items-center justify-between px-6 py-10 text-center bg-[#FAF4F1]">
                  <div className="text-xs font-medium text-[#8D7B81]">What was inside the heart</div>

                  <div className="relative w-full max-w-[310px] my-4 flex items-center justify-center">
                    <svg viewBox="0 0 280 250" className="w-full h-64">
                      <path
                        d="M 140 226 C 140 226, 26 154, 26 78 C 26 40, 56 16, 90 16 C 114 16, 132 30, 140 48 C 148 30, 166 16, 190 16 C 224 16, 254 40, 254 78 C 254 154, 140 226, 140 226 Z"
                        fill="#FFF8F9"
                        stroke="#8B2635"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M 140 214 C 140 214, 38 148, 38 80 C 38 48, 63 28, 92 28 C 112 28, 130 40, 140 58 C 150 40, 168 28, 188 28 C 217 28, 242 48, 242 80 C 242 148, 140 214, 140 214 Z"
                        fill="none"
                        stroke="#C87D8B"
                        strokeWidth="1.2"
                        strokeDasharray="5 5"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center px-10 pb-3">
                      {firstMessage.trim() ? (
                        <p className="font-['Dancing_Script',cursive] text-xl text-[#7A2E3F] leading-snug mb-2">
                          {firstMessage.trim()}
                        </p>
                      ) : (
                        <>
                          <p className="font-['Dancing_Script',cursive] text-2xl text-[#7A2E3F] leading-snug">
                            Happy anniversary,
                          </p>
                          <p className="font-['Dancing_Script',cursive] text-2xl text-[#7A2E3F] leading-snug mb-1">
                            {safePartner}.
                          </p>
                        </>
                      )}
                      <p className="font-['Dancing_Script',cursive] text-xl text-[#8A394C] mt-1">{safeSender}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className="w-full max-w-[330px] py-3.5 px-6 rounded-2xl bg-white border border-[#EEDADF] hover:border-[#7A2E3F] text-[#221A1D] font-bold text-sm shadow-2xs transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 6: Live Ticking Time-Together Counter */}
              {previewScene === 6 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-7 bg-[#FAF4F1]">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#8D7B81]">
                        Together since {stats.formattedDate}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-white border border-[#EEDADF] text-[#7A2E3F] flex items-center justify-center text-sm font-bold shadow-2xs">
                        ✓
                      </span>
                    </div>

                    <div className="text-center my-4">
                      <div className="font-['Playfair_Display',Georgia,serif] text-6xl font-bold text-[#7A2E3F] tabular-nums">
                        {stats.years}
                      </div>
                      <div className="font-['Playfair_Display',Georgia,serif] text-xl text-[#221A1D] mt-1">
                        {stats.years === 1 ? 'year, and counting' : 'years, and counting'}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 mb-3">
                      {[
                        [stats.months, 'months'],
                        [stats.days, 'days'],
                        [stats.hours, 'hours'],
                        [stats.minutes, 'minutes'],
                        [stats.seconds, 'seconds'],
                        [stats.weekends, 'weekends'],
                      ].map(([num, label]) => (
                        <div
                          key={String(label)}
                          className="bg-white rounded-2xl border border-[#EEDADF] p-3 text-center shadow-2xs"
                        >
                          <div className="text-xl font-extrabold text-[#221A1D] tabular-nums">{num}</div>
                          <div className="text-[11px] text-[#8D7B81] mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="text-center text-xs text-[#6E5E63] mb-3 tabular-nums">
                      <span className="font-bold text-[#7A2E3F]">{stats.totalDays.toLocaleString()}</span> days in all
                    </div>

                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-white border border-[#EEDADF] text-[11px] font-semibold text-[#6E5E63] tabular-nums">
                        {stats.daysUntilNext} days to your {stats.nextOrdinal}
                      </span>
                      {stats.formattedMetDate && (
                        <span className="px-3 py-1 rounded-full bg-white border border-[#EEDADF] text-[11px] font-semibold text-[#6E5E63]">
                          Met {stats.formattedMetDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className="w-full mt-6 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 7: Polaroid Photo Deck */}
              {previewScene === 7 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-7 bg-[#FAF4F1]">
                  <div>
                    <div className="text-xs text-[#8D7B81] mb-1">Swipe a photo away to see the next</div>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mb-5">
                      {stats.years} {stats.years === 1 ? 'year' : 'years'} in{' '}
                      <span className="italic text-[#7A2E3F]">pictures</span>
                    </h2>

                    <div
                      onMouseDown={(e) => {
                        polaroidStartXRef.current = e.clientX;
                      }}
                      onMouseMove={(e) => {
                        if (polaroidStartXRef.current !== null) {
                          setPolaroidDragX(e.clientX - polaroidStartXRef.current);
                        }
                      }}
                      onMouseUp={() => {
                        if (polaroidStartXRef.current !== null) {
                          if (Math.abs(polaroidDragX) > 55) {
                            playTap();
                            setPolaroidIdx((i) => (polaroidDragX < 0 ? i + 1 : i - 1));
                          }
                          polaroidStartXRef.current = null;
                          setPolaroidDragX(0);
                        }
                      }}
                      onMouseLeave={() => {
                        polaroidStartXRef.current = null;
                        setPolaroidDragX(0);
                      }}
                      onTouchStart={(e) => {
                        polaroidStartXRef.current = e.touches[0].clientX;
                      }}
                      onTouchMove={(e) => {
                        if (polaroidStartXRef.current !== null) {
                          setPolaroidDragX(e.touches[0].clientX - polaroidStartXRef.current);
                        }
                      }}
                      onTouchEnd={() => {
                        if (polaroidStartXRef.current !== null) {
                          if (Math.abs(polaroidDragX) > 55) {
                            playTap();
                            setPolaroidIdx((i) => (polaroidDragX < 0 ? i + 1 : i - 1));
                          }
                          polaroidStartXRef.current = null;
                          setPolaroidDragX(0);
                        }
                      }}
                      style={
                        polaroidDragX !== 0
                          ? { transform: `translateX(${polaroidDragX}px) rotate(${polaroidDragX * 0.04}deg)` }
                          : undefined
                      }
                      className="mx-auto w-full max-w-[310px] bg-white rounded-3xl p-4 pb-6 border border-[#EEDADF] shadow-md cursor-grab active:cursor-grabbing select-none transition-transform duration-150"
                    >
                      <div className="aspect-square rounded-2xl overflow-hidden bg-[#F7ECEB] mb-3.5">
                        <img
                          src={currentPolaroid.dataUrl}
                          alt="Memory"
                          onError={(e) => {
                            e.currentTarget.src = fallbackMemoryImg;
                          }}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      </div>
                      <div className="text-center">
                        <div className="font-['Dancing_Script',cursive] text-2xl text-[#221A1D]">
                          {currentPolaroid.caption || 'A favourite moment together'}
                        </div>
                        {currentPolaroid.dateLabel && (
                          <div className="text-xs text-[#8D7B81] mt-1">{currentPolaroid.dateLabel}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-6 mt-5">
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setPolaroidIdx((i) => (i - 1 + deck.length) % deck.length);
                        }}
                        className="w-10 h-10 rounded-full bg-white border border-[#EEDADF] flex items-center justify-center text-sm font-bold text-[#221A1D] hover:border-[#7A2E3F] cursor-pointer"
                      >
                        ←
                      </button>
                      <span className="text-xs font-bold text-[#6E5E63] tabular-nums">
                        {(((polaroidIdx % deck.length) + deck.length) % deck.length) + 1} of {deck.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setPolaroidIdx((i) => (i + 1) % deck.length);
                        }}
                        className="w-10 h-10 rounded-full bg-white border border-[#EEDADF] flex items-center justify-center text-sm font-bold text-[#221A1D] hover:border-[#7A2E3F] cursor-pointer"
                      >
                        →
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className="w-full mt-6 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 8: Then and Now Split Slider */}
              {previewScene === 8 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-7 bg-[#FAF4F1]">
                  <div>
                    <div className="text-xs text-[#8D7B81] mb-1">Drag the line to see then and now</div>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mb-4">
                      Then, and <span className="italic text-[#7A2E3F]">now</span>
                    </h2>

                    <div
                      ref={thenNowStageRef}
                      onMouseDown={(e) => {
                        isDraggingSplitRef.current = true;
                        updateSplitFromClientX(e.clientX);
                      }}
                      onMouseMove={(e) => {
                        if (isDraggingSplitRef.current) updateSplitFromClientX(e.clientX);
                      }}
                      onMouseUp={() => {
                        isDraggingSplitRef.current = false;
                      }}
                      onMouseLeave={() => {
                        isDraggingSplitRef.current = false;
                      }}
                      onTouchStart={(e) => {
                        isDraggingSplitRef.current = true;
                        updateSplitFromClientX(e.touches[0].clientX);
                      }}
                      onTouchMove={(e) => {
                        if (isDraggingSplitRef.current) updateSplitFromClientX(e.touches[0].clientX);
                      }}
                      onTouchEnd={() => {
                        isDraggingSplitRef.current = false;
                      }}
                      className="relative w-full h-80 rounded-3xl overflow-hidden border border-[#EEDADF] bg-[#EFE3E0] shadow-sm select-none cursor-ew-resize touch-none"
                    >
                      <img
                        src={thenNow.recentPhoto || fallbackNowImg}
                        alt="Now"
                        onError={(e) => {
                          e.currentTarget.src = fallbackNowImg;
                        }}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      />
                      <img
                        src={thenNow.oldPhoto || fallbackThenImg}
                        alt="Then"
                        onError={(e) => {
                          e.currentTarget.src = fallbackThenImg;
                        }}
                        style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      />

                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold backdrop-blur-xs">
                        Then
                      </span>
                      <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/80 text-[#221A1D] text-[11px] font-bold backdrop-blur-xs">
                        Now
                      </span>

                      <div
                        style={{ left: `${splitPercent}%` }}
                        className="absolute inset-y-0 -translate-x-1/2 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)] flex items-center justify-center"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#221A1D] shadow-lg flex items-center justify-center text-xs font-extrabold border border-[#EEDADF]">
                          &lt;&gt;
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 px-1">
                      <div>
                        <div className="text-xs font-bold text-[#221A1D]">{thenNow.oldDate || 'March 2021'}</div>
                        <div className="font-['Dancing_Script',cursive] text-lg text-[#7A2E3F]">
                          {thenNow.oldCaption || 'Our first trip'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-[#221A1D]">{thenNow.recentDate || 'Today'}</div>
                        <div className="font-['Dancing_Script',cursive] text-lg text-[#7A2E3F]">
                          {thenNow.recentCaption || 'Still us'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className="w-full mt-6 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 9: 3x3 Photo Puzzle */}
              {previewScene === 9 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-6 bg-[#FAF4F1]">
                  <div>
                    <div className="text-xs text-[#8D7B81] mb-1">One memory, nine pieces</div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] leading-tight">
                        Put our day
                        <br />
                        back <span className="italic text-[#7A2E3F]">together</span>
                      </h2>
                      <span className="w-9 h-9 rounded-xl bg-white border border-[#EEDADF] flex items-center justify-center text-base shadow-2xs shrink-0">
                        🧩
                      </span>
                    </div>

                    {puzzlePeekActive ? (
                      <div className="aspect-square rounded-3xl overflow-hidden border-2 border-[#7A2E3F] shadow-md mb-3">
                        <img
                          src={puzzleSourceImg}
                          alt="Full photo peek"
                          onError={(e) => {
                            e.currentTarget.src = fallbackMemoryImg;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-3xl border border-[#EEDADF] shadow-sm mb-3">
                        {puzzleTiles.map((pieceId, gridIdx) => {
                          const srcRow = Math.floor(pieceId / 3);
                          const srcCol = pieceId % 3;
                          const isSelected = selectedPuzzleIdx === gridIdx;
                          return (
                            <button
                              key={gridIdx}
                              type="button"
                              onClick={() => handlePuzzleTileTap(gridIdx)}
                              className={`relative aspect-square rounded-lg border-2 overflow-hidden ${
                                isSelected ? 'border-[#7A2E3F] scale-[0.96] ring-2 ring-[#7A2E3F]/40' : 'border-white/80'
                              } shadow-2xs transition active:scale-95 cursor-pointer`}
                            >
                              <img
                                src={puzzleSourceImg}
                                alt=""
                                draggable={false}
                                onError={(e) => {
                                  e.currentTarget.src = fallbackMemoryImg;
                                }}
                                className="absolute max-w-none object-cover pointer-events-none select-none"
                                style={{
                                  width: '300%',
                                  height: '300%',
                                  left: `${-srcCol * 100}%`,
                                  top: `${-srcRow * 100}%`,
                                }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-[#6E5E63] mt-2">
                      <span>{isPuzzleSolved ? '🎉 Puzzle completed!' : 'Drag a piece onto another, or tap two'}</span>
                      <button
                        type="button"
                        onClick={() => setPuzzlePeekActive((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EEDADF] font-bold text-[#221A1D] hover:border-[#7A2E3F] cursor-pointer"
                      >
                        <span>👁</span>
                        <span>{puzzlePeekActive ? 'Hide' : 'Peek'}</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className={`w-full mt-6 py-3.5 px-6 rounded-2xl ${
                      isPuzzleSolved ? 'bg-[#7A2E3F] text-white' : 'bg-[#EADCE0] text-[#5E4D53] hover:bg-[#DFCCD2]'
                    } font-bold text-base transition active:scale-[0.99] cursor-pointer`}
                  >
                    {isPuzzleSolved ? 'Keep going →' : 'Skip'}
                  </button>
                </div>
              )}

              {/* Scene 10: Balloon Pop Reasons */}
              {previewScene === 10 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-7 bg-[#FAF4F1]">
                  <div>
                    <div className="text-xs text-[#8D7B81] mb-1">
                      Tap each one to pop it ({balloonReasons.length - poppedBalloons.length} left)
                    </div>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mb-6">
                      Why I still <span className="italic text-[#7A2E3F]">choose you</span>
                    </h2>

                    <div className="min-h-[140px] flex items-center justify-center gap-3 sm:gap-4 my-4 flex-wrap">
                      {balloonReasons.map((_, idx) => {
                        const popped = poppedBalloons.includes(idx);
                        const colorClass =
                          idx % 3 === 0 ? 'text-[#8B2635]' : idx % 3 === 1 ? 'text-[#A95668]' : 'text-[#C59B43]';
                        if (popped) {
                          return (
                            <div key={idx} className="w-12 h-20 flex flex-col items-center justify-start pt-2 opacity-35">
                              <span className="text-[11px] font-['Dancing_Script',cursive] text-[#7A2E3F]">✦</span>
                            </div>
                          );
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              playPop();
                              setPoppedBalloons((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
                            }}
                            style={{ animationDelay: `${idx * 0.25}s` }}
                            className="flex flex-col items-center group focus:outline-none anniv-float-slow cursor-pointer"
                            title="Tap to pop"
                          >
                            <span
                              className={`text-4xl sm:text-5xl ${colorClass} drop-shadow-xs group-hover:scale-110 transition-transform`}
                            >
                              ♥
                            </span>
                            <span className="w-px h-7 bg-[#C5A8AF] mt-0.5" />
                          </button>
                        );
                      })}
                    </div>

                    <div className="bg-white rounded-3xl border border-[#EEDADF] p-6 text-center shadow-2xs min-h-[110px] flex items-center justify-center">
                      <p className="font-['Dancing_Script',cursive] text-2xl sm:text-3xl text-[#221A1D] leading-snug">
                        {poppedBalloons.length > 0
                          ? balloonReasons[poppedBalloons[poppedBalloons.length - 1]]
                          : `${balloonReasons.length} reasons, out of thousands`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextPreviewScene}
                    className="w-full mt-6 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 11: Letter & Voice Note Player */}
              {previewScene === 11 && (
                <div className="flex-1 flex flex-col justify-between px-5 py-6 bg-[#FAF4F1]">
                  <div>
                    <div className="text-xs text-[#8D7B81] mb-1">A letter from {safeSender}</div>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mb-4">
                      Marked by <span className="italic text-[#7A2E3F]">hand</span>
                    </h2>

                    <div
                      key={redrawCounter}
                      className="relative bg-white rounded-3xl border border-[#EEDADF] p-6 shadow-2xs mb-4 overflow-hidden"
                    >
                      <svg viewBox="0 0 320 180" className="pointer-events-none absolute inset-0 w-full h-full" fill="none">
                        <path
                          className="anniv-draw-circle"
                          d="M 22 44 C 20 16, 290 14, 296 42 C 300 66, 36 68, 30 46"
                          stroke="#D63A54"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <path
                          className="anniv-draw-line"
                          d="M 45 78 Q 130 70 210 77"
                          stroke="#E5A93C"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </svg>

                      <p className="relative z-10 font-['Dancing_Script',cursive] text-2xl sm:text-[26px] text-[#221A1D] leading-relaxed whitespace-pre-line">
                        {letter.trim() || "Another year with you, and I'd choose you again..."}
                      </p>

                      <div className="relative z-10 mt-5 flex items-center justify-end gap-2 font-['Dancing_Script',cursive] text-2xl text-[#8A394C]">
                        <span>♥</span>
                        <span>{safeSender}</span>
                      </div>
                    </div>

                    {voiceNote.audioDataUrl && (
                      <div className="bg-white rounded-2xl border border-[#EEDADF] p-3.5 shadow-2xs mb-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const audio = previewVoiceAudioRef.current;
                            if (!audio) return;
                            if (isPlayingVoiceNote) {
                              audio.pause();
                              setIsPlayingVoiceNote(false);
                            } else {
                              audio
                                .play()
                                .then(() => setIsPlayingVoiceNote(true))
                                .catch(() => showToast('Tap again to play recorded audio.', 'error'));
                            }
                          }}
                          className="w-10 h-10 rounded-full bg-[#C83755] hover:bg-[#A82A43] text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-xs active:scale-95 transition cursor-pointer"
                        >
                          {isPlayingVoiceNote ? '❚❚' : '▶'}
                        </button>
                        <div className="flex-1 flex items-center justify-between gap-1 overflow-hidden">
                          {[12, 24, 16, 30, 20, 28, 14, 32, 18, 26, 12, 24, 16, 30, 22, 14, 28, 18, 26, 12, 24, 16, 28, 20, 14, 22, 16, 12].map(
                            (h, i) => (
                              <span
                                key={i}
                                style={{ height: `${h}px` }}
                                className={`w-1 rounded-full transition-all ${
                                  isPlayingVoiceNote && i % 2 === 0 ? 'bg-[#C83755] animate-pulse' : 'bg-[#D9A7B2]'
                                }`}
                              />
                            )
                          )}
                        </div>
                        <span className="text-xs font-bold text-[#6E5E63] tabular-nums shrink-0">
                          {formatSec(voiceCurrentTime || voiceNote.durationSec || Math.round(voiceDuration) || 8)}
                        </span>
                        <audio
                          ref={previewVoiceAudioRef}
                          src={voiceNote.audioDataUrl}
                          onLoadedMetadata={(e) => setVoiceDuration(e.currentTarget.duration || voiceNote.durationSec)}
                          onTimeUpdate={(e) => setVoiceCurrentTime(e.currentTarget.currentTime)}
                          onEnded={() => {
                            setIsPlayingVoiceNote(false);
                            setVoiceCurrentTime(0);
                          }}
                          className="hidden"
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setRedrawCounter((c) => c + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#EEDADF] text-xs font-bold text-[#221A1D] hover:border-[#7A2E3F] cursor-pointer"
                    >
                      <span>✎</span>
                      <span>Redraw</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      stopPreviewVoicePlayback();
                      nextPreviewScene();
                    }}
                    className="w-full mt-6 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Keep going
                  </button>
                </div>
              )}

              {/* Scene 12: Forever Meter, Fireworks & Keepsake Card */}
              {previewScene === 12 && (
                <>
                  {!foreverNoted && !showFireworks && (
                    <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 bg-[#FAF4F1]">
                      <div className="w-full bg-white rounded-3xl border border-[#EEDADF] p-6 shadow-sm">
                        <div className="text-xs font-medium text-[#8D7B81] mb-1.5">One question, {safePartner}</div>
                        <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-bold text-[#221A1D] leading-snug mb-6">
                          Will you keep choosing me, for every year after this one?
                        </h2>

                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-bold text-[#7A2E3F]">Forever meter</span>
                          <span className="text-[#8D7B81] tabular-nums">{foreverMeter}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#F3E6E9] overflow-hidden mb-1.5">
                          <div
                            className="h-full bg-gradient-to-r from-[#7A2E3F] to-[#D63A54] transition-all duration-300"
                            style={{ width: `${foreverMeter}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-[#8D7B81] mb-6">Take your time.</div>

                        <button
                          type="button"
                          onClick={() => {
                            playUnlockChord();
                            setForeverMeter(100);
                            setForeverNoted(true);
                          }}
                          className="w-full py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.98] flex items-center justify-center gap-2 mb-3 cursor-pointer"
                        >
                          <span>♥</span>
                          <span>Always</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            setForeverMeter((m) => Math.min(90, m + 35));
                            showToast('The forever meter went up! Tap Always whenever you are ready.');
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#EEDADF] text-xs font-semibold text-[#6E5E63] hover:border-[#7A2E3F] cursor-pointer"
                        >
                          Not yet
                        </button>
                      </div>
                    </div>
                  )}

                  {foreverNoted && !showFireworks && (
                    <div className="flex-1 flex flex-col items-center justify-between px-6 py-10 text-center text-white anniv-night-sky relative overflow-hidden">
                      <div className="text-xs font-medium text-white/75">Forever. Noted.</div>

                      <div className="my-4 flex flex-col items-center">
                        <svg viewBox="0 0 280 180" className="w-64 h-44 mb-2">
                          <circle cx="65" cy="52" r="3" fill="#FF758F" />
                          <line x1="65" y1="52" x2="45" y2="30" stroke="#FF758F" strokeWidth="1.5" />
                          <line x1="65" y1="52" x2="88" y2="32" stroke="#FFB3C1" strokeWidth="1.5" />
                          <line x1="65" y1="52" x2="65" y2="22" stroke="#FFE5EC" strokeWidth="1.5" />
                          <circle cx="215" cy="48" r="3" fill="#FFD166" />
                          <line x1="215" y1="48" x2="195" y2="26" stroke="#FFD166" strokeWidth="1.5" />
                          <line x1="215" y1="48" x2="236" y2="28" stroke="#FF758F" strokeWidth="1.5" />
                          <line x1="215" y1="48" x2="215" y2="18" stroke="#FFFFFF" strokeWidth="1.5" />
                        </svg>

                        <div className="px-4 py-2 rounded-2xl bg-white/95 text-[#221A1D] shadow-lg inline-flex items-center gap-2 -mt-20 mb-14">
                          <span className="text-2xl">🐻‍❄️🌹</span>
                          <span className="font-['Dancing_Script',cursive] text-2xl text-[#7A2E3F]">for you</span>
                        </div>
                      </div>

                      <div className="relative z-10 w-full max-w-[330px]">
                        <div className="font-['Dancing_Script',cursive] text-2xl text-amber-200/90 mb-1">
                          Forever, noted.
                        </div>
                        <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-white mb-1.5">
                          Happy anniversary
                        </h2>
                        <p className="text-xs text-white/75 mb-6">
                          Here&apos;s to year {stats.nthNumber}, and every one after it.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            playStepAdvance();
                            setShowFireworks(true);
                          }}
                          className="w-full py-3.5 px-6 rounded-2xl bg-[#8A3246] hover:bg-[#732638] text-white font-bold text-sm shadow-lg transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>🎁</span>
                          <span>See your keepsake</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {showFireworks && (
                    <div className="flex-1 flex flex-col justify-between px-5 py-7 bg-[#FAF4F1]">
                      <div>
                        <div className="text-xs text-[#8D7B81] mb-1">Tilt it in the light</div>
                        <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#221A1D] mb-5">
                          A <span className="italic text-[#7A2E3F]">keepsake</span>
                        </h2>

                        <div
                          ref={keepsakeCardRef}
                          onMouseMove={(e) => handleKeepsakeTilt(e.clientX, e.clientY)}
                          onMouseLeave={() => setTiltState({ rx: 0, ry: 0, sx: 50, sy: 50 })}
                          onTouchMove={(e) => {
                            if (e.touches[0]) handleKeepsakeTilt(e.touches[0].clientX, e.touches[0].clientY);
                          }}
                          onTouchEnd={() => setTiltState({ rx: 0, ry: 0, sx: 50, sy: 50 })}
                          style={{
                            transform: `perspective(800px) rotateX(${tiltState.rx.toFixed(1)}deg) rotateY(${tiltState.ry.toFixed(1)}deg)`,
                            background: `radial-gradient(circle at ${tiltState.sx.toFixed(0)}% ${tiltState.sy.toFixed(0)}%, rgba(255,250,240,0.95), #F3E3DC 72%)`,
                          }}
                          className="relative mx-auto w-full max-w-[320px] rounded-2xl border-2 border-[#D4B475] p-6 shadow-xl transition-transform duration-150 select-none"
                        >
                          <div className="border border-[#E5CFA2] rounded-xl p-5 text-center">
                            <div className="text-[11px] tracking-widest uppercase text-[#8D7B81] mb-2">
                              A keepsake for
                            </div>
                            <div className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#221A1D]">
                              {safePartner}
                            </div>
                            <div className="font-['Dancing_Script',cursive] text-xl text-[#8A394C] my-0.5">
                              and
                            </div>
                            <div className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#221A1D] mb-3">
                              {safeSender}
                            </div>
                            <div className="text-xs text-[#6E5E63] mb-5">
                              {stats.years} {stats.years === 1 ? 'year' : 'years'}, since {stats.formattedDate}
                            </div>
                            <div className="grid grid-cols-3 gap-2 border-t border-b border-[#EEDADF] py-3 mb-4 tabular-nums">
                              <div>
                                <div className="text-base font-extrabold text-[#221A1D]">{photos.length}</div>
                                <div className="text-[11px] text-[#8D7B81]">photos</div>
                              </div>
                              <div>
                                <div className="text-base font-extrabold text-[#221A1D]">{promises.length}</div>
                                <div className="text-[11px] text-[#8D7B81]">promises</div>
                              </div>
                              <div>
                                <div className="text-base font-extrabold text-[#221A1D]">{activeReasons.length}</div>
                                <div className="text-[11px] text-[#8D7B81]">reasons</div>
                              </div>
                            </div>
                            <div className="font-['Dancing_Script',cursive] text-2xl text-[#8A394C]">
                              {safeSender}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => enterPreviewScene(0)}
                          className="w-full mt-5 py-3 px-4 rounded-2xl bg-white border border-[#EEDADF] hover:border-[#7A2E3F] text-xs font-bold text-[#221A1D] shadow-2xs transition cursor-pointer"
                        >
                          Watch it again
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          stopPreviewVoicePlayback();
                          playStepAdvance();
                          setScreen('checkout');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full mt-5 py-3.5 px-6 rounded-2xl bg-[#7A2E3F] hover:bg-[#642332] text-white font-bold text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                      >
                        Send it
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          </>
        )}

        {/* 6. bKash CHECKOUT SCREEN */}
        {screen === 'checkout' && (
          <>
            {renderTopBar({
              showBack: true,
              onBack: () => enterPreviewScene(12),
              centerBadge: <span className="text-xs font-bold text-[#7A2E3F]">bKash Checkout</span>,
              showCheckoutShortcut: false,
            })}

            <main className="flex-1 px-5 pt-4 pb-12 space-y-4">
              <div className="bg-white rounded-3xl border border-[#EEDADF] p-4 shadow-2xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#FCE8ED] text-[#7A2E3F] flex items-center justify-center text-xl">
                    💍
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8D7B81]">Your gift</div>
                    <div className="font-['Playfair_Display',Georgia,serif] text-lg font-bold text-[#221A1D]">
                      Anniversary surprise for {safePartner}
                    </div>
                    <div className="text-[11px] text-[#6E5E63]">
                      From {safeSender} · {stats.ordinal} anniversary
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => enterPreviewScene(12)}
                  className="w-8 h-8 rounded-full bg-[#FAF4F1] text-[#6E5E63] hover:text-[#221A1D] font-bold text-xs flex items-center justify-center cursor-pointer"
                  title="Back to keepsake"
                >
                  ✕
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-[#EEDADF] p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDECEF] text-[#7A2E3F] text-[11px] font-bold">
                    Launch offer · 80% off
                  </span>
                  <span className="text-xs font-semibold text-[#6E5E63]">
                    <s className="text-[#A8969C] mr-1.5">৳499</s> -৳400
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-sm font-bold text-[#221A1D]">To pay</span>
                  <span className="text-2xl font-extrabold text-[#221A1D] tabular-nums">৳{GIFT_PRICE_BDT}</span>
                </div>

                <ul className="space-y-1.5 text-xs text-[#4A3B40] border-t border-[#F4E7EB] pt-3">
                  <li className="flex items-center gap-2">
                    <span className="text-[#2E8B57] font-bold">✓</span>
                    <span>A private page made only for {safePartner}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#2E8B57] font-bold">✓</span>
                    <span>Opens on any phone, no app needed</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#2E8B57] font-bold">✓</span>
                    <span>Stays live for 90 days</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl bg-white border-2 border-[#E2136E]/40 overflow-hidden shadow-sm">
                <div className="bg-[#E2136E] text-white px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-white text-[#E2136E] font-extrabold text-sm flex items-center justify-center">
                      b
                    </span>
                    <div>
                      <div className="text-sm font-extrabold leading-tight">bKash Payment</div>
                      <div className="text-[11px] text-white/85">Send Money / Payment in Bangladesh</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                    ৳{GIFT_PRICE_BDT} BDT
                  </span>
                </div>

                <div className="p-4 space-y-4">
                  <div className="rounded-2xl bg-[#FFF4F9] border border-[#F7C2DA] p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#E2136E] uppercase tracking-wider">
                        bKash Account Number
                      </div>
                      <div className="text-lg font-extrabold text-[#221A1D] tabular-nums tracking-wide mt-0.5">
                        {BKASH_NUMBER}
                      </div>
                      <div className="text-[11px] text-[#6E5E63] mt-0.5">
                        Send <strong>৳{GIFT_PRICE_BDT}</strong> to this number, then enter your sender number &amp;
                        TxnID below.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(BKASH_NUMBER, `bKash number ${BKASH_NUMBER} copied!`)}
                      className="px-3 py-2 rounded-xl bg-[#E2136E] hover:bg-[#C60F5E] text-white text-xs font-bold shrink-0 active:scale-95 transition cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>

                  <div className="text-xs text-[#5A4A50] bg-[#FAF4F1] rounded-2xl p-3 space-y-1 border border-[#EEDADF]">
                    <div className="font-bold text-[#221A1D]">How to pay via bKash:</div>
                    <div>1. Open your bKash App or dial <strong>*247#</strong></div>
                    <div>
                      2. Choose <strong>Send Money</strong> and enter <strong>{BKASH_NUMBER}</strong>
                    </div>
                    <div>
                      3. Enter amount <strong>৳{GIFT_PRICE_BDT}</strong> &amp; complete with your PIN
                    </div>
                    <div>
                      4. Copy the <strong>TxnID</strong> from confirmation and paste below
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#221A1D] mb-1.5">
                      Your bKash Account Number (যে নম্বর থেকে টাকা পাঠিয়েছেন) <span className="text-[#E2136E]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={senderBkashNumber}
                      placeholder="e.g. 017XXXXXXXX"
                      onChange={(e) => setSenderBkashNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1] border border-[#E5CBD2] text-sm font-semibold text-[#221A1D] focus:outline-none focus:border-[#E2136E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#221A1D] mb-1.5">
                      bKash Transaction ID (TxnID) <span className="text-[#E2136E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={txnId}
                      placeholder="e.g. B8K4M92XYZ"
                      onChange={(e) => setTxnId(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F1] border border-[#E5CBD2] text-sm font-bold uppercase text-[#221A1D] tracking-wider focus:outline-none focus:border-[#E2136E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-[#6E5E63] mb-1">
                        Your WhatsApp number (optional)
                      </label>
                      <input
                        type="tel"
                        value={whatsappNumber}
                        placeholder="+880 17XXXXXXXX"
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs text-[#221A1D] focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6E5E63] mb-1">Email (optional)</label>
                      <input
                        type="email"
                        value={email}
                        placeholder="you@example.com"
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FAF4F1] border border-[#EEDADF] text-xs text-[#221A1D] focus:outline-none focus:border-[#7A2E3F]"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#5A4A50] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={sendWhatsappLink}
                      onChange={(e) => setSendWhatsappLink(e.target.checked)}
                      className="mt-0.5 rounded accent-[#E2136E]"
                    />
                    <span>Send my OurMoments Anniversary gift link on WhatsApp</span>
                  </label>

                  <button
                    type="button"
                    onClick={confirmBkashOrder}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#E2136E] hover:bg-[#C60F5E] text-white font-extrabold text-sm sm:text-base shadow-md transition active:scale-[0.99] cursor-pointer"
                  >
                    Confirm Payment &amp; Generate Link · ৳{GIFT_PRICE_BDT}
                  </button>
                </div>
              </div>

              {lastConfirmedOrder && (
                <div className="rounded-3xl bg-[#F2FBF5] border border-[#A8DFBC] p-4 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1E6B42] uppercase tracking-wider">
                      ✓ Payment Submitted
                    </span>
                    <span className="text-[11px] font-bold text-[#1E6B42]">{lastConfirmedOrder.createdAt}</span>
                  </div>
                  <div className="text-xs text-[#221A1D] space-y-1">
                    <div>
                      <strong>To bKash:</strong> {BKASH_NUMBER} (৳{GIFT_PRICE_BDT})
                    </div>
                    <div>
                      <strong>From bKash:</strong> {lastConfirmedOrder.senderBkashNumber}
                    </div>
                    <div>
                      <strong>TxnID:</strong>{' '}
                      <span className="font-extrabold text-[#7A2E3F]">{lastConfirmedOrder.txnId}</span>
                    </div>
                    <div>
                      <strong>Gift PIN:</strong> <span className="font-bold">{lastConfirmedOrder.pin}</span>
                    </div>
                  </div>
                  <div className="pt-2 space-y-2">
                    {lastConfirmedOrder.waUrl && (
                      <a
                        href={lastConfirmedOrder.waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 no-underline"
                      >
                        📲 Send Full Details &amp; Photos on WhatsApp
                      </a>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            lastConfirmedOrder.fullText ||
                              `Gift for ${safePartner} | PIN: ${lastConfirmedOrder.pin} | bKash TxnID: ${lastConfirmedOrder.txnId}`,
                            'Full order details copied!'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#1E6B42] text-white text-xs font-bold cursor-pointer"
                      >
                        Copy Full Summary
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          unlockOccasionAudio();
                          setLockEnteredDigits([]);
                          setLockErrorShake(false);
                          setScreen('pin_lock');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#A8DFBC] text-[#1E6B42] text-xs font-bold cursor-pointer"
                      >
                        Test PIN Lock
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {savedOrders.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#EEDADF] p-3.5 text-xs text-[#6E5E63]">
                  <div className="font-bold text-[#221A1D] mb-1.5">
                    Saved bKash Submissions ({savedOrders.length})
                  </div>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {savedOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between py-1 border-b border-[#F7ECEB] last:border-0"
                      >
                        <span>
                          From <strong>{ord.senderBkashNumber}</strong> · TxnID:{' '}
                          <strong className="text-[#E2136E]">{ord.txnId}</strong>
                        </span>
                        <span className="text-[11px] text-[#8D7B81]">৳{ord.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </main>
          </>
        )}
      </div>
    </div>
  );
}
