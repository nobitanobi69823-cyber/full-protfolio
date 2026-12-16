import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { copyFullOrderText, triggerWhatsAppSend } from '../utils/whatsappOrder';
import birthdayCardImg from '../assets/images/birthday_gift_card_1797317267672.jpg';

interface BirthdayProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

interface PhotoEntry {
  src: string;
  cap: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  c: string;
  r: number;
  sq: boolean;
  l: number;
  rot: number;
  vr: number;
}

type ViewMode = 'wizard' | 'craft' | 'lockv' | 'stage';
type StageScene = 'pull' | 'cake' | 'pop' | 'mem' | 'letter' | 'frame' | 'end';

const CONFIG = {
  brand: 'Gift',
  price: 99,
  currency: '৳',
  bkashNumber: '01799615706',
  ownerWhatsApp: '8801799615706',
};

const CAKES = [
  { n: 'Midnight Chocolate', d: 'Rich, dark & dreamy', e: '🍫', bg: '#6b3f2f', c1: '#6b3f2f', c2: '#7a4a37' },
  { n: 'Strawberry Blush', d: 'Soft, sweet & rosy', e: '🍰', bg: '#ffd3df', c1: '#e98aa4', c2: '#f2a4b8' },
  { n: 'Vanilla Gold', d: 'Classic, warm & glowing', e: '🧁', bg: '#fde7a8', c1: '#f1c862', c2: '#f6d98a' },
];

const BAL_PH = [
  'e.g. Your laugh is my favourite sound',
  'e.g. You make bad days better',
  'e.g. Nobody listens like you do',
  'e.g. You inspire me every day',
  'e.g. Life with you is a celebration',
];

const BAL_SP = [
  'Your laugh is my favourite sound',
  'You make ordinary days feel special',
  "You believed in me when I didn't",
  'The world is kinder with you in it',
  'You remember the little things I forget',
  'My worst days get shorter when you call',
];

const L_SP = [
  'I keep thinking about how lucky I got with you. You have seen me at my worst and stayed anyway, and I do not say thank you nearly enough for that 🤍 This year, I hope life is gentle with you…',
  'Every year I try to find the perfect words and every year I fall short, so here is the honest version: You make my most ordinary days feel worth remembering 🎂 Happy birthday, my favourite person.',
];

const COLS = ['#ff6b9a', '#ffd166', '#06d6a0', '#8b7cf6', '#ff8a5c', '#4cc9f0', '#ffffff'];
const BC = ['#2ec4b6', '#ff7f6b', '#f4c542', '#a78bfa', '#ff6fa5'];
const BRC = ['#f4c542', '#ff6fa5', '#8b7cf6', '#2ec4b6', '#ff9a3c'];

export default function Birthday({ onNavigate, initialName = 'Nusrat' }: BirthdayProps) {
  const [view, setView] = useState<ViewMode>('wizard');
  const [step, setStep] = useState(1);

  // Builder state
  const [name, setName] = useState(initialName);
  const [you, setYou] = useState('Rahul');
  const [age, setAge] = useState('');
  const [cake, setCake] = useState(0);
  const [bal, setBal] = useState<string[]>(['', '', '', '', '']);
  const [usedSparks, setUsedSparks] = useState<number[]>([]);
  const [photos, setPhotos] = useState<PhotoEntry[]>([
    { src: birthdayCardImg, cap: 'Birthday wishes for Nusrat 🎂' },
  ]);
  const [letter, setLetter] = useState('');
  const [pinLen, setPinLen] = useState<4 | 6>(4);
  const [pin, setPin] = useState<string[]>(['', '', '', '']);
  const [pinShow, setPinShow] = useState(false);
  const [hint, setHint] = useState('');

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const balToastShownRef = useRef(false);

  // Crafting state
  const [craftVisibleCount, setCraftVisibleCount] = useState(0);
  const [craftProgress, setCraftProgress] = useState(0);

  // Lock screen state
  const [lkVals, setLkVals] = useState<string[]>(['', '', '', '']);
  const [lkError, setLkError] = useState(false);
  const [lkShake, setLkShake] = useState(false);

  // Audio
  const [soundOn, setSoundOn] = useState(true);
  const soundOnRef = useRef(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Stage state
  const [scene, setScene] = useState<StageScene>('pull');
  const sceneRef = useRef<StageScene>('pull');
  const stageTimersRef = useRef<number[]>([]);

  // Pull scene state
  const [pullHintVisible, setPullHintVisible] = useState(true);
  const [raysOn, setRaysOn] = useState(false);
  const [washOn, setWashOn] = useState(false);
  const [washFade, setWashFade] = useState(false);
  const [washStep, setWashStep] = useState({ wm: false, h1: false, h2: false, ul: false, ws: false });
  const [orbOn, setOrbOn] = useState(false);
  const [bdayCardOn, setBdayCardOn] = useState(false);
  const [heartStyle, setHeartStyle] = useState<React.CSSProperties>({});
  const [bowPullD, setBowPullD] = useState(6);
  const [bowWithArrow, setBowWithArrow] = useState(true);
  const [bowHidden, setBowHidden] = useState(false);
  const [flyingArrow, setFlyingArrow] = useState<{ x: number; y: number } | null>(null);
  const [bowGeom, setBowGeom] = useState({ W: 390, H: 740, bx: 78, by: 547, hx: 195, hy: 222, ang: -1 });

  // Cake scene state
  const [cakeLayers, setCakeLayers] = useState({ l1: false, l2: false, l3: false, icing: false, stick: false, flame: false, hb: false });
  const [cakeCap, setCakeCap] = useState('Baking something sweet…');
  const [cakeReady, setCakeReady] = useState(false);

  // Balloons pop scene state
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [revealedReasons, setRevealedReasons] = useState<{ id: number; text: string }[]>([]);

  // Memories scene state
  const [memDot, setMemDot] = useState(0);

  // Letter scene state
  const [letterOpened, setLetterOpened] = useState(false);
  const [typedLetterCount, setTypedLetterCount] = useState(0);
  const [letterDone, setLetterDone] = useState(false);

  // Pay sheet state
  const [payOpen, setPayOpen] = useState(false);
  const [paySeconds, setPaySeconds] = useState(600);
  const [waPhone, setWaPhone] = useState('');
  const [waPhoneErr, setWaPhoneErr] = useState(false);
  const [payEmail, setPayEmail] = useState('');
  const [trxId, setTrxId] = useState('');
  const [trxErr, setTrxErr] = useState(false);
  const [sendWaChecked, setSendWaChecked] = useState(false);
  const [copiedBkash, setCopiedBkash] = useState(false);
  const [paySubmittedUrl, setPaySubmittedUrl] = useState<string | null>(null);
  const [payOrderText, setPayOrderText] = useState('');
  const [copiedOrderText, setCopiedOrderText] = useState(false);

  // Refs
  const wizardBodyRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const lkPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const pullSceneRef = useRef<HTMLDivElement>(null);
  const treeCanvasRef = useRef<HTMLCanvasElement>(null);
  const leafCanvasRef = useRef<HTMLCanvasElement>(null);
  const balClusterCanvasRef = useRef<HTMLCanvasElement>(null);
  const reasonsEndRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);

  const particlesRef = useRef<Particle[]>([]);
  const fxRafRef = useRef<number>(0);
  const pullRafRef = useRef<number>(0);
  const hvRef = useRef({ fired: false, drag: false, d: 6, sx: 0, sy: 0, moved: false });

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  useOccasionMusic('birthday', view === 'lockv' || view === 'stage', soundOn);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const clearStageTimers = useCallback(() => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
    if (pullRafRef.current) {
      cancelAnimationFrame(pullRafRef.current);
      pullRafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearStageTimers();
      if (fxRafRef.current) cancelAnimationFrame(fxRafRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearStageTimers]);

  // WebAudio sound effects
  const tone = useCallback((freq: number, dur = 0.2, type: OscillatorType = 'sine', vol = 0.15, when = 0) => {
    if (!soundOnRef.current) return;
    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) audioCtxRef.current = new Ctx();
      }
      const a = audioCtxRef.current;
      if (!a) return;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol, a.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
      o.connect(g).connect(a.destination);
      o.start(a.currentTime + when);
      o.stop(a.currentTime + when + dur);
    } catch {
      // ignore audio errors
    }
  }, []);

  const sPop = useCallback(() => {
    tone(300, 0.08, 'square', 0.12);
    tone(120, 0.12, 'sine', 0.2);
  }, [tone]);

  const sChime = useCallback(() => {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.12));
  }, [tone]);

  // Confetti / Particles
  const fitFx = useCallback(() => {
    const fx = fxCanvasRef.current;
    if (!fx) return;
    const r = fx.getBoundingClientRect();
    const d = window.devicePixelRatio || 1;
    fx.width = r.width * d;
    fx.height = r.height * d;
    const fc = fx.getContext('2d');
    if (fc) fc.setTransform(d, 0, 0, d, 0, 0);
  }, []);

  const runParticleLoop = useCallback(() => {
    if (fxRafRef.current) return;
    const stepLoop = () => {
      const fx = fxCanvasRef.current;
      if (!fx) {
        fxRafRef.current = 0;
        return;
      }
      const fc = fx.getContext('2d');
      if (!fc) {
        fxRafRef.current = 0;
        return;
      }
      fc.clearRect(0, 0, fx.clientWidth, fx.clientHeight);
      particlesRef.current = particlesRef.current.filter((p) => {
        p.l -= 1;
        return p.l > 0;
      });
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.rot += p.vr;
        fc.globalAlpha = Math.min(1, p.l / 30);
        fc.fillStyle = p.c;
        fc.save();
        fc.translate(p.x, p.y);
        fc.rotate(p.rot);
        if (p.sq) {
          fc.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        } else {
          fc.beginPath();
          fc.arc(0, 0, p.r, 0, Math.PI * 2);
          fc.fill();
        }
        fc.restore();
      });
      fc.globalAlpha = 1;
      if (particlesRef.current.length > 0) {
        fxRafRef.current = requestAnimationFrame(stepLoop);
      } else {
        fxRafRef.current = 0;
      }
    };
    fxRafRef.current = requestAnimationFrame(stepLoop);
  }, []);

  const confetti = useCallback(
    (x: number, y: number, n = 70, spread = 1) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = (2 + Math.random() * 6) * spread;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 3,
          g: 0.15,
          c: COLS[i % COLS.length],
          r: 2 + Math.random() * 3,
          sq: Math.random() < 0.5,
          l: 90 + Math.random() * 60,
          rot: Math.random() * 6,
          vr: Math.random() * 0.3,
        });
      }
      runParticleLoop();
    },
    [runParticleLoop]
  );

  const rain = useCallback(
    (n = 50) => {
      const fx = fxCanvasRef.current;
      const w = fx ? fx.clientWidth : 400;
      for (let i = 0; i < n; i++) {
        particlesRef.current.push({
          x: Math.random() * w,
          y: -10 - Math.random() * 200,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 1 + Math.random() * 2.5,
          g: 0.01,
          c: COLS[i % COLS.length],
          r: 2 + Math.random() * 3,
          sq: Math.random() < 0.6,
          l: 260,
          rot: 0,
          vr: 0.1,
        });
      }
      runParticleLoop();
    },
    [runParticleLoop]
  );

  // Wizard helpers
  const nm = name.trim() || 'they';
  const nmDisplay = name.trim() || 'Nusrat';

  const stepMeta: [string, string][] = [
    ["Who's the birthday star?", "You're about to make someone's day unforgettable"],
    ['Pick their cake', `${nm} will light it, wish on it, and cut it.`],
    [
      'Fill the balloons',
      (() => {
        const c = bal.filter((b) => b.trim()).length;
        return c
          ? `${c} of 5 filled — ${nm} will pop each one`
          : "Each balloon hides one reason they're loved. They'll pop them one by one.";
      })(),
    ],
    [
      'Hang up some memories',
      `Up to 5 photos of ${nm}, strung on fairy lights. A caption like 'Goa, 2023' makes hearts melt.`,
    ],
    [
      'Write your birthday letter',
      `This is the part ${nm} will read twice — and remember forever.`,
    ],
    ['Lock your gift', `Only ${nm} can open it with this PIN.`],
  ];

  const isStepValid = (() => {
    switch (step) {
      case 1:
        return Boolean(name.trim() && you.trim());
      case 3:
        return bal.every((b) => b.trim().length > 0);
      case 5:
        return letter.trim().length > 0;
      case 6:
        return pin.length === pinLen && pin.every((d) => d !== '');
      default:
        return true;
    }
  })();

  const gotoStep = (n: number) => {
    setStep(n);
    if (wizardBodyRef.current) wizardBodyRef.current.scrollTop = 0;
  };

  const handleBalChange = (idx: number, val: string) => {
    const next = [...bal];
    next[idx] = val;
    setBal(next);
    const full = next.every((b) => b.trim().length > 0);
    if (full && !balToastShownRef.current) {
      balToastShownRef.current = true;
      showToast('BALLOONS_FULL');
    }
    if (!full) balToastShownRef.current = false;
  };

  const handleSparkTap = (sparkIdx: number, text: string) => {
    const emptyIdx = bal.findIndex((b) => !b.trim());
    if (emptyIdx < 0) {
      showToast('BALLOONS_FULL');
      return;
    }
    handleBalChange(emptyIdx, text);
    setUsedSparks((prev) => (prev.includes(sparkIdx) ? prev : [...prev, sparkIdx]));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((f) => {
      if (f.size > 5 * 1024 * 1024) {
        showToast('That photo is over 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => (prev.length >= 5 ? prev : [...prev, { src: reader.result as string, cap: '' }]));
        }
      };
      reader.readAsDataURL(f);
    });
    e.target.value = '';
  };

  const handlePinLenChange = (len: 4 | 6) => {
    setPinLen(len);
    setPin((prev) => Array.from({ length: len }, (_, i) => prev[i] || ''));
    setLkVals(Array.from({ length: len }, () => ''));
  };

  const handlePinInput = (
    idx: number,
    val: string,
    arr: string[],
    setArr: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>,
    len: number
  ) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...arr];
    next[idx] = clean;
    setArr(next);
    if (clean && refs.current[idx + 1]) {
      refs.current[idx + 1]?.focus();
    }
    if (idx === len - 1 && clean) {
      refs.current[idx]?.blur();
    }
  };

  const handlePinKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    arr: string[],
    setArr: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>
  ) => {
    if (e.key === 'Backspace' && !arr[idx] && refs.current[idx - 1]) {
      const next = [...arr];
      next[idx - 1] = '';
      setArr(next);
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePinPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    setArr: React.Dispatch<React.SetStateAction<string[]>>,
    len: number
  ) => {
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, len);
    if (!pasted) return;
    e.preventDefault();
    setArr(Array.from({ length: len }, (_, i) => pasted[i] || ''));
  };

  // Crafting flow
  const startCraft = () => {
    unlockOccasionAudio();
    setView('craft');
    setCraftVisibleCount(0);
    setCraftProgress(0);
  };

  useEffect(() => {
    if (view !== 'craft') return;
    const total = 6;
    const timers: number[] = [];
    for (let i = 0; i < total; i++) {
      timers.push(
        window.setTimeout(() => {
          setCraftVisibleCount(i + 1);
          setCraftProgress(((i + 1) / total) * 100);
        }, 500 + i * 650)
      );
    }
    timers.push(
      window.setTimeout(() => {
        setLkVals(Array.from({ length: pinLen }, () => ''));
        setLkError(false);
        setView('lockv');
        window.setTimeout(() => lkPinRefs.current[0]?.focus(), 50);
      }, 500 + total * 650 + 600)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [view, pinLen]);

  // Stage scene navigation
  const goScene = useCallback(
    (nextScene: StageScene) => {
      clearStageTimers();
      if (nextScene === 'mem' && photos.length === 0) {
        setScene('letter');
        sceneRef.current = 'letter';
        return;
      }
      setScene(nextScene);
      sceneRef.current = nextScene;
    },
    [clearStageTimers, photos.length]
  );

  const openGiftFromLock = () => {
    if (lkVals.join('') !== pin.join('') || lkVals.length !== pinLen) {
      setLkError(true);
      setLkShake(false);
      window.setTimeout(() => setLkShake(true), 10);
      return;
    }
    particlesRef.current = [];
    setView('stage');
    setTimeout(() => {
      fitFx();
      goScene('pull');
    }, 20);
  };

  // Scene: PULL setup & animations
  useEffect(() => {
    if (view !== 'stage' || scene !== 'pull') return;
    const sc = pullSceneRef.current;
    if (!sc) return;

    const W = sc.clientWidth;
    const H = sc.clientHeight;
    const bx = W * 0.2;
    const by = H * 0.74;
    const hx = W / 2;
    const hy = H * 0.3;
    const ang = Math.atan2(hy - by, hx - bx);
    setBowGeom({ W, H, bx, by, hx, hy, ang });

    hvRef.current = { fired: false, drag: false, d: 6, sx: 0, sy: 0, moved: false };
    setPullHintVisible(true);
    setRaysOn(false);
    setWashOn(false);
    setWashFade(false);
    setWashStep({ wm: false, h1: false, h2: false, ul: false, ws: false });
    setOrbOn(false);
    setBdayCardOn(false);
    setBowPullD(6);
    setBowWithArrow(true);
    setBowHidden(false);
    setFlyingArrow(null);
    setHeartStyle({
      left: `${hx}px`,
      top: `${hy - 35}px`,
      marginLeft: '-38px',
      opacity: 1,
      transform: 'none',
      transition: 'none',
      animation: 'bdayHpulse 1.6s ease-in-out infinite',
    });

    const d = window.devicePixelRatio || 1;
    [treeCanvasRef.current, leafCanvasRef.current].forEach((c) => {
      if (!c) return;
      c.width = W * d;
      c.height = H * d;
      c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    });
  }, [view, scene]);

  const bloomTree = useCallback((W: number, H: number, tipNodes: [number, number][] = []) => {
    const c = leafCanvasRef.current;
    if (!c) return;
    const x = c.getContext('2d');
    if (!x) return;
    const d = window.devicePixelRatio || 1;
    x.setTransform(d, 0, 0, d, 0, 0);

    const cx = W / 2;
    const cy = H * 0.31;
    const rx = Math.min(W * 0.42, H * 0.25);
    const ry = Math.min(W * 0.36, H * 0.22);

    interface Blossom {
      x: number;
      y: number;
      size: number;
      color: string;
      rot: number;
      delay: number;
    }

    const blossoms: Blossom[] = [];
    const cols = ['#ff3b7f', '#ff5d8f', '#ff7aa8', '#ff9bbf', '#ffb35c', '#f4c542', '#ff6f61', '#fb7185'];

    // 1. Anchor blossoms directly around outer tree branch tips so flowers spread across the whole tree
    tipNodes.forEach(([tx, ty], idx) => {
      const clusterCount = idx % 2 === 0 ? 3 : 2;
      for (let k = 0; k < clusterCount; k++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * 28;
        blossoms.push({
          x: tx + Math.cos(ang) * rad,
          y: ty + Math.sin(ang) * rad,
          size: 8.5 + Math.random() * 7.5,
          color: cols[Math.floor(Math.random() * cols.length)],
          rot: (Math.random() - 0.5) * 0.7,
          delay: Math.max(0, (H * 0.56 - ty) / (H * 0.5)) * 0.45 + Math.random() * 0.25,
        });
      }
    });

    // 2. Fill wide lush heart canopy across the upper branches
    let attempts = 0;
    while (blossoms.length < 300 && attempts < 2200) {
      attempts += 1;
      const px = (Math.random() * 2 - 1) * 1.28;
      const py = (Math.random() * 2 - 1) * 1.28;
      if (Math.pow(px * px + py * py - 1, 3) - px * px * py * py * py < 0) {
        const bx = cx + px * rx * 0.88;
        const by = cy - py * ry * 0.88 + ry * 0.06;
        blossoms.push({
          x: bx,
          y: by,
          size: 8 + Math.random() * 8.5,
          color: cols[Math.floor(Math.random() * cols.length)],
          rot: (Math.random() - 0.5) * 0.65,
          delay: Math.max(0, (H * 0.55 - by) / (H * 0.5)) * 0.45 + Math.random() * 0.35,
        });
      }
    }

    blossoms.sort((a, b) => a.delay - b.delay);

    const drawHeartBlossom = (bx: number, by: number, size: number, col: string, rot: number, alpha: number) => {
      if (size <= 0.4) return;
      x.save();
      x.globalAlpha = alpha;
      x.translate(bx, by);
      x.rotate(rot);
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(0, size * 0.28);
      x.bezierCurveTo(-size * 0.55, -size * 0.45, -size * 1.15, size * 0.12, 0, size * 0.92);
      x.bezierCurveTo(size * 1.15, size * 0.12, size * 0.55, -size * 0.45, 0, size * 0.28);
      x.closePath();
      x.fill();

      x.fillStyle = 'rgba(255,255,255,0.45)';
      x.beginPath();
      x.ellipse(-size * 0.32, size * 0.14, size * 0.18, size * 0.1, -0.5, 0, Math.PI * 2);
      x.fill();
      x.restore();
    };

    const startTime = performance.now();
    const totalAnimMs = 1750;
    const animateBloom = (now: number) => {
      if (sceneRef.current !== 'pull') return;
      const progress = Math.min(1, (now - startTime) / totalAnimMs);
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);

      for (const b of blossoms) {
        const local = Math.max(0, Math.min(1, (progress - b.delay) / 0.35));
        if (local <= 0) continue;
        // Soft spring ease-out so each heart flower blooms open cleanly
        const ease = 1 - Math.pow(1 - local, 3);
        const popScale = ease < 0.7 ? ease * 1.18 : 0.826 + (ease - 0.7) * 0.58;
        drawHeartBlossom(b.x, b.y, b.size * Math.min(1.08, popScale), b.color, b.rot, Math.min(0.95, local * 1.15));
      }

      if (progress < 1) {
        pullRafRef.current = requestAnimationFrame(animateBloom);
      }
    };
    pullRafRef.current = requestAnimationFrame(animateBloom);
  }, []);

  const growTree = useCallback(() => {
    const { W, H } = bowGeom;
    const c = treeCanvasRef.current;
    if (!c) return;
    const x = c.getContext('2d');
    if (!x) return;
    const d = window.devicePixelRatio || 1;
    const segs: { x1: number; y1: number; x2: number; y2: number; w: number; t0: number; t1: number }[] = [];
    const tipNodes: [number, number][] = [];
    const trunkTop = H * 0.58;
    segs.push({ x1: W / 2, y1: H, x2: W / 2, y2: trunkTop, w: 7.5, t0: 0, t1: 0.18 });
    const br = (px: number, py: number, a: number, len: number, w: number, depth: number, t: number) => {
      if (depth > 6) return;
      for (const sg of [-1, 1]) {
        const na = a + sg * (0.28 + Math.random() * 0.22);
        const nl = len * (0.72 + Math.random() * 0.1);
        const nx = px + Math.sin(na) * nl;
        const ny = py - Math.cos(na) * nl;
        segs.push({ x1: px, y1: py, x2: nx, y2: ny, w: Math.max(1.1, w * 0.68), t0: t, t1: t + 0.13 });
        if (depth >= 4) {
          tipNodes.push([nx, ny]);
        }
        br(nx, ny, na, nl, w * 0.68, depth + 1, t + 0.13);
      }
    };
    br(W / 2, trunkTop, 0, H * 0.15, 7, 1, 0.18);

    const dur = 2600;
    const t0 = performance.now();
    const frame = (now: number) => {
      if (sceneRef.current !== 'pull') return;
      const t = Math.min(1, (now - t0) / dur);
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      x.lineCap = 'round';
      x.strokeStyle = '#5a2f2b';
      for (const s of segs) {
        const p = Math.max(0, Math.min(1, (t - s.t0) / (s.t1 - s.t0)));
        if (p <= 0) continue;
        x.lineWidth = s.w;
        x.beginPath();
        x.moveTo(s.x1, s.y1);
        x.lineTo(s.x1 + (s.x2 - s.x1) * p, s.y1 + (s.y2 - s.y1) * p);
        x.stroke();
      }
      if (t < 1) {
        pullRafRef.current = requestAnimationFrame(frame);
      } else {
        setRaysOn(true);
        bloomTree(W, H, tipNodes);
        sChime();
        stageTimersRef.current.push(
          window.setTimeout(() => {
            setBdayCardOn(true);
          }, 1900)
        );
      }
    };
    pullRafRef.current = requestAnimationFrame(frame);
  }, [bloomTree, bowGeom, sChime]);

  const hitHeart = useCallback(() => {
    const { hx, hy, H } = bowGeom;
    setFlyingArrow(null);
    sPop();
    confetti(hx, hy, 70, 1.1);
    setHeartStyle({
      left: `${hx}px`,
      top: `${hy - 35}px`,
      marginLeft: '-38px',
      opacity: 1,
      animation: 'none',
      transition: 'transform 0.22s ease-out',
      transform: 'scale(1.25, 0.85)',
    });

    const addT = (fn: () => void, ms: number) => {
      stageTimersRef.current.push(window.setTimeout(fn, ms));
    };

    addT(() => {
      setHeartStyle({
        left: `${hx}px`,
        top: `${hy - 35}px`,
        marginLeft: '-38px',
        opacity: 1,
        animation: 'none',
        transition: 'transform 0.7s cubic-bezier(0.5, 0, 0.8, 0.5)',
        transform: `translateY(${H * 0.62 - hy}px) scale(1.5, 0.32)`,
      });
    }, 230);

    addT(() => setWashOn(true), 1000);
    addT(() => setWashStep((s) => ({ ...s, wm: true })), 1900);
    addT(() => setWashStep((s) => ({ ...s, h1: true })), 2300);
    addT(() => setWashStep((s) => ({ ...s, h2: true })), 2800);
    addT(() => setWashStep((s) => ({ ...s, ul: true, ws: true })), 3400);
    addT(() => setOrbOn(true), 4800);
    addT(() => setWashFade(true), 5700);
    addT(() => {
      setHeartStyle((prev) => ({ ...prev, opacity: 0 }));
      setBowHidden(true);
      growTree();
    }, 6200);
  }, [bowGeom, confetti, growTree, sPop]);

  const launchArrow = useCallback(() => {
    if (hvRef.current.fired) return;
    hvRef.current.fired = true;
    sPop();
    setPullHintVisible(false);
    setBowWithArrow(false);

    const { bx, by, hx, hy, ang } = bowGeom;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const ex = hx - ux * 71;
    const ey = hy - uy * 71;
    const t0 = performance.now();
    const dur = 520;

    const fly = (now: number) => {
      if (sceneRef.current !== 'pull') return;
      let t = Math.min(1, (now - t0) / dur);
      t = Math.min(1, t * t + t * 0.5 * t);
      const x = bx + (ex - bx) * t;
      const y = by + (ey - by) * t;
      setFlyingArrow({ x, y });
      if (t < 1) {
        pullRafRef.current = requestAnimationFrame(fly);
      } else {
        hitHeart();
      }
    };
    pullRafRef.current = requestAnimationFrame(fly);
  }, [bowGeom, hitHeart, sPop]);

  // Scene: CAKE animations
  useEffect(() => {
    if (view !== 'stage' || scene !== 'cake') return;
    setCakeLayers({ l1: false, l2: false, l3: false, icing: false, stick: false, flame: false, hb: false });
    setCakeCap('Baking something sweet…');
    setCakeReady(false);

    const addT = (fn: () => void, ms: number) => stageTimersRef.current.push(window.setTimeout(fn, ms));
    addT(() => setCakeLayers((s) => ({ ...s, l1: true })), 300);
    addT(() => setCakeLayers((s) => ({ ...s, l2: true })), 700);
    addT(() => setCakeLayers((s) => ({ ...s, l3: true })), 1100);
    addT(() => setCakeLayers((s) => ({ ...s, icing: true })), 1700);
    addT(() => setCakeLayers((s) => ({ ...s, stick: true })), 1900);
    addT(() => {
      setCakeLayers((s) => ({ ...s, flame: true, hb: true }));
      const fx = fxCanvasRef.current;
      const r = fx ? fx.getBoundingClientRect() : { width: 400, height: 700 };
      confetti(r.width / 2, r.height * 0.5, 110, 1.4);
      rain(60);
      sChime();
      setCakeCap('Make a wish 🕯️');
    }, 3000);
    addT(() => {
      setCakeCap('tap anywhere to continue');
      setCakeReady(true);
    }, 4400);
  }, [view, scene, confetti, rain, sChime]);

  // Scene: POP reset
  useEffect(() => {
    if (view !== 'stage' || scene !== 'pop') return;
    setPoppedIds([]);
    setRevealedReasons([]);
  }, [view, scene]);

  useEffect(() => {
    if (revealedReasons.length > 0) {
      reasonsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [revealedReasons.length]);

  const handlePopBalloon = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (poppedIds.includes(idx)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = fxCanvasRef.current?.getBoundingClientRect();
    if (s) {
      confetti(r.left - s.left + 28, r.top - s.top + 36, 26, 0.7);
    }
    sPop();
    const nextPopped = [...poppedIds, idx];
    setPoppedIds(nextPopped);
    setRevealedReasons((prev) => [...prev, { id: idx, text: bal[idx] }]);
    if (nextPopped.length === 5) {
      stageTimersRef.current.push(window.setTimeout(() => sChime(), 500));
    }
  };

  // Scene: MEMORIES reset
  useEffect(() => {
    if (view !== 'stage' || scene !== 'mem') return;
    setMemDot(0);
    if (carRef.current) carRef.current.scrollLeft = 0;
  }, [view, scene]);

  // Scene: LETTER reset & typewriter
  useEffect(() => {
    if (view !== 'stage' || scene !== 'letter') return;
    setLetterOpened(false);
    setTypedLetterCount(0);
    setLetterDone(false);
  }, [view, scene]);

  useEffect(() => {
    if (view !== 'stage' || scene !== 'letter' || !letterOpened) return;
    if (typedLetterCount >= letter.length) {
      setLetterDone(true);
      return;
    }
    const id = window.setTimeout(() => {
      setTypedLetterCount((c) => c + 1);
    }, 38);
    stageTimersRef.current.push(id);
    return () => window.clearTimeout(id);
  }, [view, scene, letterOpened, typedLetterCount, letter.length]);

  // Scene: FRAME balloon cluster + auto advance
  useEffect(() => {
    if (view !== 'stage' || scene !== 'frame') return;
    const c = balClusterCanvasRef.current;
    if (c) {
      const x = c.getContext('2d');
      if (x) {
        x.clearRect(0, 0, 140, 130);
        [
          [40, 60, '#ff6fa5'],
          [70, 40, '#f4c542'],
          [100, 58, '#8b7cf6'],
          [60, 70, '#2ec4b6'],
          [88, 76, '#ff7a59'],
        ].forEach(([px, py, col]) => {
          const nx = px as number;
          const ny = py as number;
          x.strokeStyle = '#fff6';
          x.beginPath();
          x.moveTo(nx, ny + 22);
          x.lineTo(70, 130);
          x.stroke();
          x.fillStyle = col as string;
          x.beginPath();
          x.ellipse(nx, ny, 16, 20, 0, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#fff6';
          x.beginPath();
          x.ellipse(nx - 5, ny - 7, 4, 6, -0.5, 0, Math.PI * 2);
          x.fill();
        });
      }
    }
    const t = window.setTimeout(() => goScene('end'), 6500);
    stageTimersRef.current.push(t);
    return () => window.clearTimeout(t);
  }, [view, scene, goScene]);

  // Scene: END celebration + pay sheet
  useEffect(() => {
    if (view !== 'stage' || scene !== 'end') return;
    const fx = fxCanvasRef.current;
    const r = fx ? fx.getBoundingClientRect() : { width: 400, height: 700 };
    confetti(r.width / 2, r.height * 0.4, 120, 1.5);
    rain(80);
    sChime();
    const t = window.setTimeout(() => {
      setPaySeconds(600);
      setPaySubmittedUrl(null);
      setPayOpen(true);
    }, 3200);
    stageTimersRef.current.push(t);
    return () => window.clearTimeout(t);
  }, [view, scene, confetti, rain, sChime]);

  // Pay countdown timer
  useEffect(() => {
    if (!payOpen) return;
    const id = window.setInterval(() => {
      setPaySeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [payOpen]);

  // Resize listener for fx canvas
  useEffect(() => {
    const onResize = () => {
      if (view === 'stage') fitFx();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [view, fitFx]);

  const handleCopyBkash = () => {
    navigator.clipboard?.writeText(CONFIG.bkashNumber);
    setCopiedBkash(true);
    window.setTimeout(() => setCopiedBkash(false), 1800);
  };

  const handlePaySubmit = () => {
    const phValid = /^1[3-9]\d{8}$/.test(waPhone);
    const txClean = trxId.trim().toUpperCase();
    const txValid = /^[A-Z0-9]{6,14}$/.test(txClean);
    setWaPhoneErr(!phValid);
    setTrxErr(!txValid);
    if (!phValid || !txValid) return;

    const balloonLines = bal
      .map((b, idx) => `  ${idx + 1}. ${b.trim() || '(empty)'}`)
      .join('\n');
    const photoLines =
      photos.length > 0
        ? photos.map((p, idx) => `  ${idx + 1}. ${p.cap || `Photo ${idx + 1}`}`).join('\n')
        : '  None';

    const msg =
      `🎂 *NEW BIRTHDAY GIFT ORDER*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `👤 *For:* ${name.trim() || 'Nusrat'}\n` +
      `💝 *From:* ${you.trim() || 'Rahul'}\n` +
      `🎈 *Age Turning:* ${age.trim() || 'Not specified'}\n` +
      `🍰 *Cake Flavor:* ${CAKES[cake].n}\n\n` +
      `🎈 *5 Balloon Reasons:*\n${balloonLines}\n\n` +
      `💌 *Birthday Letter:*\n${letter.trim() || L_SP[0]}\n\n` +
      `📸 *Photos Selected (${photos.length}):*\n${photoLines}\n_(Please send your chosen photos right here in WhatsApp too!)_\n\n` +
      `🔐 *Unlock PIN:* ${pin.join('') || '1234'}\n` +
      `💡 *PIN Hint:* ${hint.trim() || 'None'}\n\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `💰 *Amount:* ${CONFIG.currency}${CONFIG.price} (bKash)\n` +
      `🧾 *bKash TrxID:* ${txClean}\n` +
      `📱 *Customer WhatsApp:* +880${waPhone}\n` +
      (payEmail.trim() ? `📧 *Email:* ${payEmail.trim()}\n` : '') +
      `✅ *Send Link on WhatsApp:* ${sendWaChecked ? 'Yes' : 'No'}`;

    const url = triggerWhatsAppSend(msg);
    setPayOrderText(msg);
    setCopiedOrderText(false);
    setPaySubmittedUrl(url);
  };

  const leaveStage = () => {
    clearStageTimers();
    particlesRef.current = [];
    setPayOpen(false);
    setView('lockv');
  };

  const craftItems = [
    `Baking the ${CAKES[cake].n} 🎂`,
    age ? `Lighting candles for turning ${age} 🕯️` : 'Lighting the candles 🕯️',
    'Filling 5 balloons with your words 🎈',
    `Hanging ${photos.length} memor${photos.length === 1 ? 'y' : 'ies'} on fairy lights 📸`,
    'Sealing your letter inside the card 💌',
    `Signed with love — ${you.trim()} ✍️`,
  ];

  const arrowAngleDeg = (bowGeom.ang * 180) / Math.PI;
  const currentCakeColors = CAKES[cake];

  return (
    <div className="bday-root min-h-screen bg-[#e9e1dc] flex justify-center">
      {/* ============ WIZARD ============ */}
      {view === 'wizard' && (
        <section className="fixed inset-0 flex flex-col max-w-[520px] mx-auto bg-white overflow-hidden shadow-[0_0_40px_#0003]">
          <div className="bg-[var(--peach)] px-5 pt-3.5 pb-4 relative flex-none overflow-hidden">
            <div className="absolute right-4 top-3.5 flex gap-[26px] text-[#e9a77f] text-[17px] opacity-80">
              <span>○</span>
              <span>🎁</span>
              <span>▷</span>
            </div>
            <div className="flex items-center gap-2 h-[34px]">
              <button
                type="button"
                onClick={() => (step > 1 ? gotoStep(step - 1) : onNavigate('projects'))}
                aria-label={step > 1 ? 'Previous step' : 'Back to Projects'}
                className="w-6 text-[20px] text-[var(--muted)] cursor-pointer hover:text-[var(--rust)] transition"
              >
                ‹
              </button>
              <div className="flex items-center gap-2 text-[12px] text-[#5b463d]">
                <i className="not-italic w-[30px] h-[30px] rounded-[9px] bg-white grid place-items-center shadow-[0_2px_6px_#0001] text-[15px]">
                  🎂
                </i>
                Birthday
              </div>
            </div>
            <div className="text-[44px] font-extrabold text-[var(--rust)] tracking-[-0.02em] leading-none mt-1.5">
              {String(step).padStart(2, '0')}
              <small className="text-[14px] font-normal text-[#c9a28f] ml-1 tracking-normal">/06</small>
            </div>
            <div className="text-[22px] font-bold mt-3.5 mb-1">{stepMeta[step - 1][0]}</div>
            <p className="text-[13.5px] text-[#6b5a52] leading-[1.5] m-0">{stepMeta[step - 1][1]}</p>
          </div>

          <div ref={wizardBodyRef} className="flex-1 overflow-y-auto px-5 pt-[22px] pb-[110px] relative">
            {/* Step 1 */}
            {step === 1 && (
              <div className="bday-rise">
                <div className="relative mb-[26px]">
                  <label className="absolute -top-2.5 left-3 bg-[var(--peach)] text-[var(--rust)] text-[10.5px] font-semibold px-2 py-0.5 rounded-t-[6px] z-10">
                    Their name
                  </label>
                  <input
                    className="w-full h-[50px] border-[1.5px] border-[var(--line)] focus:border-[var(--rust2)] focus:shadow-[0_0_0_3px_#cf4f2220] rounded-[12px] px-3.5 text-[15px] bg-white outline-none transition"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nusrat"
                    maxLength={30}
                    autoComplete="off"
                  />
                </div>
                <div className="relative mb-[26px]">
                  <label className="absolute -top-2.5 left-3 bg-[var(--peach)] text-[var(--rust)] text-[10.5px] font-semibold px-2 py-0.5 rounded-t-[6px] z-10">
                    Your name
                  </label>
                  <input
                    className="w-full h-[50px] border-[1.5px] border-[var(--line)] focus:border-[var(--rust2)] focus:shadow-[0_0_0_3px_#cf4f2220] rounded-[12px] px-3.5 text-[15px] bg-white outline-none transition"
                    value={you}
                    onChange={(e) => setYou(e.target.value)}
                    placeholder="e.g. Rahul"
                    maxLength={30}
                    autoComplete="off"
                  />
                </div>
                <div className="relative mb-[26px]">
                  <label className="absolute -top-2.5 left-3 bg-[var(--peach)] text-[var(--rust)] text-[10.5px] font-semibold px-2 py-0.5 rounded-t-[6px] z-10">
                    Turning age <em className="not-italic text-[#c9967e] font-normal">(optional)</em>
                  </label>
                  <input
                    className="w-full h-[50px] border-[1.5px] border-[var(--line)] focus:border-[var(--rust2)] focus:shadow-[0_0_0_3px_#cf4f2220] rounded-[12px] px-3.5 text-[15px] bg-white outline-none transition"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 22"
                    maxLength={3}
                  />
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="bday-rise">
                {CAKES.map((c, i) => (
                  <button
                    key={c.n}
                    type="button"
                    onClick={() => setCake(i)}
                    className={`flex items-center gap-3.5 w-full text-left border-[1.5px] rounded-[16px] p-3 mb-3.5 transition cursor-pointer ${
                      cake === i
                        ? 'border-[#e8a583] bg-white shadow-[0_6px_18px_#cf4f2222]'
                        : 'border-[#f6e3d8] bg-[#fffaf6]'
                    }`}
                  >
                    <div
                      className="w-[54px] h-[54px] rounded-[12px] grid place-items-center text-[28px]"
                      style={{ background: c.bg }}
                    >
                      {c.e}
                    </div>
                    <div>
                      <b className="text-[15px] block">{c.n}</b>
                      <span className="text-[12px] text-[var(--muted)]">{c.d}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div className="bday-rise">
                {bal.map((val, i) => {
                  const filled = val.trim().length > 0;
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-2 bg-white border-[1.5px] rounded-[16px] py-1.5 pl-2.5 pr-3 mb-3 shadow-[0_4px_12px_#0000000a] focus-within:border-[var(--rust2)] transition ${
                        filled ? 'border-[#f2c4b1]' : 'border-[#f3e6df]'
                      }`}
                    >
                      <span className={`text-[18px] w-[22px] text-center transition ${filled ? '' : 'grayscale opacity-45'}`}>
                        🎈
                      </span>
                      <input
                        maxLength={50}
                        value={val}
                        onChange={(e) => handleBalChange(i, e.target.value)}
                        placeholder={BAL_PH[i]}
                        className="flex-1 min-w-0 border-0 outline-none text-[14px] h-10 bg-transparent"
                      />
                      <small className="text-[10px] text-[#b9a59b]">{val.length}/50</small>
                    </div>
                  );
                })}

                <div className="text-center text-[10.5px] tracking-[0.14em] text-[#a98d80] font-semibold my-5 mb-3">
                  NEED A SPARK? TAP TO USE
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {BAL_SP.map((t, i) => {
                    const used = usedSparks.includes(i);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleSparkTap(i, t)}
                        className={`flex gap-2 text-left border-[1.5px] border-dashed border-[#f1c9b8] rounded-[12px] p-2.5 text-[12px] leading-[1.35] bg-[#fffaf7] transition cursor-pointer ${
                          used ? 'opacity-35 pointer-events-none' : ''
                        }`}
                      >
                        <i className="not-italic text-[var(--rust2)] font-bold">+</i>
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4 */}
            {step === 4 && (
              <div className="bday-rise">
                {photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-3.5 mb-3">
                    {photos.map((p, i) => (
                      <div key={i} className="bg-white rounded-[14px] shadow-[0_4px_14px_#0001] pb-2 relative overflow-hidden">
                        <img
                          src={p.src}
                          alt={`Memory ${i + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-[110px] object-cover block"
                        />
                        <span className="absolute left-1.5 top-1.5 bg-black/55 text-white text-[9px] px-1.5 py-0.5 rounded-[6px]">
                          ✓ Uploaded
                        </span>
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute right-1.5 top-1.5 w-[22px] h-[22px] rounded-full bg-black/55 text-white text-[13px] leading-none cursor-pointer"
                        >
                          ×
                        </button>
                        <input
                          maxLength={40}
                          placeholder="Caption…"
                          value={p.cap}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPhotos((prev) => prev.map((item, idx) => (idx === i ? { ...item, cap: val } : item)));
                          }}
                          className="w-full border-0 outline-none pt-[9px] px-2.5 text-[13px]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {photos.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-[1.5px] border-dashed border-[#ecd2c3] rounded-[18px] py-11 px-5 text-center w-full bg-[#fffdfb] cursor-pointer"
                  >
                    <div className="text-[28px]">🖼️</div>
                    <b className="block mt-2.5 mb-1 text-[14px]">Tap to add photos</b>
                    <span className="text-[11px] text-[#b9a59b]">JPG or PNG · under 5MB each</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  multiple
                  hidden
                  onChange={handlePhotoUpload}
                />

                {photos.length === 0 && (
                  <button
                    type="button"
                    onClick={() => gotoStep(5)}
                    className="block mx-auto mt-[26px] underline text-[#a08a7e] text-[13px] cursor-pointer"
                  >
                    Skip photos for now
                  </button>
                )}
              </div>
            )}

            {/* Step 5 */}
            {step === 5 && (
              <div className="bday-rise">
                <textarea
                  value={letter}
                  onChange={(e) => setLetter(e.target.value)}
                  maxLength={500}
                  placeholder={'Dear them,\n\nAnother year of you is the best news of my year…'}
                  className="w-full min-h-[170px] border-[1.5px] border-[var(--line)] focus:border-[var(--rust2)] rounded-[12px] p-3.5 text-[15px] leading-[1.6] resize-y outline-none bg-white"
                />
                <div className="text-right text-[10.5px] text-[#b9a59b] my-1.5 mx-1">
                  {letter.length} / 500
                </div>
                <div className="text-center text-[10.5px] tracking-[0.14em] text-[#a98d80] font-semibold my-5 mb-3">
                  NEED A SPARK? TAP TO USE
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {L_SP.map((t, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setLetter(t.slice(0, 500))}
                      className="flex gap-2 text-left border-[1.5px] border-dashed border-[#f1c9b8] rounded-[12px] p-2.5 text-[11.5px] leading-[1.35] bg-[#fffaf7] max-h-[170px] overflow-hidden cursor-pointer"
                    >
                      <i className="not-italic text-[var(--rust2)] font-bold">+</i>
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
                <div className="text-center text-[var(--rust2)] text-[12px] mt-[18px] font-medium">
                  They&apos;re going to read this twice 🥹
                </div>
              </div>
            )}

            {/* Step 6 */}
            {step === 6 && (
              <div className="bday-rise">
                <div className="relative mb-[22px]">
                  <label className="absolute -top-2.5 left-3 bg-[var(--peach)] text-[var(--rust)] text-[10.5px] font-semibold px-2 py-0.5 rounded-t-[6px] z-10">
                    Gift PIN
                  </label>
                  <div className="border-[1.5px] border-[#f6e3d8] rounded-[16px] p-4 bg-white">
                    <div className="inline-flex border-[1.5px] border-[var(--line)] rounded-[10px] overflow-hidden bg-white mb-3.5">
                      <button
                        type="button"
                        onClick={() => handlePinLenChange(4)}
                        className={`px-3.5 py-2 text-[12px] font-semibold cursor-pointer ${
                          pinLen === 4 ? 'bg-[var(--rust)] text-white' : 'text-[#6b5a52]'
                        }`}
                      >
                        4 digits
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePinLenChange(6)}
                        className={`px-3.5 py-2 text-[12px] font-semibold cursor-pointer ${
                          pinLen === 6 ? 'bg-[var(--rust)] text-white' : 'text-[#6b5a52]'
                        }`}
                      >
                        6 digits
                      </button>
                    </div>

                    <div className="flex gap-2.5 mb-3 flex-nowrap">
                      {Array.from({ length: pinLen }, (_, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            pinRefs.current[i] = el;
                          }}
                          inputMode="numeric"
                          maxLength={1}
                          type={pinShow ? 'text' : 'password'}
                          value={pin[i] || ''}
                          onChange={(e) => handlePinInput(i, e.target.value, pin, setPin, pinRefs, pinLen)}
                          onKeyDown={(e) => handlePinKeyDown(i, e, pin, setPin, pinRefs)}
                          onPaste={(e) => handlePinPaste(e, setPin, pinLen)}
                          autoComplete="off"
                          className="w-[42px] h-12 text-center text-[20px] font-semibold border-[1.5px] border-[var(--line)] focus:border-[var(--rust)] focus:shadow-[0_0_0_3px_#b8401b22] rounded-[10px] outline-none bg-white p-0"
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5 text-[12px] text-[#a08a7e]">
                      <button
                        type="button"
                        onClick={() => setPinShow((s) => !s)}
                        className="border-[1.5px] border-[var(--line)] rounded-full px-3.5 py-[7px] text-[12px] font-semibold text-[#5b463d] bg-white cursor-pointer"
                      >
                        {pinShow ? '🙈 Hide' : '👁 Show'}
                      </button>
                      <span>{pinLen === 6 ? 'Harder to guess.' : 'Quick to type.'}</span>
                    </div>
                  </div>
                </div>

                <div className="relative mb-[26px]">
                  <label className="absolute -top-2.5 left-3 bg-[var(--peach)] text-[var(--rust)] text-[10.5px] font-semibold px-2 py-0.5 rounded-t-[6px] z-10">
                    Hint for {nmDisplay} <em className="not-italic text-[#c9967e] font-normal">optional</em>
                  </label>
                  <input
                    className="w-full h-[50px] border-[1.5px] border-[var(--line)] focus:border-[var(--rust2)] focus:shadow-[0_0_0_3px_#cf4f2220] rounded-[12px] px-3.5 text-[15px] bg-white outline-none transition"
                    maxLength={60}
                    value={hint}
                    onChange={(e) => setHint(e.target.value)}
                    placeholder="e.g. the day we first met"
                  />
                </div>

                <div className="flex gap-2.5 bg-[var(--peach)] rounded-[12px] py-3 px-3.5 text-[12px] leading-[1.45] text-[#7a4b3a] mt-1.5">
                  <span>🔒</span>
                  <span>They will type this PIN to open the gift. You will see it again with your link.</span>
                </div>
              </div>
            )}
          </div>

          <div
            className="absolute left-0 right-0 bottom-0 pt-3.5 px-[18px] pb-[18px] z-10"
            style={{ background: 'linear-gradient(#fff0, #fff 40%)' }}
          >
            <button
              type="button"
              disabled={!isStepValid}
              onClick={() => (step < 6 ? gotoStep(step + 1) : startCraft())}
              className="w-full h-[52px] rounded-[14px] font-bold text-[15px] transition cursor-pointer disabled:bg-[#e9cdbb] disabled:text-[#8a6a58] disabled:shadow-none disabled:cursor-not-allowed active:enabled:scale-[0.98]"
              style={
                isStepValid
                  ? {
                      background: 'linear-gradient(#C94A21, #B23A16)',
                      color: '#fff',
                      boxShadow: '0 6px 16px #b23a1633',
                    }
                  : undefined
              }
            >
              {step === 5 ? 'Bake the magic →' : step === 6 ? 'See the preview →' : 'Continue →'}
            </button>
          </div>

          {/* Toast */}
          <div
            className={`fixed left-1/2 bottom-[90px] -translate-x-1/2 bg-white rounded-[14px] shadow-[0_8px_28px_#0003] py-2.5 px-[18px] text-[12.5px] text-center font-semibold pointer-events-none transition duration-300 z-20 ${
              toastMsg ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            {toastMsg === 'BALLOONS_FULL' ? (
              <>
                All 5 balloons are full
                <br />❤ Edit one to swap it.
              </>
            ) : (
              toastMsg
            )}
          </div>
        </section>
      )}

      {/* ============ CRAFTING ============ */}
      {view === 'craft' && (
        <section
          className="fixed inset-0 flex flex-col items-center justify-center max-w-[520px] mx-auto overflow-hidden shadow-[0_0_40px_#0003]"
          style={{ background: 'linear-gradient(#fff8f2, #fde6d8)' }}
        >
          <div className="w-[calc(100%-44px)] bg-white rounded-[24px] py-7 px-[22px] shadow-[0_14px_40px_#b8401b22] text-center">
            <div className="text-[48px]">🎂</div>
            <h3 className="text-[22px] mt-3.5 mb-[18px] font-semibold leading-[1.25]">
              Crafting {nm === 'they' ? 'their' : `${name.trim()}'s`} surprise…
            </h3>
            <ul className="list-none p-0 m-0 text-left">
              {craftItems.map((item, idx) => (
                <li
                  key={item}
                  className={`flex items-center gap-2.5 text-[13px] my-[11px] font-medium transition-all duration-400 ${
                    idx < craftVisibleCount ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
                  }`}
                >
                  <s className="w-[22px] h-[22px] rounded-full bg-[var(--gold)] text-white grid place-items-center text-[12px] no-underline flex-none">
                    ✓
                  </s>
                  {item}
                </li>
              ))}
            </ul>
            <div className="h-1.5 rounded-[6px] bg-[#f6e3d8] mt-[18px] overflow-hidden">
              <i
                className="block h-full transition-[width] duration-500"
                style={{
                  width: `${craftProgress}%`,
                  background: 'linear-gradient(90deg, #f2a93b, #e8892a)',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ============ LOCK ============ */}
      {view === 'lockv' && (
        <section className="fixed inset-0 flex flex-col items-center justify-center text-center p-6 max-w-[520px] mx-auto bg-[var(--cream)] overflow-hidden shadow-[0_0_40px_#0003]">
          <div className="absolute left-3.5 top-3.5 bg-[#1b1a33] text-white text-[9.5px] tracking-[0.12em] font-bold py-1.5 px-2.5 rounded-full">
            PREVIEW
          </div>

          <div className="bday-env-lock">
            <i className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-full bg-[var(--rust2)] grid place-items-center not-italic text-[16px] text-white shadow-[0_3px_8px_#b8401b55]">
              🔒
            </i>
          </div>

          <div className="text-[10px] tracking-[0.22em] text-[var(--rust)] font-bold">
            A PRIVATE GIFT
          </div>
          <h2
            className="text-[30px] my-2 font-bold"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            For {name.trim()}
          </h2>
          <p className="text-[13.5px] text-[#7a655b] mb-5 leading-[1.5]">
            {you.trim()} locked this gift. Enter the {pinLen}-digit PIN to open it.
          </p>

          <div className={`flex gap-2.5 mb-3 justify-center flex-nowrap ${lkShake ? 'bday-shake' : ''}`}>
            {Array.from({ length: pinLen }, (_, i) => (
              <input
                key={i}
                ref={(el) => {
                  lkPinRefs.current[i] = el;
                }}
                inputMode="numeric"
                maxLength={1}
                type="tel"
                value={lkVals[i] || ''}
                onChange={(e) => {
                  setLkError(false);
                  handlePinInput(i, e.target.value, lkVals, setLkVals, lkPinRefs, pinLen);
                }}
                onKeyDown={(e) => handlePinKeyDown(i, e, lkVals, setLkVals, lkPinRefs)}
                onPaste={(e) => handlePinPaste(e, setLkVals, pinLen)}
                autoComplete="off"
                className="w-[42px] h-12 text-center text-[20px] font-semibold border-[1.5px] border-[var(--line)] focus:border-[var(--rust)] focus:shadow-[0_0_0_3px_#b8401b22] rounded-[10px] outline-none bg-white p-0"
              />
            ))}
          </div>

          <p
            className={`mb-3.5 text-[12.5px] ${
              lkError ? 'text-[#c0261e] font-semibold' : ''
            }`}
          >
            {lkError ? 'That PIN is not right. Try again.' : `Ask ${you.trim()} if you do not have it.`}
          </p>

          {hint.trim() && (
            <div className="bg-[#fdeee6] rounded-[12px] py-[11px] px-3.5 text-[12.5px] text-[#7a5a4c] mt-1.5 mb-4 text-left">
              💡 Hint from {you.trim()}: {hint.trim()}
            </div>
          )}

          <button
            type="button"
            onClick={openGiftFromLock}
            className="w-full max-w-[340px] h-[52px] rounded-[14px] text-white font-bold text-[15px] shadow-[0_6px_16px_#b23a1633] cursor-pointer"
            style={{ background: 'linear-gradient(#C94A21, #B23A16)' }}
          >
            Open the gift
          </button>

          <div className="mt-4 flex gap-5">
            <button
              type="button"
              onClick={() => {
                setView('wizard');
                gotoStep(6);
              }}
              className="text-[12px] underline text-[#6b5a52] cursor-pointer"
            >
              Back to edit
            </button>
            <button
              type="button"
              onClick={() => {
                setView('wizard');
                gotoStep(6);
              }}
              className="text-[12px] underline text-[#6b5a52] cursor-pointer"
            >
              Change PIN
            </button>
          </div>
        </section>
      )}

      {/* ============ STAGE ============ */}
      {view === 'stage' && (
        <section
          className="fixed inset-0 flex flex-col max-w-[520px] mx-auto overflow-hidden shadow-[0_0_40px_#0003] transition-colors duration-800"
          style={{
            background:
              scene === 'pull'
                ? '#fff7f0'
                : 'radial-gradient(120% 70% at 50% 100%, #6a2a3a 0, #3a1a4a 40%, #1e0f2e 100%)',
          }}
        >
          {/* Topbar */}
          <div
            className="absolute left-0 right-0 top-0 h-[92px] pt-3.5 px-3.5 flex justify-between items-start z-30 pointer-events-none"
            style={{
              background:
                scene === 'pull'
                  ? 'linear-gradient(#fff7f0cc, #fff7f000)'
                  : 'linear-gradient(#1e0f2ecc, #1e0f2e00)',
            }}
          >
            <button
              type="button"
              onClick={leaveStage}
              className="pointer-events-auto bg-[#2a1f2fb8] text-white rounded-full py-[9px] px-3.5 text-[12px] font-semibold cursor-pointer"
            >
              ← Back
            </button>
            <div className="pointer-events-auto bg-[#F6B93B] text-[#4a2d00] text-[9.5px] tracking-[0.1em] font-extrabold rounded-full py-[7px] px-3.5 mt-[3px]">
              💎 PREVIEW MODE
            </div>
            <button
              type="button"
              onClick={() => {
                unlockOccasionAudio();
                setSoundOn((s) => !s);
              }}
              className="pointer-events-auto w-[38px] h-[38px] rounded-full bg-[#2a1f2fb8] text-white text-[14px] cursor-pointer"
            >
              {soundOn ? '🔊' : '🔇'}
            </button>
          </div>

          <canvas ref={fxCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-25" />

          {/* Scene: PULL */}
          {scene === 'pull' && (
            <div
              ref={pullSceneRef}
              className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden touch-none select-none"
              onPointerDown={(e) => {
                if (hvRef.current.fired) return;
                if ((e.target as HTMLElement).closest('button')) return;
                hvRef.current.drag = true;
                hvRef.current.moved = false;
                hvRef.current.sx = e.clientX;
                hvRef.current.sy = e.clientY;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
              }}
              onPointerMove={(e) => {
                if (!hvRef.current.drag) return;
                const m = Math.hypot(e.clientX - hvRef.current.sx, e.clientY - hvRef.current.sy);
                if (m > 6) hvRef.current.moved = true;
                const nd = Math.min(62, m * 0.55);
                hvRef.current.d = nd;
                setBowPullD(Math.max(6, nd));
              }}
              onPointerUp={() => {
                if (!hvRef.current.drag) return;
                hvRef.current.drag = false;
                if (!hvRef.current.moved || hvRef.current.d > 14) {
                  launchArrow();
                } else {
                  hvRef.current.d = 0;
                  setBowPullD(6);
                }
              }}
              onPointerCancel={() => {
                hvRef.current.drag = false;
                setBowPullD(6);
              }}
              onClick={() => {
                if (bdayCardOn) goScene('cake');
              }}
            >
              <div
                className="mt-[140px] text-[#c58c98] text-[15px] italic transition-opacity duration-500"
                style={{ fontFamily: "'Itim', 'Patrick Hand', cursive", opacity: pullHintVisible ? 1 : 0 }}
              >
                a little something, for you
              </div>

              <div
                className="absolute left-1/2 w-[280px] h-[280px] -ml-[140px] -mt-[100px] pointer-events-none"
                style={{ top: `${bowGeom.hy}px`, background: 'radial-gradient(#ffb3c855, transparent 65%)' }}
              />
              <div className={`bday-rays ${raysOn ? 'on' : ''}`} />
              <canvas ref={treeCanvasRef} className="absolute inset-0 w-full h-full z-[2] pointer-events-none" />
              <canvas ref={leafCanvasRef} className="absolute inset-0 w-full h-full z-[3] pointer-events-none" />

              <svg
                viewBox={`0 0 ${bowGeom.W} ${bowGeom.H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-[4] transition-opacity"
                style={{ opacity: bowHidden ? 0 : 1 }}
              >
                <g transform={`translate(${bowGeom.bx} ${bowGeom.by}) rotate(${arrowAngleDeg})`}>
                  <path d="M0 -32Q24 0 0 32" fill="none" stroke="#6b3a2a" strokeWidth="5" strokeLinecap="round" />
                  <path d={`M0 -32L${-bowPullD} 0L0 32`} fill="none" stroke="#b99a86" strokeWidth="1.6" />
                  {bowWithArrow && (
                    <g transform={`translate(${-bowPullD} 0)`}>
                      <line x1="0" y1="0" x2="58" y2="0" stroke="#8a5a3c" strokeWidth="3" strokeLinecap="round" />
                      <path d="M58 -5.5L71 0L58 5.5Z" fill="#e8456f" />
                      <path d="M0 0L-9 -6M0 0L-9 6M7 0L-2 -6M7 0L-2 6" stroke="#e8456f" strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                  )}
                </g>
                {flyingArrow && (
                  <g transform={`translate(${flyingArrow.x} ${flyingArrow.y}) rotate(${arrowAngleDeg})`}>
                    <line x1="0" y1="0" x2="58" y2="0" stroke="#8a5a3c" strokeWidth="3" strokeLinecap="round" />
                    <path d="M58 -5.5L71 0L58 5.5Z" fill="#e8456f" />
                    <path d="M0 0L-9 -6M0 0L-9 6M7 0L-2 -6M7 0L-2 6" stroke="#e8456f" strokeWidth="2.2" strokeLinecap="round" />
                  </g>
                )}
              </svg>

              <div
                className="absolute w-[76px] h-[70px] z-[3] pointer-events-none"
                style={{ ...heartStyle, filter: 'drop-shadow(0 10px 18px #e8497a66)' }}
              >
                <svg viewBox="0 0 76 70">
                  <defs>
                    <radialGradient id="hg" cx="35%" cy="30%">
                      <stop offset="0" stopColor="#ff9ec0" />
                      <stop offset="0.55" stopColor="#f0407a" />
                      <stop offset="1" stopColor="#c81e5c" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M38 66C10 46 2 30 2 19 2 9 10 2 20 2c7 0 14 4 18 11C42 6 49 2 56 2c10 0 18 7 18 17 0 11-8 27-36 47z"
                    fill="url(#hg)"
                  />
                  <ellipse cx="22" cy="16" rx="9" ry="5" fill="#fff" opacity="0.6" transform="rotate(-25 22 16)" />
                </svg>
              </div>

              <div
                className="absolute bottom-[42px] left-0 right-0 text-center tracking-[0.25em] text-[10px] text-[#e3a9b3] font-bold transition-opacity"
                style={{ opacity: pullHintVisible ? 1 : 0 }}
              >
                PULL &amp; RELEASE
              </div>

              <div
                className={`absolute left-0 right-0 bottom-0 pt-[26px] px-6 pb-7 z-[6] transition-opacity duration-1000 pointer-events-none ${
                  bdayCardOn ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ background: 'linear-gradient(#fff0, #ffffffd0 30%)' }}
              >
                <div className="italic text-[13px] text-[#b0766a]" style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}>
                  it&apos;s officially your day
                </div>
                <h2
                  className="text-[#e0245e] text-[34px] leading-[1.05] mt-1 mb-1.5 font-normal"
                  style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
                >
                  Happy Birthday, {name.trim()}
                </h2>
                <div className="italic text-[13.5px] text-[#b0766a]" style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}>
                  {age ? `and just like that, you're turning ${age} ✨` : 'and just like that, another year of you ✨'}
                </div>
                <div
                  className="text-center mt-[30px] text-[12px] text-[#c9a89e]"
                  style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
                >
                  tap anywhere to continue
                </div>
              </div>

              <div className={`bday-wash ${washOn ? 'on' : ''}`} style={{ opacity: washFade ? 0 : 1 }}>
                <div
                  className={`italic text-[14px] text-[#ffe3ee] transition-opacity duration-600 ${
                    washStep.wm ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
                >
                  make a wish…
                </div>
                <div className="text-center mt-2 mb-2.5">
                  <span
                    className={`block text-[46px] font-extrabold leading-[1.05] transition duration-600 ${
                      washStep.h1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
                    }`}
                    style={{ textShadow: '0 4px 14px #0003' }}
                  >
                    Happy
                  </span>
                  <span
                    className={`block text-[46px] font-extrabold leading-[1.05] transition duration-600 ${
                      washStep.h2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
                    }`}
                    style={{ textShadow: '0 4px 14px #0003' }}
                  >
                    Birthday
                  </span>
                </div>
                <i
                  className={`block w-[110px] h-[3px] rounded-[3px] bg-[#ffd36b] transition duration-600 ${
                    washStep.ul ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                />
                <div
                  className={`text-[12px] mt-4 tracking-[0.03em] text-[#ffe3ee] transition duration-600 ${
                    washStep.ws ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  to someone worth celebrating
                </div>
                <div className={`bday-orb ${orbOn ? 'on' : ''}`} />
              </div>
            </div>
          )}

          {/* Scene: CAKE */}
          {scene === 'cake' && (
            <div
              className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden"
              onClick={() => {
                if (cakeReady) goScene('pop');
              }}
            >
              <div className="bday-stars" />
              <h3 className="text-white text-[21px] font-semibold text-center mt-[150px]">
                First things first 🎂
              </h3>
              <div className="relative w-[240px] h-[240px] mt-[70px]">
                <svg viewBox="0 0 240 240" className="w-full h-full overflow-visible">
                  <g className={`bday-layer ${cakeLayers.l1 ? 'd' : ''}`}>
                    <rect x="40" y="170" width="160" height="38" rx="3" fill={currentCakeColors.c1} />
                    <rect x="40" y="180" width="160" height="5" fill="#3d2218" />
                  </g>
                  <g className={`bday-layer ${cakeLayers.l2 ? 'd' : ''}`}>
                    <rect x="40" y="138" width="160" height="34" rx="3" fill={currentCakeColors.c2} />
                    <rect x="40" y="152" width="160" height="5" fill="#3d2218" />
                  </g>
                  <g className={`bday-layer ${cakeLayers.l3 ? 'd' : ''}`}>
                    <rect x="40" y="108" width="160" height="32" rx="3" fill={currentCakeColors.c1} />
                    <path
                      d="M38 108h164v10c0 6-5 8-9 8s-6-2-6-9-6-9-9-9-5 3-5 22-5 21-9 21-6-4-6-18-5-12-9-12-6 3-6 10-4 9-9 9-7-5-7-14-3-10-7-10-8 5-8 13-5 10-9 10-7-6-7-18 0-10-8-8z"
                      fill="#f5e7c4"
                      style={{ opacity: cakeLayers.icing ? 1 : 0, transition: 'opacity 0.6s' }}
                    />
                  </g>
                  <rect
                    className={`bday-cstick ${cakeLayers.stick ? 'd' : ''}`}
                    x="116"
                    y="50"
                    width="8"
                    height="58"
                    rx="3"
                    fill={cakeLayers.flame ? '#f5e7c4' : '#f0ddb8'}
                  />
                  <g className={`bday-flame ${cakeLayers.flame ? 'on' : ''}`}>
                    <path d="M120 28c7 9 8 14 0 21-8-7-7-12 0-21z" fill="#ffb02e" />
                    <path d="M120 36c3 4 3 7 0 10-3-3-3-6 0-10z" fill="#fff3b0" />
                  </g>
                  <line x1="20" y1="212" x2="220" y2="212" stroke="#f5e7c4" strokeWidth="3" />
                </svg>
              </div>
              <div
                className={`text-[var(--gold)] text-[22px] mt-1.5 transition-opacity duration-800 ${
                  cakeLayers.hb ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
              >
                Happy Birthday, {name.trim()}!
              </div>
              <div className="text-white/75 text-[12.5px] mt-5">{cakeCap}</div>
            </div>
          )}

          {/* Scene: POP BALLOONS */}
          {scene === 'pop' && (
            <div className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden pt-[92px] px-4">
              <div className="bday-stars" />
              <h3 className="text-white text-[22px] font-semibold text-center mt-5">
                Pop the balloons 🎈
              </h3>
              <p className="text-white/60 text-[12px] text-center mt-1.5 mb-0">
                5 balloons. Each one holds a reason you&apos;re loved. Pop them all 🎈
              </p>

              <div
                className={`relative w-full flex-none transition-[height] duration-600 ${
                  poppedIds.length === 5 ? 'h-[80px]' : 'h-[230px]'
                }`}
              >
                {bal.map((_, i) => {
                  if (poppedIds.includes(i)) return null;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={(e) => handlePopBalloon(i, e)}
                      aria-label={`Pop balloon ${i + 1}`}
                      className="bday-bl"
                      style={{
                        left: `${8 + i * 18}%`,
                        top: `${20 + (i % 2) * 45}px`,
                        background: `radial-gradient(circle at 35% 30%, #fff7, transparent 30%), ${BC[i]}`,
                        color: BC[i],
                        animationDelay: `${-i * 0.6}s`,
                      }}
                    />
                  );
                })}
              </div>

              <div className="w-full flex flex-col gap-3 mt-2.5 overflow-y-auto pb-[30px] flex-1 relative z-10">
                {revealedReasons.map((item) => {
                  const col = BRC[item.id];
                  return (
                    <div
                      key={item.id}
                      className="bday-popin border-[1.5px] rounded-[16px] py-3 px-4 bg-white/[0.05]"
                      style={{
                        borderColor: col,
                        boxShadow: `0 0 18px -6px ${col}`,
                      }}
                    >
                      <em
                        className="inline-block not-italic text-[9.5px] tracking-[0.12em] font-extrabold bg-white/[0.07] rounded-[6px] py-[3px] px-2 mb-1.5"
                        style={{ color: col }}
                      >
                        REASON NO.{item.id + 1} ❤️
                      </em>
                      <div className="flex justify-between text-white text-[13.5px] font-medium">
                        <span>{item.text}</span>
                        <b className="text-[var(--gold)]">✦</b>
                      </div>
                    </div>
                  );
                })}

                {poppedIds.length === 5 && (
                  <>
                    <div
                      className="text-center text-[var(--gold)] text-[15px] mt-1.5 mb-0.5"
                      style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
                    >
                      …and a thousand more reasons 💛
                    </div>
                    <button
                      type="button"
                      onClick={() => goScene('mem')}
                      className="bday-popin text-white font-bold text-[14px] py-3.5 px-14 rounded-full shadow-[0_8px_24px_#ff7a5955] mt-2.5 mb-[30px] mx-auto block cursor-pointer"
                      style={{ background: 'linear-gradient(90deg, #ff7a59, #ffb347)' }}
                    >
                      Keep going 💛
                    </button>
                  </>
                )}
                <div ref={reasonsEndRef} />
              </div>
            </div>
          )}

          {/* Scene: MEMORIES */}
          {scene === 'mem' && (
            <div className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden pt-[120px]">
              <div className="bday-stars" />
              <h3 className="text-white text-[21px] font-semibold text-center">
                A walk down memory lane 🌟
              </h3>
              <p className="text-white/60 text-[12px] text-center mt-1.5">swipe through 📷</p>

              <div className="absolute top-[150px] left-0 right-0 h-[2px] bg-white/20 z-[2]">
                {Array.from({ length: 14 }, (_, i) => (
                  <i
                    key={i}
                    className="absolute -top-[3px] w-[7px] h-[7px] rounded-full bg-[#ffd98a] shadow-[0_0_10px_3px_#ffd98a99]"
                    style={{ left: `${3 + i * 7.2}%`, animationDelay: `${-i * 0.3}s` }}
                  />
                ))}
              </div>

              <div
                ref={carRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const first = el.firstElementChild as HTMLElement | null;
                  if (!first) return;
                  const i = Math.round(el.scrollLeft / (first.offsetWidth + el.clientWidth * 0.22));
                  setMemDot(Math.min(i, photos.length - 1));
                }}
                className="mt-[34px] w-full flex overflow-x-auto snap-x snap-mandatory py-3 pb-[18px] relative z-[3]"
                style={{ scrollbarWidth: 'none' }}
              >
                {photos.map((p, i) => (
                  <div
                    key={i}
                    className="bday-pol flex-none w-[78%] mx-[11%] snap-center bg-[#fffdf8] p-2.5 pb-9 rounded-[4px] shadow-[0_12px_28px_#0006] relative text-center text-[#6a4a3a] text-[14px]"
                    style={{
                      transform: `rotate(${[-2, 1.5, -1, 2, -1.5][i % 5]}deg)`,
                      fontFamily: "'Itim', 'Patrick Hand', cursive",
                    }}
                  >
                    <img src={p.src} alt={p.cap || `Photo ${i + 1}`} className="w-full h-[290px] object-cover block bg-[#222]" />
                    <p className="mt-2.5 mb-0">{p.cap}</p>
                    <span className="absolute bottom-2 left-0 right-0 text-[var(--gold)] text-[11px]">💛</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-[7px] justify-center mt-0.5 mb-4">
                {photos.map((_, i) => (
                  <i
                    key={i}
                    className={`w-[5px] h-[5px] rounded-full transition ${
                      i === memDot ? 'bg-[var(--gold)] scale-140' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => goScene('letter')}
                className="bday-popin text-white font-bold text-[14px] py-3.5 px-14 rounded-full shadow-[0_8px_24px_#ff7a5955] mt-2.5 mx-auto block cursor-pointer relative z-10"
                style={{ background: 'linear-gradient(90deg, #ff7a59, #ffb347)' }}
              >
                Keep going ✨
              </button>
            </div>
          )}

          {/* Scene: LETTER */}
          {scene === 'letter' && (
            <div
              className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden"
              onClick={() => {
                if (letterDone) goScene('frame');
              }}
            >
              <div className="bday-stars" />
              {!letterOpened ? (
                <>
                  <h3 className="text-white text-[20px] font-semibold text-center mt-[150px]">
                    One last thing, {name.trim()}…
                  </h3>
                  <p className="text-white/60 text-[12px] text-center mt-1.5">
                    {you.trim()} wrote you a letter.
                  </p>
                  <div
                    className="bday-env"
                    onClick={(e) => {
                      e.stopPropagation();
                      sChime();
                      setLetterOpened(true);
                    }}
                  >
                    <div
                      className="absolute left-1/2 top-1/2 w-[62px] h-[62px] -m-[31px] rounded-full border-[3px] border-[#ffe6a8] grid place-items-center text-[24px] font-semibold text-white z-[3] shadow-[0_4px_10px_#0005]"
                      style={{
                        background: 'radial-gradient(circle at 35% 30%, #ffd37a, #e79b25)',
                        fontFamily: "'Itim', 'Patrick Hand', cursive",
                      }}
                    >
                      {(name.trim()[0] || '♥').toUpperCase()}
                    </div>
                  </div>
                  <div className="text-white/80 text-[12.5px] mt-[30px] text-center">
                    <span className="text-[22px] block animate-bounce">👆</span>
                    Tap to open your letter
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="bday-popin w-[calc(100%-40px)] mt-[140px] rounded-[14px] pt-[22px] px-6 pb-10 min-h-[260px] shadow-[0_14px_40px_#0008] text-[#4a3320] relative"
                    style={{
                      background: '#fff6e0 repeating-linear-gradient(transparent 0 33px, #e6d6b0 33px 34px)',
                      fontFamily: "'Itim', 'Patrick Hand', cursive",
                    }}
                  >
                    <h4 className="text-[19px] mb-3.5 font-bold text-[#7a4a1a] border-b border-[#e6d6b0] pb-1.5">
                      Dear {name.trim()},
                    </h4>
                    <div className="text-[17px] leading-[34px] min-h-[140px] whitespace-pre-wrap">
                      {letter.slice(0, Math.max(0, typedLetterCount - 3))}
                      <b className="text-[var(--gold)] font-normal">
                        {letter.slice(Math.max(0, typedLetterCount - 3), typedLetterCount)}
                      </b>
                    </div>
                    <span
                      className="absolute right-3 bottom-3 w-[34px] h-[34px] rounded-full grid place-items-center text-[16px]"
                      style={{ background: 'linear-gradient(#ffc766, #ef9a2a)' }}
                    >
                      🎂
                    </span>
                  </div>
                  <div
                    className={`mt-5 text-white/65 text-[12.5px] transition-opacity duration-600 text-center ${
                      letterDone ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    tap anywhere to continue
                  </div>
                </>
              )}
            </div>
          )}

          {/* Scene: FRAME */}
          {scene === 'frame' && (
            <div className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden">
              <div className="bday-stars" />
              <canvas
                ref={balClusterCanvasRef}
                width={140}
                height={130}
                className="absolute top-[100px] left-1/2 -ml-[70px]"
              />
              <div className="absolute inset-0">
                <div className="bday-popin absolute left-1/2 top-[210px] w-[235px] h-[360px] -ml-[117px] rounded-[12px] border-2 border-[#fff6d9] bg-[#2a1a38] shadow-[0_0_30px_#f2a93b33] grid place-items-center text-[90px]">
                  <div className="absolute -left-2.5 -right-2.5 -top-6 h-[50px] flex justify-around z-[4]">
                    {['#F6B93B', '#ff7a59', '#2ec4b6', '#ff6fa5', '#8b7cf6', '#f5e7c4', '#ff9a3c', '#f4c542', '#ff7a59'].map(
                      (c, i) => (
                        <i
                          key={i}
                          className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[28px]"
                          style={{ borderTopColor: c }}
                        />
                      )
                    )}
                  </div>
                  {photos[0] ? (
                    <img src={photos[0].src} alt="Featured memory" className="w-full h-full object-cover rounded-[10px]" />
                  ) : (
                    '🎂'
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => goScene('end')}
                className="absolute bottom-[90px] left-0 right-0 text-center text-white/40 text-[12px] cursor-pointer"
              >
                Skip ›
              </button>
            </div>
          )}

          {/* Scene: END */}
          {scene === 'end' && (
            <div className="bday-fadein absolute inset-0 flex flex-col items-center overflow-hidden">
              <div className="bday-stars" />
              <h3 className="text-white text-[36px] font-bold tracking-[0.04em] leading-[1.15] mt-[210px] text-center">
                HAPPY
                <br />
                BIRTHDAY
              </h3>
              <div
                className="text-[var(--gold)] text-[40px] mt-0.5 mb-3.5"
                style={{ fontFamily: "'Itim', 'Patrick Hand', cursive" }}
              >
                {name.trim()}!
              </div>
              <div className="bday-cat text-[80px]">🥳</div>
            </div>
          )}
        </section>
      )}

      {/* ============ PAY SHEET ============ */}
      <div
        onClick={() => setPayOpen(false)}
        className={`fixed inset-0 bg-black/65 transition-opacity duration-300 z-50 ${
          payOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <div
        className="fixed left-1/2 bottom-0 w-full max-w-[520px] bg-white rounded-t-[22px] z-[51] max-h-[92vh] overflow-y-auto pt-3.5 px-[18px] pb-[18px] transition-transform duration-450"
        style={{
          transform: payOpen ? 'translate(-50%, 0)' : 'translate(-50%, 100%)',
        }}
      >
        <div className="w-11 h-1 rounded bg-[#ddd] mx-auto mb-3.5" />

        {paySubmittedUrl ? (
          <div className="text-center pt-[26px] px-1.5 pb-2.5">
            <div className="text-[54px]">✅</div>
            <h3 className="mt-2.5 mb-1.5 text-[20px] font-bold">Payment submitted</h3>
            <p className="text-[13px] text-[#6b5a52] leading-[1.55] mb-3.5">
              We received your TrxID{' '}
              <code className="bg-[#fff1f7] text-[#b10f58] py-0.5 px-2 rounded-[6px] font-bold">
                {trxId.trim().toUpperCase()}
              </code>
              .<br />
              Once we match it with our bKash payment, your gift link will be sent to{' '}
              <b>+880{waPhone}</b>.
            </p>
            <a
              href={paySubmittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-[50px] rounded-[12px] text-white font-bold text-[14.5px] shadow-[0_6px_16px_#b23a1633] flex items-center justify-center no-underline"
              style={{ background: 'linear-gradient(#25D366, #179c49)' }}
            >
              📲 Send All Details &amp; Photos on WhatsApp
            </a>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyFullOrderText(payOrderText);
                if (ok) {
                  setCopiedOrderText(true);
                  window.setTimeout(() => setCopiedOrderText(false), 1800);
                }
              }}
              className="mt-2.5 w-full h-[44px] rounded-[12px] bg-[#f7f2ee] border border-[#e3d7cf] text-[#4a3931] font-bold text-[13px] cursor-pointer"
            >
              {copiedOrderText ? '✓ Full Details Copied!' : '📋 Copy All Order Details'}
            </button>
            <p className="mt-3 text-[11px] text-[#6b5a52]">
              WhatsApp ওপেন হলে শুধু Send চাপুন (এবং আপনার পছন্দের ছবিগুলো ওখানেই পাঠিয়ে দিন) — আমরা ভেরিফাই করে আপনার গিফট লিংক বানিয়ে পাঠিয়ে দেব।
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-3.5">
              <i className="not-italic w-10 h-10 rounded-[12px] bg-[var(--peach)] grid place-items-center text-[20px]">
                🎂
              </i>
              <div>
                <small className="block text-[11px] text-[var(--muted)]">Your gift</small>
                <b className="text-[16px]">Birthday surprise for {nmDisplay}</b>
              </div>
              <button
                type="button"
                onClick={() => setPayOpen(false)}
                className="ml-auto w-8 h-8 rounded-full bg-[#f3eeeb] text-[16px] flex-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-[var(--peach)] rounded-[14px] py-3.5 px-4">
              <div className="flex justify-between text-[12px] text-[var(--rust)] font-semibold">
                <span>Launch offer · 80% off</span>
                <span>
                  <s className="text-[#b9917f] font-medium">৳499</s> −৳400
                </span>
              </div>
              <div className="flex justify-between items-center mt-2.5 font-semibold">
                <span>To pay</span>
                <b className="text-[26px] font-extrabold">৳99</b>
              </div>
            </div>

            <div className="flex gap-1.5 items-center text-[12px] text-[#c0261e] font-semibold my-3">
              ⏱ Offer price ends in{' '}
              <span>
                {String(Math.floor(paySeconds / 60)).padStart(2, '0')}:
                {String(paySeconds % 60).padStart(2, '0')}
              </span>
            </div>

            <div className="bg-[var(--peach)] rounded-[14px] py-3 px-4 mb-4">
              <div className="flex gap-2.5 items-center text-[12.5px] my-[9px]">
                <s className="w-5 h-5 rounded-full bg-[#1f8a4c] text-white grid place-items-center text-[11px] no-underline flex-none">
                  ✓
                </s>
                A private page made only for {nmDisplay}
              </div>
              <div className="flex gap-2.5 items-center text-[12.5px] my-[9px]">
                <s className="w-5 h-5 rounded-full bg-[#1f8a4c] text-white grid place-items-center text-[11px] no-underline flex-none">
                  ✓
                </s>
                Opens on any phone, no app needed
              </div>
              <div className="flex gap-2.5 items-center text-[12.5px] my-[9px]">
                <s className="w-5 h-5 rounded-full bg-[#1f8a4c] text-white grid place-items-center text-[11px] no-underline flex-none">
                  ✓
                </s>
                Stays live for 90 days
              </div>
            </div>

            <div className="text-[12.5px] font-semibold mt-3 mb-1.5">Your WhatsApp number</div>
            <div
              className={`flex items-center border-[1.5px] rounded-[12px] h-[50px] px-3.5 gap-2.5 transition focus-within:border-[#2bb07e] focus-within:shadow-[0_0_0_3px_#2bb07e22] ${
                waPhoneErr ? 'border-[#a8142a]' : 'border-[var(--line)]'
              }`}
            >
              <span className="text-[14px] pr-2.5 border-r border-[#e6dcd6]">+880</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={waPhone}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10);
                  setWaPhone(v);
                  setWaPhoneErr(v.length > 0 && !/^1[3-9]/.test(v));
                }}
                placeholder="1234567890"
                className="flex-1 border-0 outline-none text-[15px] min-w-0 h-full bg-transparent"
              />
            </div>
            {waPhoneErr && (
              <p className="text-[11px] text-[#a8142a] mt-1.5 mb-0">
                Enter a valid Bangladeshi mobile number, e.g. 1712345678
              </p>
            )}

            <div className="text-[12.5px] font-semibold mt-3 mb-1.5">
              Email <em className="not-italic text-[#9a8a82] font-normal">(optional)</em>
            </div>
            <div className="flex items-center border-[1.5px] border-[var(--line)] rounded-[12px] h-[50px] px-3.5 gap-2.5 focus-within:border-[#2bb07e] focus-within:shadow-[0_0_0_3px_#2bb07e22] transition">
              <span>✉</span>
              <input
                type="email"
                value={payEmail}
                onChange={(e) => setPayEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 border-0 outline-none text-[15px] min-w-0 h-full bg-transparent"
              />
            </div>

            <div className="text-[11px] text-[#8c7e77] leading-[1.4] my-2.5 flex gap-1.5">
              <span>ⓘ</span>
              <span>Tick the box below and we&apos;ll send your gift link here. No calls, no spam.</span>
            </div>

            <div className="border-[1.5px] border-[#f3b6cf] bg-[#fff1f7] rounded-[14px] py-3.5 px-4 mt-4 mb-1">
              <div className="flex justify-between items-center">
                <b className="bg-[#E2136E] text-white text-[13px] py-[3px] px-3 rounded-[8px] tracking-[0.02em]">
                  bKash
                </b>
                <span className="text-[11px] text-[#a0436e]">Send Money · Personal</span>
              </div>
              <div className="flex items-center justify-between bg-white border-[1.5px] border-dashed border-[#E2136E] rounded-[12px] py-2.5 px-3.5 my-3 text-[20px] font-bold tracking-[0.06em] text-[#b10f58]">
                <span>{CONFIG.bkashNumber}</span>
                <button
                  type="button"
                  onClick={handleCopyBkash}
                  className="bg-[#E2136E] text-white text-[12px] font-semibold rounded-[8px] py-1.5 px-3.5 tracking-normal cursor-pointer"
                >
                  {copiedBkash ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <ol className="m-0 pl-[18px] text-[12px] leading-[1.55] text-[#5b3446]">
                <li>
                  Open the bKash app and choose <b>Send Money</b>
                </li>
                <li>
                  Send <b>৳99</b> to the number above
                </li>
                <li>
                  Copy the <b>Transaction ID (TrxID)</b> from the confirmation message and paste it below
                </li>
              </ol>

              <div className="text-[12.5px] font-semibold mt-3 mb-1.5">bKash Transaction ID</div>
              <div
                className={`flex items-center border-[1.5px] rounded-[12px] h-[50px] px-3.5 gap-2.5 bg-white transition ${
                  trxErr ? 'border-[#a8142a]' : 'border-[var(--line)]'
                }`}
              >
                <input
                  maxLength={14}
                  value={trxId}
                  onChange={(e) => {
                    setTrxId(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase());
                    setTrxErr(false);
                  }}
                  placeholder="e.g. 8N7A6D5EE3"
                  autoCapitalize="characters"
                  autoComplete="off"
                  className="flex-1 border-0 outline-none text-[15px] min-w-0 h-full bg-transparent uppercase"
                />
              </div>
              {trxErr && (
                <p className="text-[11px] text-[#a8142a] mt-1.5 mb-0">
                  Enter the TrxID from your bKash message (8–12 letters and numbers)
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSendWaChecked((c) => !c)}
              className="flex items-center gap-3 w-full text-left border-[1.5px] border-[#2bb07e] rounded-[12px] py-3 px-3.5 mt-[18px] mb-3 bg-[#effbf5] relative text-[12.5px] cursor-pointer"
            >
              <span className="absolute -top-[9px] left-2.5 bg-[#1a6a45] text-white text-[9px] font-bold py-0.5 px-2 rounded-[6px]">
                Recommended
              </span>
              <i
                className={`w-[18px] h-[18px] border-[1.5px] rounded-[4px] grid place-items-center not-italic text-white text-[12px] flex-none ${
                  sendWaChecked ? 'bg-[#1f8a4c] border-[#1f8a4c]' : 'bg-white border-[#8bc9ad]'
                }`}
              >
                {sendWaChecked ? '✓' : ''}
              </i>
              <span>
                Send my <b>{CONFIG.brand}</b> Birthday gift link on WhatsApp
              </span>
              <span className="ml-auto text-[20px]">💬</span>
            </button>

            <button
              type="button"
              onClick={handlePaySubmit}
              className="w-full h-[50px] rounded-[12px] text-white font-bold text-[14.5px] shadow-[0_6px_16px_#b23a1633] cursor-pointer"
              style={{ background: 'linear-gradient(#CC4B21, #B23A16)' }}
            >
              I&apos;ve paid ৳99 — confirm for {nmDisplay}
            </button>

            <div className="flex justify-around text-[10.5px] text-[#8c7e77] mt-3">
              <span>🔒 Secure payment</span>
              <span>⚡ Link after we verify</span>
              <span>📅 Live 90 days</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
