import React, { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend, copyFullOrderText } from '../utils/whatsappOrder';
import apologyCardImg from '../assets/images/apology_gift_card_1797317549472.jpg';

interface ApologyProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type ApologyScreen = 'builder' | 'unlock' | 'experience' | 'checkout';
type ExpStage = 'envelope' | 'letter' | 'celebrate';
type ReasonKey = 'hurtful' | 'fight' | 'wasnt_there' | 'promise' | 'forgot' | 'other';
type QuickLang = 'en' | 'hi';
type SfxType = 'click' | 'type' | 'envelope' | 'dodge' | 'celebrate';

interface QuickFillItem {
  icon: string;
  text: string;
}

interface OrderReceipt {
  from: string;
  to: string;
  pin: string;
  bkashTo: string;
  bkashFrom: string;
  trxId: string;
  whatsapp: string;
  amount: string;
  fullMessage: string;
  waUrl: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  emoji: string;
  size: number;
  life: number;
}

const MERCHANT_BKASH_NUMBER = '01799615706';

const REASONS: { key: ReasonKey; emoji: string; text: string }[] = [
  { key: 'hurtful', emoji: '🥺', text: 'I said something hurtful' },
  { key: 'fight', emoji: '💔', text: 'We had a fight' },
  { key: 'wasnt_there', emoji: '🕒', text: "I wasn't there for them" },
  { key: 'promise', emoji: '🤝', text: 'I broke a promise' },
  { key: 'forgot', emoji: '📅', text: 'I forgot something special' },
  { key: 'other', emoji: '💬', text: 'Anything Else...' },
];

const QUICK_FILLS: Record<ReasonKey, Record<QuickLang, QuickFillItem[]>> = {
  hurtful: {
    en: [
      {
        icon: '💬',
        text: "I keep replaying my words and wishing I could take them back. You didn't deserve that. I'm so sorry. 💙",
      },
      {
        icon: '😔',
        text: 'My anger spoke louder than my love for you. I regret hurting you more than anything. Please forgive me.',
      },
      {
        icon: '💔',
        text: "I never imagined my words would hurt the person I care about most. I'm truly sorry from the bottom of my heart.",
      },
      {
        icon: '🥺',
        text: "If I could take back those words, I would in a heartbeat. You mean the world to me. I'm sorry.",
      },
    ],
    hi: [
      {
        icon: '💬',
        text: 'Maine jo bola uske liye sach mein bohot sorry hoon. Tumhe hurt karne ka mera bilkul irada nahi tha. 💙',
      },
      {
        icon: '😔',
        text: 'Gusse mein galat bol gaya, par dil se tumhari bohot fikar karta hoon. Please maaf kar do.',
      },
      {
        icon: '💔',
        text: "Tum meri sabse special ho aur maine tumhe hi dukhi kar diya. I'm really sorry.",
      },
      {
        icon: '🥺',
        text: 'Kaash main apne words wapas le paata. Tumhare bina sab adhura lagta hai. Sorry 💙',
      },
    ],
  },
  fight: {
    en: [
      {
        icon: '💔',
        text: "I hate fighting with you. Being right means nothing if it costs me your smile. I'm sorry. 💙",
      },
      {
        icon: '😔',
        text: 'I let my ego talk when my heart just wanted to hold you. Can we please fix this?',
      },
      {
        icon: '🥺',
        text: "The silence after our fight hurts way more than anything else. I miss you and I'm sorry.",
      },
      {
        icon: '💙',
        text: "We both said things, but all I care about right now is us. I'm sorry for my part.",
      },
    ],
    hi: [
      {
        icon: '💔',
        text: 'Tumse ladai karke bilkul accha nahi lag raha. Jeetna zaroori nahi, tum zaroori ho. Sorry 💙',
      },
      {
        icon: '😔',
        text: 'Meri ego beech mein aa gayi thi, par sach toh ye hai ki main tumhe bohot miss kar raha hoon.',
      },
      {
        icon: '🥺',
        text: 'Humari ye khamoshi mujhse bardasht nahi ho rahi. Chalo sab theek kar lete hain, sorry.',
      },
      {
        icon: '💙',
        text: "Galti meri thi, please gussa chhod do aur baat kar lo. I'm truly sorry.",
      },
    ],
  },
  wasnt_there: {
    en: [
      {
        icon: '🥺',
        text: "I wasn't there when you needed me most, and I hate myself for letting you down. I'm so sorry. 💙",
      },
      {
        icon: '💔',
        text: 'You always show up for me, and I failed to do the same for you. You deserve so much better.',
      },
      {
        icon: '😔',
        text: 'I got so lost in my own world that I forgot to be there for yours. Please forgive me.',
      },
      {
        icon: '💙',
        text: 'No excuse is good enough for missing a moment that mattered to you. I promise to do better.',
      },
    ],
    hi: [
      {
        icon: '🥺',
        text: 'Jab tumhe meri sabse zyada zaroorat thi, main saath nahi tha. Iske liye dil se sorry 💙',
      },
      {
        icon: '💔',
        text: 'Tum hamesha mere liye khadi rehti ho, aur main hi chook gaya. Please maaf kar do.',
      },
      {
        icon: '😔',
        text: "Apni hi uljhanon mein khoya raha aur tumhe time nahi de paya. I'm really sorry.",
      },
      {
        icon: '💙',
        text: 'Koi bahana nahi banaunga, bas itna kahunga ki aage se hamesha tumhare saath rahunga.',
      },
    ],
  },
  promise: {
    en: [
      {
        icon: '🤝',
        text: "I broke my word, and I know trust takes time to rebuild. I'm truly sorry for letting you down. 💙",
      },
      {
        icon: '😔',
        text: "You believed me and I let that slip. I'm ashamed and I want to earn your trust back.",
      },
      {
        icon: '💔',
        text: "A promise to you should've been sacred. I'm so sorry I didn't keep mine.",
      },
      {
        icon: '💙',
        text: "I can't undo it, but I can promise to prove through my actions how much you mean to me.",
      },
    ],
    hi: [
      {
        icon: '🤝',
        text: 'Maine apna vaada toda aur tumhara bharosa dukhaya. Iske liye bohot sharminda hoon, sorry 💙',
      },
      {
        icon: '😔',
        text: 'Tumne mujh par yakeen kiya tha aur main nibha nahi paya. Please ek mauka aur do.',
      },
      {
        icon: '💔',
        text: "Tumse kiya vaada todna meri sabse badi galti thi. I'm truly sorry.",
      },
      {
        icon: '💙',
        text: 'Ab sirf baaton se nahi, apne actions se tumhara bharosa wapas jeetunga. Sorry.',
      },
    ],
  },
  forgot: {
    en: [
      {
        icon: '📅',
        text: "I forgot the one day I never should have. You deserve to be celebrated every single day. I'm so sorry! 💙",
      },
      {
        icon: '😔',
        text: 'You remember every little detail about me, and I dropped the ball. Please let me make it up to you.',
      },
      {
        icon: '💔',
        text: "It wasn't just a date, it was a moment that mattered to you. I'm truly sorry I missed it.",
      },
      {
        icon: '💙',
        text: "I messed up, no excuses. But forgetting a date doesn't mean I ever forget how much I love you.",
      },
    ],
    hi: [
      {
        icon: '📅',
        text: 'Itna special din bhool gaya, mujhe khud par gussa aa raha hai. Please maaf kar do! 💙',
      },
      {
        icon: '😔',
        text: 'Tum meri har chhoti baat yaad rakhti ho aur main itna zaroori din bhool gaya. Sorry.',
      },
      {
        icon: '💔',
        text: "Sirf ek tareekh nahi thi, wo tumhari khushi thi. I'm really sorry I missed it.",
      },
      {
        icon: '💙',
        text: 'Date bhool gaya par tumhe pyaar karna kabhi nahi bhoolta. Chalo aaj celebrate karte hain!',
      },
    ],
  },
  other: {
    en: [
      {
        icon: '💔',
        text: "I said something really hurtful and I hate that I hurt you. That wasn't okay, and I'm truly sorry. 💙",
      },
      {
        icon: '😔',
        text: "I wasn't there when you needed me, and I'm sorry I let you down. You deserve better.",
      },
      {
        icon: '🥺',
        text: "I made a mistake I can't stop thinking about. You mean too much to me to lose over this.",
      },
      {
        icon: '💙',
        text: "I miss you and I hate that I'm the reason things feel heavy between us. Please forgive me.",
      },
    ],
    hi: [
      {
        icon: '💔',
        text: 'Mujhse jo bhi galti hui uske liye dil se maafi maangta hoon. Tumhe dukhi dekhna sabse mushkil hai. 💙',
      },
      {
        icon: '😔',
        text: "Tumhari khamoshi mujhe andar se tod rahi hai. Please ek baar baat kar lo, I'm sorry.",
      },
      {
        icon: '🥺',
        text: 'Galti insaan se hi hoti hai, par tumhe khona main afford nahi kar sakta. Maaf kar do.',
      },
      {
        icon: '💙',
        text: 'I miss you so much. Jo bhi hua use bhool kar phir se muskurate hain na? Sorry 💙',
      },
    ],
  },
};

const STEP_META: Record<
  number,
  { num: string; total: string; title: string; sub: string; cta: string }
> = {
  1: {
    num: '01',
    total: '/ 04',
    title: "Who's this apology for?",
    sub: 'Their name appears in the message',
    cta: 'Continue →',
  },
  2: {
    num: '02',
    total: '/ 04',
    title: 'What happened?',
    sub: 'Owning it is the bravest part — this stays between us',
    cta: 'Continue →',
  },
  3: {
    num: '03',
    total: '/ 04',
    title: 'Write from your heart',
    sub: "Say what you need to say — they'll feel every word",
    cta: 'Continue →',
  },
  4: {
    num: '04',
    total: '/ 04',
    title: 'Add your photos? (optional)',
    sub: 'Up to 5 memories — they become a photo deck she can flip through',
    cta: 'Continue →',
  },
  5: {
    num: '05',
    total: '/ 05',
    title: 'Lock your gift',
    sub: 'Only Nusrat can open it, with this PIN.',
    cta: 'See the preview →',
  },
};

const NOT_YET_STAGES = [
  { effort: '💙 FORGIVENESS LEVEL', pct: 20, plea: 'Are you sure?', yes: 'Yes, I forgive you 🥺💙' },
  { effort: '💙 FORGIVENESS LEVEL', pct: 28, plea: 'Please... 💙', yes: 'Yes, I forgive you 🥺' },
  { effort: '💙 FORGIVENESS LEVEL', pct: 36, plea: "Don't break my heart! 💔", yes: 'Yes, I forgive you 😥' },
  { effort: '💙 FORGIVENESS LEVEL', pct: 44, plea: 'I really am sorry 😔', yes: 'Yes, I forgive you 😢' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 52, plea: 'Give me one chance 🙏', yes: 'Yes, I forgive you 💔' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 60, plea: 'I need your forgiveness 🥺', yes: 'Yes, I forgive you 🩵🩵' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 68, plea: "I'll wait... ⏳", yes: 'Yes, I forgive you 🙏' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 76, plea: 'Last chance 🥺', yes: 'Yes, I forgive you ✨' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 84, plea: 'You mean everything to me 💫', yes: 'Yes, I forgive you 💫' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 92, plea: "I'll keep trying 🙏", yes: 'Yes, I forgive you 🕊️' },
  { effort: 'SEE HOW MUCH EFFORT? 💙', pct: 98, plea: "Please don't go 💎", yes: 'Yes, I forgive you 💎' },
];

const QUOTES = [
  "A perfect relationship isn't perfect, it's just two people who never give up on each other. 🙏",
  "Saying sorry is not about who is right or wrong, it's about valuing the connection. 💙",
  'The first to apologize is the bravest. The first to forgive is the strongest. 🕊️',
  'Thank you for choosing us over everything else. I promise to cherish your heart always. ✨',
];

const DEFAULT_MEMORY_PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dbeafe"/>
          <stop offset="100%" stop-color="#e0e7ff"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <circle cx="200" cy="175" r="70" fill="#bfdbfe"/>
      <text x="200" y="195" font-size="72" text-anchor="middle">🧸💙</text>
      <text x="200" y="295" font-family="sans-serif" font-size="20" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Our Special Memory</text>
    </svg>
  `);

function formatBDNumber(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('880')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return '+880' + digits;
}

export const Apology: React.FC<ApologyProps> = ({ onNavigate, initialName = 'Nusrat' }) => {
  const [introHidden, setIntroHidden] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Navigation & builder state
  const [screen, setScreen] = useState<ApologyScreen>('builder');
  const [step, setStep] = useState(1);

  // Gift content state (matching original video defaults)
  const [theirName, setTheirName] = useState(initialName);
  const [yourName, setYourName] = useState('Rahul');
  const [reason, setReason] = useState<ReasonKey>('hurtful');
  const [message, setMessage] = useState(
    "I said something really hurtful and I hate that I hurt you. That wasn't okay, and I'm truly sorry. 💙"
  );
  const [quickLang, setQuickLang] = useState<QuickLang>('en');
  const [photos, setPhotos] = useState<string[]>([apologyCardImg]);
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [setupPinDigits, setSetupPinDigits] = useState<string[]>(['1', '2', '3', '4']);
  const [pinMasked, setPinMasked] = useState(false);
  const [hint, setHint] = useState("It's easy");

  // Unlock screen state
  const [unlockPinDigits, setUnlockPinDigits] = useState<string[]>(['', '', '', '']);
  const [unlockValid, setUnlockValid] = useState(false);
  const [unlockErrorShake, setUnlockErrorShake] = useState(false);
  const [unlockStatus, setUnlockStatus] = useState('');

  // Experience view state
  const [expStage, setExpStage] = useState<ExpStage>('envelope');
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [typedLetter, setTypedLetter] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [notYetClicks, setNotYetClicks] = useState(0);
  const [notYetOffset, setNotYetOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [forgivenDone, setForgivenDone] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Checkout state
  const [countdownSec, setCountdownSec] = useState(599);
  const [bkashSenderNum, setBkashSenderNum] = useState('');
  const [bkashTrxId, setBkashTrxId] = useState('');
  const [waNumber, setWaNumber] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [waOptIn, setWaOptIn] = useState(true);
  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);

  useOccasionMusic('apology', screen === 'unlock' || screen === 'experience', soundEnabled);

  // Refs
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const fxRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(true);

  const setupPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const unlockPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const notYetArenaRef = useRef<HTMLDivElement | null>(null);
  const senderInputRef = useRef<HTMLInputElement | null>(null);
  const trxInputRef = useRef<HTMLInputElement | null>(null);
  const waInputRef = useRef<HTMLInputElement | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const envTimerRef = useRef<number | null>(null);
  const typerTimerRef = useRef<number | null>(null);
  const forgiveTimerRef = useRef<number | null>(null);
  const quoteTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  const displayTheir = theirName.trim() || 'Nusrat';
  const displayYour = yourName.trim() || 'Rahul';
  const pinValue = setupPinDigits.join('');

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Intro timer, canvas resize, and cleanup on unmount
  useEffect(() => {
    const introTimer = window.setTimeout(() => setIntroHidden(true), 2300);

    const resizeCanvas = () => {
      const canvas = fxCanvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.clearTimeout(introTimer);
      window.removeEventListener('resize', resizeCanvas);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      if (envTimerRef.current) window.clearTimeout(envTimerRef.current);
      if (typerTimerRef.current) window.clearInterval(typerTimerRef.current);
      if (forgiveTimerRef.current) window.clearTimeout(forgiveTimerRef.current);
      if (quoteTimerRef.current) window.clearInterval(quoteTimerRef.current);
      if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
      if (fxRafRef.current) window.cancelAnimationFrame(fxRafRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Quote carousel interval during celebration stage
  useEffect(() => {
    if (screen === 'experience' && expStage === 'celebrate') {
      if (quoteTimerRef.current) window.clearInterval(quoteTimerRef.current);
      quoteTimerRef.current = window.setInterval(() => {
        setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
      }, 3400);
    } else if (quoteTimerRef.current) {
      window.clearInterval(quoteTimerRef.current);
      quoteTimerRef.current = null;
    }
    return () => {
      if (quoteTimerRef.current) {
        window.clearInterval(quoteTimerRef.current);
        quoteTimerRef.current = null;
      }
    };
  }, [screen, expStage]);

  // Countdown timer on checkout screen
  useEffect(() => {
    if (screen === 'checkout') {
      setCountdownSec(599);
      if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = window.setInterval(() => {
        setCountdownSec((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    return () => {
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [screen]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  };

  const playSfx = (type: SfxType) => {
    if (!soundEnabledRef.current || typeof window === 'undefined') return;
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtxRef.current = new AudioContextClass();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'type') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680 + Math.random() * 140, now);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (type === 'dodge') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'envelope') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'celebrate') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + idx * 0.08);
        g.gain.setValueAtTime(0.09, now + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.45);
        o.start(now + idx * 0.08);
        o.stop(now + idx * 0.08 + 0.45);
      });
    }
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      if (next) unlockOccasionAudio();
      showToast(next ? 'Sound on 🔊' : 'Sound muted 🔇');
      return next;
    });
  };

  const burstParticles = (emojis: string[], count = 28) => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const wasEmpty = particlesRef.current.length === 0;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 180,
        y: canvas.height * 0.35,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 8 - 2,
        gravity: 0.22,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        size: 18 + Math.random() * 12,
        life: 110,
      });
    }

    const animateParticles = () => {
      const c = fxCanvasRef.current;
      const ctx = c?.getContext('2d');
      if (!c || !ctx) {
        fxRafRef.current = null;
        return;
      }
      ctx.clearRect(0, 0, c.width, c.height);
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life--;
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.emoji, p.x, p.y);
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      if (particlesRef.current.length > 0) {
        fxRafRef.current = window.requestAnimationFrame(animateParticles);
      } else {
        ctx.clearRect(0, 0, c.width, c.height);
        fxRafRef.current = null;
      }
    };

    if (wasEmpty || fxRafRef.current === null) {
      fxRafRef.current = window.requestAnimationFrame(animateParticles);
    }
  };

  const goToStep = (s: number) => {
    playSfx('click');
    setScreen('builder');
    setStep(s);
  };

  const handleBuilderBack = () => {
    if (step > 1) {
      goToStep(step - 1);
    } else {
      onNavigate('projects');
    }
  };

  const handleNextStep = () => {
    if (step < 5) {
      goToStep(step + 1);
    } else {
      openPinUnlockScreen();
    }
  };

  const handlePinLengthChange = (len: 4 | 6) => {
    playSfx('click');
    setPinLength(len);
    const padded = pinValue.slice(0, len).split('');
    while (padded.length < len) padded.push('');
    setSetupPinDigits(padded);
  };

  const handleSetupPinInput = (idx: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...setupPinDigits];
    next[idx] = val;
    setSetupPinDigits(next);
    if (val && idx < pinLength - 1) {
      setupPinRefs.current[idx + 1]?.focus();
    }
  };

  const handleSetupPinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !setupPinDigits[idx] && idx > 0) {
      setupPinRefs.current[idx - 1]?.focus();
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = Math.max(0, 5 - photos.length);
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const res = ev.target?.result;
        if (typeof res === 'string') {
          setPhotos((prev) => (prev.length < 5 ? [...prev, res] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    playSfx('click');
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const launchExperience = () => {
    if (envTimerRef.current) window.clearTimeout(envTimerRef.current);
    if (typerTimerRef.current) window.clearInterval(typerTimerRef.current);
    if (forgiveTimerRef.current) window.clearTimeout(forgiveTimerRef.current);

    setScreen('experience');
    setExpStage('envelope');
    setEnvelopeOpened(false);
    setTypedLetter('');
    setTypingDone(false);
    setNotYetClicks(0);
    setNotYetOffset({ x: 0, y: 0 });
    setForgivenDone(false);
  };

  const openPinUnlockScreen = () => {
    unlockOccasionAudio();
    playSfx('click');
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    setUnlockPinDigits(Array(pinLength).fill(''));
    setUnlockValid(false);
    setUnlockErrorShake(false);
    setUnlockStatus('');
    setScreen('unlock');
    window.setTimeout(() => unlockPinRefs.current[0]?.focus(), 100);
  };

  const checkUnlockCode = (digits: string[]) => {
    const entered = digits.join('');
    if (entered.length === pinLength) {
      if (entered === pinValue) {
        setUnlockValid(true);
        setUnlockStatus('Opening your gift...');
        playSfx('celebrate');
        if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
        unlockTimerRef.current = window.setTimeout(() => {
          launchExperience();
        }, 750);
      } else {
        setUnlockErrorShake(true);
        showToast('Wrong PIN! Check the hint 💡');
        window.setTimeout(() => {
          setUnlockErrorShake(false);
          setUnlockPinDigits(Array(pinLength).fill(''));
          unlockPinRefs.current[0]?.focus();
        }, 400);
      }
    }
  };

  const handleUnlockPinInput = (idx: number, raw: string) => {
    playSfx('click');
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...unlockPinDigits];
    next[idx] = val;
    setUnlockPinDigits(next);
    if (val && idx < pinLength - 1) {
      unlockPinRefs.current[idx + 1]?.focus();
    }
    checkUnlockCode(next);
  };

  const handleUnlockPinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !unlockPinDigits[idx] && idx > 0) {
      unlockPinRefs.current[idx - 1]?.focus();
    }
  };

  const startLetterTyping = () => {
    if (typerTimerRef.current) window.clearInterval(typerTimerRef.current);
    setTypedLetter('');
    setTypingDone(false);
    setNotYetClicks(0);
    setNotYetOffset({ x: 0, y: 0 });
    setForgivenDone(false);

    const fullText = message;
    if (!fullText) {
      setTypingDone(true);
      return;
    }

    let idx = 0;
    typerTimerRef.current = window.setInterval(() => {
      if (idx < fullText.length) {
        idx++;
        setTypedLetter(fullText.slice(0, idx));
        if (idx % 2 === 1) playSfx('type');
      } else {
        if (typerTimerRef.current) {
          window.clearInterval(typerTimerRef.current);
          typerTimerRef.current = null;
        }
        setTypingDone(true);
      }
    }, 32);
  };

  const openEnvelope = () => {
    if (envelopeOpened) return;
    playSfx('envelope');
    setEnvelopeOpened(true);
    burstParticles(['💙', '🕊️', '✨', '💛']);

    if (envTimerRef.current) window.clearTimeout(envTimerRef.current);
    envTimerRef.current = window.setTimeout(() => {
      setExpStage('letter');
      startLetterTyping();
    }, 1050);
  };

  const dodgeNotYet = () => {
    playSfx('dodge');
    setNotYetClicks((prev) => prev + 1);
    const arena = notYetArenaRef.current;
    const maxX = arena ? Math.max(40, arena.offsetWidth / 2 - 55) : 90;
    const randX = (Math.random() * 2 - 1) * maxX;
    const randY = (Math.random() * 2 - 1) * 20;
    setNotYetOffset({ x: randX, y: randY });
  };

  const acceptForgiveness = () => {
    playSfx('celebrate');
    setForgivenDone(true);
    burstParticles(['💙', '💎', '🙏', '⭐', '🎉', '🩵'], 55);

    if (forgiveTimerRef.current) window.clearTimeout(forgiveTimerRef.current);
    forgiveTimerRef.current = window.setTimeout(() => {
      setPhotoIndex(0);
      setQuoteIndex(0);
      setExpStage('celebrate');
    }, 650);
  };

  const cyclePhoto = () => {
    if (photos.length > 1) {
      playSfx('click');
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    }
  };

  const copyBkashNumber = async () => {
    playSfx('click');
    try {
      await navigator.clipboard.writeText(MERCHANT_BKASH_NUMBER);
      showToast('bKash number 01799615706 copied! 📋');
    } catch {
      showToast('bKash Number: 01799615706');
    }
  };

  const completePayment = () => {
    const senderRaw = bkashSenderNum.trim();
    const trxIdClean = bkashTrxId.trim().toUpperCase();
    const waRaw = waNumber.trim();

    if (!senderRaw || senderRaw.replace(/\D/g, '').length < 10) {
      showToast('যে নম্বর থেকে বিকাশ করেছেন সেটি দিন 📱');
      senderInputRef.current?.focus();
      return;
    }
    if (!trxIdClean || trxIdClean.length < 6) {
      showToast('সঠিক bKash Transaction ID (TrxID) দিন 🧾');
      trxInputRef.current?.focus();
      return;
    }
    if (!waRaw || waRaw.replace(/\D/g, '').length < 10) {
      showToast('আপনার WhatsApp নম্বর দিন (+880) 💬');
      waInputRef.current?.focus();
      return;
    }

    const formattedSender = formatBDNumber(senderRaw);
    const formattedWa = formatBDNumber(waRaw);
    const reasonText = REASONS.find((r) => r.key === reason)?.text || reason;

    const fullMessage = [
      `💙 *New Apology Gift Order — OurMoments*`,
      ``,
      `👤 *For:* ${displayTheir}`,
      `🙋 *From:* ${displayYour}`,
      `💔 *Reason:* ${reasonText}`,
      ``,
      `💌 *Apology Letter / Message:*`,
      message.trim() || '(Default apology message)',
      ``,
      `📸 *Photos Selected:* ${photos.length} photo${photos.length === 1 ? '' : 's'}`,
      `🔐 *Unlock PIN:* ${pinValue || '1234'}`,
      `💡 *PIN Hint:* ${hint.trim() || "It's easy"}`,
      ``,
      `💳 *Payment Details (bKash ৳99):*`,
      `• Sender bKash: ${formattedSender}`,
      `• TrxID: ${trxIdClean}`,
      `• Paid To: ${MERCHANT_BKASH_NUMBER}`,
      `• Customer WhatsApp: ${formattedWa}`,
      `• Email: ${userEmail.trim() || 'Not provided'}`,
      photos.length > 0
        ? `\n📎 *Note:* Please attach your ${photos.length} chosen photo(s) right below in this WhatsApp chat!`
        : ``,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = triggerWhatsAppSend(fullMessage);

    setLastOrder({
      from: displayYour,
      to: displayTheir,
      pin: pinValue,
      bkashTo: MERCHANT_BKASH_NUMBER,
      bkashFrom: formattedSender,
      trxId: trxIdClean,
      whatsapp: formattedWa,
      amount: '৳99',
      fullMessage,
      waUrl,
    });

    playSfx('celebrate');
    burstParticles(['💙', '🎉', '✨', '✉️'], 45);
    setReceiptOpen(true);
  };

  const isBuilderCtaDisabled =
    (step === 1 && !(theirName.trim() && yourName.trim())) ||
    (step === 3 && message.length === 0) ||
    (step === 5 && pinValue.length !== pinLength);

  const stepMeta = STEP_META[step];
  const stepSubDisplay =
    step === 5 ? `Only ${displayTheir} can open it, with this PIN.` : stepMeta.sub;

  const currentNotYetStage =
    notYetClicks > 0
      ? NOT_YET_STAGES[Math.min(notYetClicks - 1, NOT_YET_STAGES.length - 1)]
      : null;

  const effortLabel = forgivenDone
    ? 'SEE HOW MUCH EFFORT? 💙'
    : currentNotYetStage?.effort || '💙 FORGIVENESS LEVEL';
  const progressPct = forgivenDone ? 100 : currentNotYetStage?.pct || 12;
  const pleaDisplay = forgivenDone ? 'Forgiven 🎉' : currentNotYetStage?.plea || '';
  const yesBtnDisplay = currentNotYetStage?.yes || 'Yes, I forgive you 🩵';
  const notYetScale = Math.max(0.58, 1 - notYetClicks * 0.038);

  const firstA = displayYour.charAt(0).toUpperCase();
  const firstB = displayTheir.charAt(0).toUpperCase();

  const countdownMin = String(Math.floor(countdownSec / 60)).padStart(2, '0');
  const countdownS = String(countdownSec % 60).padStart(2, '0');

  const whatsappAdminHref = lastOrder ? lastOrder.waUrl : '#';

  return (
    <div
      className="min-h-screen w-full bg-[#e9edf5] text-[#111827] flex justify-center overflow-x-hidden"
      style={{
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <canvas ref={fxCanvasRef} className="fixed inset-0 pointer-events-none z-[90]" />

      {/* Toast */}
      <div
        className={`fixed bottom-[90px] left-1/2 bg-[#0f172a] text-white py-2.5 px-[18px] rounded-full text-[13px] font-semibold pointer-events-none transition-all duration-250 z-[160] whitespace-nowrap ${
          toastMsg
            ? 'opacity-100 -translate-x-1/2 translate-y-0'
            : 'opacity-0 -translate-x-1/2 translate-y-5'
        }`}
      >
        {toastMsg || ''}
      </div>

      {/* INTRO HEART ANIMATION */}
      <div
        onClick={() => setIntroHidden(true)}
        className={`fixed inset-0 max-w-[430px] mx-auto z-[100] flex items-center justify-center transition-all duration-500 cursor-pointer ${
          introHidden ? 'opacity-0 invisible pointer-events-none' : 'opacity-100 visible'
        }`}
        style={{ background: 'linear-gradient(180deg, #f8faff 0%, #eef3fc 100%)' }}
      >
        <svg className="w-[240px] h-[120px] overflow-visible" viewBox="0 0 240 120">
          <path
            className="apol-heart-path"
            d="M 10 65 Q 55 65, 85 60 C 98 58, 102 35, 115 35 C 124 35, 125 46, 125 46 C 125 46, 128 33, 138 35 C 150 37, 145 58, 125 78 C 118 85, 114 82, 118 74 C 125 62, 145 62, 230 65"
          />
        </svg>
      </div>

      <div className="w-full max-w-[430px] min-h-screen bg-[#f4f6fb] relative flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.12)] overflow-x-hidden">
        {/* ==================== BUILDER STEPS 01 - 05 ==================== */}
        {screen === 'builder' && (
          <div>
            <div className="pt-4 px-5 pb-2.5 bg-[#f4f6fb] sticky top-0 z-20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBuilderBack}
                    title={step === 1 ? 'Back to Home' : 'Back'}
                    className="w-[34px] h-[34px] rounded-full border border-[#e2e8f0] bg-white flex items-center justify-center cursor-pointer text-[#334155] text-base transition-transform active:scale-90"
                  >
                    ‹
                  </button>
                  <div className="flex items-center gap-2 font-bold text-base text-[#0f172a]">
                    <span className="w-[26px] h-[26px] rounded-[7px] bg-[#e0e7ff] text-[#273c9c] flex items-center justify-center text-[13px]">
                      ✉️
                    </span>
                    <span>Apology</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-[42px] font-extrabold text-[#273c9c] leading-none tracking-[-1px]">
                    {stepMeta.num}
                  </span>
                  <span className="text-[14px] font-semibold text-[#94a3b8]">
                    {stepMeta.total}
                  </span>
                </div>
                <div className="flex items-center gap-[18px] text-[24px] opacity-85">
                  <span>💐</span>
                  <span>🩹</span>
                </div>
              </div>

              <h1 className="text-[22px] font-extrabold text-[#0f172a] mt-2 tracking-[-0.4px]">
                {stepMeta.title}
              </h1>
              <p className="text-[13.5px] text-[#6b7280] mt-1">{stepSubDisplay}</p>
            </div>

            <div className="flex-1 pt-4 px-5 pb-[100px] flex flex-col">
              <div className="flex justify-end mb-2.5">
                <button
                  type="button"
                  onClick={toggleSound}
                  className="bg-transparent border-0 text-[20px] cursor-pointer text-[#334155] p-1"
                >
                  {soundEnabled ? '🔊' : '🔇'}
                </button>
              </div>

              {/* STEP 1 */}
              {step === 1 && (
                <div>
                  <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[16px] py-3 px-4 mb-3.5 transition-all focus-within:border-[#273c9c] focus-within:shadow-[0_0_0_3px_rgba(39,60,156,0.12)]">
                    <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                      Their name
                    </span>
                    <input
                      type="text"
                      value={theirName}
                      onChange={(e) => setTheirName(e.target.value)}
                      placeholder="e.g. Nusrat"
                      className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
                    />
                  </div>

                  <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[16px] py-3 px-4 mb-3.5 transition-all focus-within:border-[#273c9c] focus-within:shadow-[0_0_0_3px_rgba(39,60,156,0.12)]">
                    <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                      Your name
                    </span>
                    <input
                      type="text"
                      value={yourName}
                      onChange={(e) => setYourName(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  {REASONS.map((r) => {
                    const selected = reason === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setReason(r.key);
                        }}
                        className={`border-[1.5px] rounded-[16px] py-[18px] px-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 min-h-[112px] ${
                          selected
                            ? 'bg-[#eef2ff] border-[#273c9c] shadow-[0_6px_16px_rgba(39,60,156,0.12)]'
                            : 'bg-white border-[#e2e8f0] hover:border-[#c7d2fe]'
                        }`}
                      >
                        <span className="text-[28px] leading-none">{r.emoji}</span>
                        <span className="text-[13px] font-bold text-[#1e293b] leading-[1.3]">
                          {r.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div>
                  <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[18px] p-4 relative focus-within:border-[#273c9c]">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={400}
                      placeholder="Tell them how you truly feel... Even 'I'm sorry, I miss you' is enough. 💙"
                      className="w-full min-h-[120px] border-0 outline-none resize-none font-inherit text-[15px] leading-[1.55] text-[#0f172a] placeholder:text-[#94a3b8]"
                    />
                    <div className="flex justify-between items-center mt-2 text-[12px] text-[#94a3b8] font-semibold">
                      <span />
                      <span>{message.length} / 400</span>
                    </div>
                  </div>

                  <div className="text-[#273c9c] font-bold text-[12.5px] text-center mt-2.5 mb-1 min-h-[18px]">
                    {message.length > 10 ? "They're going to feel this 🥺" : ''}
                  </div>

                  <div className="flex items-center justify-between my-3">
                    <span className="text-[11px] font-extrabold tracking-[0.4px] text-[#64748b] uppercase">
                      ✨ QUICK FILL — TAP ONE TO START:
                    </span>
                    <div className="inline-flex bg-[#e2e8f0] rounded-full p-[3px]">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setQuickLang('en');
                        }}
                        className={`border-0 py-1 px-3 rounded-full text-[11.5px] font-bold cursor-pointer ${
                          quickLang === 'en'
                            ? 'bg-[#273c9c] text-white'
                            : 'bg-transparent text-[#475569]'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('click');
                          setQuickLang('hi');
                        }}
                        className={`border-0 py-1 px-3 rounded-full text-[11.5px] font-bold cursor-pointer ${
                          quickLang === 'hi'
                            ? 'bg-[#273c9c] text-white'
                            : 'bg-transparent text-[#475569]'
                        }`}
                      >
                        Hinglish
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {QUICK_FILLS[reason][quickLang].map((item, idx) => {
                      const isActive = message === item.text;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            setMessage(item.text);
                          }}
                          className={`border-[1.5px] rounded-[14px] p-3 flex items-start gap-2 cursor-pointer text-left transition-all ${
                            isActive
                              ? 'border-[#273c9c] bg-[#eef2ff]'
                              : 'border-[#e2e8f0] bg-white'
                          }`}
                        >
                          <span className="text-[18px] shrink-0 mt-0.5">{item.icon}</span>
                          <span className="text-[12px] font-semibold text-[#334155] leading-[1.35] line-clamp-3">
                            {item.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] rounded-[18px] py-7 px-4 text-center cursor-pointer transition-all hover:border-[#273c9c] hover:bg-[#eef2ff]"
                  >
                    <div className="text-[32px] mb-2">📷</div>
                    <div className="text-[14.5px] font-bold text-[#273c9c]">
                      Tap to add photos — or drop them here
                    </div>
                    <div className="text-[12px] text-[#64748b] mt-1">
                      JPG or PNG · up to 5 · we shrink them for you
                    </div>
                  </div>

                  {photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2.5 mt-4">
                      {photos.map((src, idx) => (
                        <div
                          key={idx}
                          className="relative rounded-[14px] overflow-hidden aspect-square bg-[#e2e8f0] border-2 border-white shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
                        >
                          <img
                            src={src}
                            alt={`Memory ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#273c9c] text-white text-[11px] font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute top-1.5 right-1.5 w-[22px] h-[22px] rounded-full bg-[#0f172a]/70 text-white border-0 text-[12px] cursor-pointer flex items-center justify-center"
                          >
                            ✕
                          </button>
                          <span className="absolute bottom-1.5 left-1.5 bg-[#273c9c] text-white text-[10px] font-bold py-0.5 px-[7px] rounded-[6px]">
                            ✓ Added
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {photos.length > 0 && (
                    <div className="text-center text-[13px] font-bold text-[#273c9c] mt-3.5">
                      {photos.length}/5 added
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => goToStep(5)}
                    className="block text-center mt-[22px] text-[13.5px] font-bold text-[#273c9c] bg-transparent border-0 cursor-pointer w-full"
                  >
                    Skip — I&apos;ll just send my words 💙
                  </button>
                </div>
              )}

              {/* STEP 5 */}
              {step === 5 && (
                <div>
                  <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[18px] p-4 mb-3.5">
                    <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                      Gift PIN
                    </span>
                    <div>
                      <div className="inline-flex bg-[#f1f5f9] p-1 rounded-[12px] mt-2.5">
                        <button
                          type="button"
                          onClick={() => handlePinLengthChange(4)}
                          className={`border-0 py-[7px] px-3.5 rounded-[9px] text-[13px] font-bold cursor-pointer ${
                            pinLength === 4
                              ? 'bg-[#273c9c] text-white'
                              : 'bg-transparent text-[#475569]'
                          }`}
                        >
                          4 digits
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePinLengthChange(6)}
                          className={`border-0 py-[7px] px-3.5 rounded-[9px] text-[13px] font-bold cursor-pointer ${
                            pinLength === 6
                              ? 'bg-[#273c9c] text-white'
                              : 'bg-transparent text-[#475569]'
                          }`}
                        >
                          6 digits
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2.5 mt-4 mb-3 justify-center">
                      {setupPinDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            setupPinRefs.current[i] = el;
                          }}
                          type={pinMasked ? 'password' : 'tel'}
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleSetupPinInput(i, e.target.value)}
                          onKeyDown={(e) => handleSetupPinKeyDown(i, e)}
                          className={`border-[1.5px] border-[#cbd5e1] rounded-[14px] text-center font-extrabold text-[#0f172a] outline-none transition-all focus:border-[#273c9c] focus:shadow-[0_0_0_3px_rgba(39,60,156,0.12)] ${
                            pinLength === 6
                              ? 'w-[44px] h-[52px] text-[19px]'
                              : 'w-[54px] h-[58px] text-[22px]'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        setPinMasked((m) => !m);
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-full py-[5px] px-3 text-[12px] font-bold text-[#334155] cursor-pointer"
                    >
                      {pinMasked ? '👁️ Show' : '👁️ Hide'}
                    </button>
                    <p className="text-[12px] text-[#64748b] mt-2">
                      {pinLength === 4
                        ? 'Easy to remember. Want more security? Pick 6.'
                        : 'Harder to guess.'}
                    </p>
                  </div>

                  <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[16px] py-3 px-4 mb-3.5 transition-all focus-within:border-[#273c9c] focus-within:shadow-[0_0_0_3px_rgba(39,60,156,0.12)]">
                    <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                      Hint for {displayTheir}{' '}
                      <small className="font-medium text-[#94a3b8]">optional</small>
                    </span>
                    <input
                      type="text"
                      value={hint}
                      onChange={(e) => setHint(e.target.value)}
                      placeholder="e.g. the day we first met"
                      className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
                    />
                  </div>

                  <div className="bg-[#eef2ff] rounded-[14px] py-3 px-3.5 flex items-center gap-2.5 text-[12.5px] text-[#334155] leading-[1.4]">
                    <span>🔒</span>
                    <span>
                      {displayTheir} will type this PIN to open the gift. You will see it again
                      with your link.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div
              className="fixed bottom-0 w-full max-w-[430px] pt-3.5 px-5 pb-5 z-[25]"
              style={{
                background: 'linear-gradient(180deg, rgba(244,246,251,0) 0%, #f4f6fb 28%)',
              }}
            >
              <button
                type="button"
                disabled={isBuilderCtaDisabled}
                onClick={handleNextStep}
                className="w-full p-4 rounded-full border-0 text-white font-inherit text-base font-bold cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
                style={{
                  background: isBuilderCtaDisabled
                    ? 'linear-gradient(90deg, #b8c4e0 0%, #a5d8e6 100%)'
                    : '#273c9c',
                  boxShadow: isBuilderCtaDisabled
                    ? 'none'
                    : '0 10px 24px rgba(39, 60, 156, 0.25)',
                }}
              >
                {stepMeta.cta}
              </button>
            </div>
          </div>
        )}

        {/* ==================== SCREEN 6: PIN UNLOCK ==================== */}
        {screen === 'unlock' && (
          <div className="flex flex-col min-h-screen bg-[#f6f8fc] p-5">
            <span className="inline-block bg-[#0f172a] text-white text-[11px] font-extrabold tracking-[0.6px] py-[5px] px-3 rounded-full self-start">
              PREVIEW
            </span>

            <div className="flex-1 flex flex-col items-center justify-center text-center pb-10">
              <div className="w-[116px] h-[82px] bg-white border-[1.5px] border-[#cbd5e1] rounded-[14px] relative flex items-center justify-center shadow-[0_12px_28px_rgba(15,23,42,0.06)] mb-[22px] overflow-hidden">
                <div className="apol-lock-flap absolute top-0 left-0 right-0 h-[42px] border-b-[1.5px] border-[#cbd5e1] bg-[#f8fafc]" />
                <div className="w-[34px] h-[34px] rounded-full bg-[#273c9c] text-white flex items-center justify-center text-[15px] z-[2]">
                  🔒
                </div>
              </div>

              <div className="text-[11px] font-extrabold tracking-[1.4px] text-[#273c9c] uppercase">
                A PRIVATE GIFT
              </div>
              <h2 className="text-[30px] font-extrabold text-[#0f172a] mt-1.5 mb-2">
                For {displayTheir}
              </h2>
              <p className="text-[14px] text-[#64748b] max-w-[260px] leading-[1.45]">
                {displayYour} locked this gift. Enter the {pinLength}-digit PIN to open it.
              </p>

              <div className="flex gap-2.5 my-4 justify-center">
                {unlockPinDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      unlockPinRefs.current[i] = el;
                    }}
                    type="tel"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleUnlockPinInput(i, e.target.value)}
                    onKeyDown={(e) => handleUnlockPinKeyDown(i, e)}
                    className={`rounded-[14px] text-center font-extrabold outline-none transition-all border-2 ${
                      unlockValid
                        ? 'border-[#16a34a] bg-[#f0fdf4] text-[#16a34a]'
                        : unlockErrorShake
                        ? 'border-[#ef4444] bg-white text-[#0f172a] apol-shake'
                        : 'border-[#cbd5e1] bg-white text-[#0f172a] focus:border-[#273c9c]'
                    } ${pinLength === 6 ? 'w-[44px] h-[52px] text-[19px]' : 'w-[54px] h-[58px] text-[22px]'}`}
                  />
                ))}
              </div>

              <div className="text-[13px] font-bold text-[#16a34a] min-h-[20px] mb-2.5">
                {unlockStatus}
              </div>
              <p className="text-[12.5px] text-[#64748b]">
                Ask {displayYour} if you do not have it.
              </p>

              {hint.trim() && (
                <div className="bg-white border border-[#e2e8f0] rounded-[12px] py-2.5 px-4 text-[13px] text-[#475569] w-full max-w-[320px] mt-3 mb-[18px]">
                  💡 Hint from {displayYour}: {hint.trim()}
                </div>
              )}

              <button
                type="button"
                onClick={() => checkUnlockCode(unlockPinDigits)}
                className="w-full max-w-[320px] p-4 rounded-full border-0 bg-[#273c9c] text-white font-inherit text-base font-bold cursor-pointer flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(39,60,156,0.25)] active:scale-[0.98]"
              >
                Open the gift
              </button>

              <div className="flex gap-6 mt-[18px]">
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className="bg-transparent border-0 text-[13.5px] font-bold text-[#334155] cursor-pointer"
                >
                  Back to edit
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className="bg-transparent border-0 text-[13.5px] font-bold text-[#334155] cursor-pointer"
                >
                  Change PIN
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SCREEN 7: EXPERIENCE VIEW ==================== */}
        {screen === 'experience' && (
          <div
            className="flex flex-col min-h-screen text-white relative overflow-x-hidden pb-10"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, #193185 0%, #091136 75%, #050922 100%)',
            }}
          >
            <div className="flex items-center justify-between py-4 px-[18px] sticky top-0 z-40">
              <button
                type="button"
                onClick={() => goToStep(5)}
                className="bg-white/14 backdrop-blur-md border border-white/20 text-white py-[7px] px-3.5 rounded-full text-[12.5px] font-bold cursor-pointer"
              >
                ← Back
              </button>
              <div className="bg-[#facc15] text-[#0f172a] py-1.5 px-3.5 rounded-full text-[11.5px] font-extrabold flex items-center gap-1.5">
                👁️ PREVIEW MODE
              </div>
              <button
                type="button"
                onClick={toggleSound}
                className="w-9 h-9 rounded-full bg-white/14 border-0 text-white text-base cursor-pointer flex items-center justify-center"
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
            </div>

            {/* STAGE A: ENVELOPE */}
            {expStage === 'envelope' && (
              <div className="flex-1 flex flex-col items-center justify-center p-5 text-center min-h-[75vh]">
                <div className="text-[18px] font-bold mb-[26px] text-[#f8fafc]">
                  💙 {displayTheir}, you have a message
                </div>

                <div
                  onClick={openEnvelope}
                  className="w-[320px] h-[210px] relative cursor-pointer mx-auto"
                  style={{ perspective: '1000px' }}
                >
                  <div className="absolute inset-0 bg-[#991b1b] rounded-[12px] shadow-[0_24px_48px_rgba(0,0,0,0.45)]" />

                  <div
                    className={`absolute left-3.5 right-3.5 bottom-2.5 h-[175px] bg-[#fffbeb] rounded-[8px] p-4 text-center z-[2] shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-transform duration-700 ${
                      envelopeOpened ? '-translate-y-[75px]' : 'translate-y-0'
                    }`}
                  >
                    <div className="text-[20px] mb-1.5">💙</div>
                    <div className="text-[12px] text-[#64748b] font-bold">For you...</div>
                  </div>

                  <div className="apol-env-front absolute inset-0 z-[3] pointer-events-none rounded-[12px] overflow-hidden" />

                  <div
                    className="apol-env-bottom-flap absolute inset-0 z-[4] rounded-b-[12px] pointer-events-none"
                    style={{ background: 'linear-gradient(0deg, #b91c1c 0%, #dc2626 100%)' }}
                  />

                  <div
                    className={`apol-env-top-flap absolute top-0 left-0 right-0 h-[122px] transition-transform duration-600 rounded-t-[12px] ${
                      envelopeOpened ? 'z-[1]' : 'z-[5]'
                    }`}
                    style={{
                      background: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 100%)',
                      transform: envelopeOpened ? 'rotateX(180deg)' : 'rotateX(0deg)',
                    }}
                  />

                  <div
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[54px] h-[54px] rounded-full border-[3px] border-[#fef08a] shadow-[0_6px_16px_rgba(0,0,0,0.35)] flex items-center justify-center text-[13px] font-extrabold text-[#78350f] z-[6] transition-all duration-300 ${
                      envelopeOpened ? 'opacity-0 scale-50' : 'opacity-100 scale-100'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #fde047, #eab308 65%, #ca8a04 100%)',
                    }}
                  >
                    {firstA}💙{firstB}
                  </div>
                </div>

                <div className="text-[24px] mt-6 apol-bounce-up">👆</div>
                <button
                  type="button"
                  onClick={openEnvelope}
                  className="mt-2.5 bg-white/14 border border-white/35 text-white py-3 px-7 rounded-full text-[15px] font-bold cursor-pointer backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
                >
                  Tap to open 💙
                </button>
              </div>
            )}

            {/* STAGE B: LETTER & FORGIVENESS */}
            {expStage === 'letter' && (
              <div className="flex flex-col items-center pt-2.5 px-5 pb-[30px]">
                <div className="apol-lined-paper w-full rounded-[20px] pt-6 px-[22px] pb-7 text-[#1e293b] shadow-[0_20px_45px_rgba(0,0,0,0.35)] relative">
                  <div className="text-[20px] font-extrabold text-[#0f172a] mb-3.5">
                    Hey {displayTheir}, 💙
                  </div>
                  <div className="text-[13px] text-[#94a3b8] italic mb-2">
                    ✍️ {displayYour} is pouring their heart out •••
                  </div>
                  <div className="text-[15.5px] leading-[32px] text-[#1e293b] min-h-[160px] whitespace-pre-wrap">
                    {typedLetter}
                  </div>
                  <div
                    className={`mt-[18px] text-[24px] font-bold text-[#273c9c] transition-opacity duration-500 ${
                      typingDone ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    — {displayYour} 💙
                  </div>
                  <div className="absolute bottom-3.5 right-3.5 w-[34px] h-[34px] rounded-full bg-[#dbeafe] flex items-center justify-center text-base">
                    💙
                  </div>
                </div>

                <div className="mt-[22px] mb-2 text-center relative">
                  <div
                    className="w-[118px] h-[118px] rounded-[24px] inline-flex flex-col items-center justify-center text-[74px] apol-cat-bob"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
                      filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.4))',
                    }}
                  >
                    🥺
                    <span className="text-[24px] -mt-3.5">🐾💙</span>
                  </div>
                </div>

                <div className="w-full text-center mt-4 pt-2.5 pb-5 relative">
                  <div className="text-[22px] font-extrabold mb-3">Will you forgive me? 🥺</div>
                  <div className="text-[11px] font-extrabold tracking-[1px] text-[#93c5fd] uppercase mb-2">
                    {effortLabel}
                  </div>
                  <div className="w-[72%] h-2 bg-white/16 rounded-full mx-auto mb-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-350"
                      style={{
                        width: `${progressPct}%`,
                        background: 'linear-gradient(90deg, #3b82f6, #38bdf8, #818cf8)',
                      }}
                    />
                  </div>
                  <div className="text-[13px] text-[#cbd5e1] min-h-[20px] mb-3 font-semibold">
                    {pleaDisplay}
                  </div>

                  <button
                    type="button"
                    onClick={acceptForgiveness}
                    className="w-[86%] py-4 px-5 rounded-full border-0 text-white font-inherit text-[17px] font-extrabold cursor-pointer shadow-[0_10px_28px_rgba(14,165,233,0.4)] transition-transform active:scale-[0.96]"
                    style={{ background: 'linear-gradient(90deg, #1d4ed8 0%, #0ea5e9 100%)' }}
                  >
                    {yesBtnDisplay}
                  </button>

                  <div
                    ref={notYetArenaRef}
                    className="relative w-full h-[76px] mt-3.5 flex items-center justify-center"
                  >
                    <button
                      type="button"
                      onClick={dodgeNotYet}
                      style={{
                        transform: `translate(${notYetOffset.x}px, ${notYetOffset.y}px) scale(${notYetScale})`,
                      }}
                      className="bg-white/12 border border-white/24 text-[#e2e8f0] py-2.5 px-[22px] rounded-full font-inherit text-[13.5px] font-bold cursor-pointer transition-all duration-200 relative"
                    >
                      Not yet 🙈
                    </button>
                  </div>

                  <div className="text-[12.5px] text-[#93c5fd] mt-2.5 opacity-90">
                    💙 {displayYour} is waiting for you...
                  </div>
                </div>
              </div>
            )}

            {/* STAGE C: CELEBRATION & POLAROID */}
            {expStage === 'celebrate' && (
              <div className="flex flex-col items-center pt-3.5 px-5 pb-[30px] text-center">
                <div className="text-[13.5px] text-[#cbd5e1] mb-4 font-semibold">
                  This means everything 🙏 — {displayYour}
                </div>

                <div
                  onClick={cyclePhoto}
                  className="bg-white pt-3.5 px-3.5 pb-[18px] rounded-[16px] w-[256px] shadow-[0_22px_45px_rgba(0,0,0,0.45)] -rotate-[1.5deg] mb-[22px] cursor-pointer transition-transform active:rotate-0 active:scale-[0.98]"
                >
                  <img
                    src={
                      photos.length > 0
                        ? photos[photoIndex % photos.length]
                        : DEFAULT_MEMORY_PHOTO
                    }
                    alt="Memory"
                    className="w-full h-[220px] object-cover rounded-[10px] bg-[#e2e8f0] block"
                  />
                  <div
                    className="text-[24px] font-bold text-[#273c9c] mt-3"
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    {displayYour} 💙
                  </div>
                </div>

                <div className="w-full bg-white/9 border border-dashed border-white/28 rounded-[16px] py-[18px] px-5 text-[14px] leading-[1.55] text-[#f1f5f9] min-h-[92px] flex items-center justify-center">
                  {QUOTES[quoteIndex]}
                </div>

                <div className="flex gap-1.5 mt-3.5 mb-[18px]">
                  {QUOTES.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === quoteIndex ? 'w-[18px] bg-[#facc15]' : 'w-1.5 bg-white/30'
                      }`}
                    />
                  ))}
                </div>

                <div className="text-[13px] text-[#cbd5e1] mb-3.5">
                  👆 This is exactly what {displayTheir} will feel.
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setScreen('checkout');
                  }}
                  className="w-full p-4 rounded-full border-0 text-white font-inherit text-[16.5px] font-extrabold cursor-pointer shadow-[0_10px_26px_rgba(14,165,233,0.4)]"
                  style={{ background: 'linear-gradient(90deg, #1d4ed8 0%, #0ea5e9 100%)' }}
                >
                  Send It to {displayTheir} 🩵
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== SCREEN 8: CHECKOUT (BKASH) ==================== */}
        {screen === 'checkout' && (
          <div className="flex flex-col min-h-screen bg-[#f4f6fb] pt-[18px] px-5 pb-9">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-[7px] bg-[#e0e7ff] text-[#273c9c] flex items-center justify-center text-[17px]">
                  ✉️
                </span>
                <div>
                  <small className="block text-[11.5px] text-[#64748b]">Your gift</small>
                  <strong className="text-[18px] text-[#0f172a]">
                    Apology for {displayTheir}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setScreen('experience');
                }}
                className="w-[34px] h-[34px] rounded-full border border-[#e2e8f0] bg-white flex items-center justify-center cursor-pointer text-[#334155] text-base"
              >
                ✕
              </button>
            </div>

            <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[18px] p-4 mb-3.5">
              <div className="flex justify-between items-center pb-3 border-b border-[#f1f5f9]">
                <div>
                  <span className="bg-[#dcfce7] text-[#15803d] text-[12px] font-extrabold py-1 px-2.5 rounded-full inline-block mb-1">
                    Launch offer · 80% off
                  </span>
                  <div className="text-[13px] text-[#64748b] font-semibold">To pay</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] text-[#94a3b8] line-through">৳499 · -৳400</div>
                  <div className="text-[26px] font-extrabold text-[#0f172a]">৳99</div>
                </div>
              </div>

              <div className="text-[12.5px] font-bold text-[#ea580c] mt-2.5 mb-3">
                🕒 Offer price ends in{' '}
                <span>
                  {countdownMin}:{countdownS}
                </span>
              </div>

              <ul className="list-none flex flex-col gap-[9px] text-[13px] font-semibold text-[#334155]">
                <li className="flex items-center gap-[9px]">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#dcfce7] text-[#16a34a] inline-flex items-center justify-center text-[11px] font-extrabold">
                    ✓
                  </span>
                  <span>A private page made only for {displayTheir}</span>
                </li>
                <li className="flex items-center gap-[9px]">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#dcfce7] text-[#16a34a] inline-flex items-center justify-center text-[11px] font-extrabold">
                    ✓
                  </span>
                  <span>Opens on any phone, no app needed</span>
                </li>
                <li className="flex items-center gap-[9px]">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#dcfce7] text-[#16a34a] inline-flex items-center justify-center text-[11px] font-extrabold">
                    ✓
                  </span>
                  <span>Stays live for 90 days</span>
                </li>
              </ul>
            </div>

            {/* BKASH PAYMENT CARD */}
            <div
              className="border-[1.5px] border-[#f9a8d4] rounded-[18px] p-4 mb-3.5"
              style={{ background: 'linear-gradient(135deg, #fff5f9 0%, #fce7f3 100%)' }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 font-extrabold text-[15px] text-[#e2136e]">
                  <span className="w-7 h-7 rounded-[8px] bg-[#e2136e] text-white inline-flex items-center justify-center text-[15px] font-extrabold">
                    b
                  </span>
                  <span>Pay with bKash</span>
                </div>
                <span className="bg-white text-[#e2136e] border border-[#f472b6] text-[11px] font-extrabold py-[3px] px-[9px] rounded-full">
                  Send Money (Personal)
                </span>
              </div>

              <div className="text-[12px] text-[#831843] leading-[1.5] mb-3 font-semibold">
                ১. নিচের বিকাশ নম্বরে <strong>৳99</strong> Send Money করুন:
                <br />
                ২. টাকা পাঠানোর পর যে নম্বর থেকে পাঠিয়েছেন এবং <strong>TrxID</strong> নিচে দিন:
              </div>

              <div className="bg-white border-[1.5px] border-dashed border-[#f472b6] rounded-[12px] py-2.5 px-3.5 flex items-center justify-between mt-2 mb-3">
                <div>
                  <div className="text-[10.5px] text-[#9d174d] font-bold">
                    bKash Personal Number
                  </div>
                  <div className="text-[18px] font-extrabold text-[#0f172a] tracking-[0.5px]">
                    {MERCHANT_BKASH_NUMBER}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyBkashNumber}
                  className="bg-[#e2136e] text-white border-0 rounded-[8px] py-1.5 px-3 text-[12px] font-bold cursor-pointer active:scale-95"
                >
                  📋 Copy
                </button>
              </div>

              <div className="bg-white border-[1.5px] border-[#f472b6] rounded-[12px] py-2.5 px-3 mb-2.5">
                <span className="inline-block text-[11px] font-extrabold text-[#e2136e] mb-1">
                  যে নম্বর থেকে বিকাশ করেছেন (Sender bKash Number) *
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="bg-[#f1f5f9] py-1.5 px-2.5 rounded-[8px] text-[14px] font-bold text-[#334155] whitespace-nowrap">
                    +880
                  </span>
                  <input
                    ref={senderInputRef}
                    type="tel"
                    maxLength={11}
                    value={bkashSenderNum}
                    onChange={(e) => setBkashSenderNum(e.target.value)}
                    placeholder="17XXXXXXXX"
                    className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
                  />
                </div>
              </div>

              <div className="bg-white border-[1.5px] border-[#f472b6] rounded-[12px] py-2.5 px-3">
                <span className="inline-block text-[11px] font-extrabold text-[#e2136e] mb-1">
                  bKash Transaction ID (TrxID) *
                </span>
                <input
                  ref={trxInputRef}
                  type="text"
                  value={bkashTrxId}
                  onChange={(e) => setBkashTrxId(e.target.value.toUpperCase())}
                  placeholder="e.g. BHG74K92LP"
                  className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent uppercase placeholder:text-[#9ca3af] placeholder:font-medium"
                />
              </div>
            </div>

            <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[16px] py-3 px-4 mb-3.5 focus-within:border-[#273c9c]">
              <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                Your WhatsApp number (to receive gift link) *
              </span>
              <div className="flex items-center gap-2.5">
                <span className="bg-[#f1f5f9] py-1.5 px-2.5 rounded-[8px] text-[14px] font-bold text-[#334155] whitespace-nowrap">
                  +880
                </span>
                <input
                  ref={waInputRef}
                  type="tel"
                  maxLength={11}
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="17XXXXXXXX"
                  className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
                />
              </div>
            </div>

            <div className="bg-white border-[1.5px] border-[#e2e8f0] rounded-[16px] py-3 px-4 mb-3.5 focus-within:border-[#273c9c]">
              <span className="inline-block text-[11.5px] font-bold text-[#273c9c] bg-[#eef2ff] py-0.5 px-2 rounded-[6px] mb-1.5">
                Email (optional)
              </span>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border-0 outline-none font-inherit text-base font-semibold text-[#0f172a] bg-transparent placeholder:text-[#9ca3af] placeholder:font-medium"
              />
            </div>

            <p className="text-[11.5px] text-[#64748b] mb-3.5">
              ⓘ Tick the box below and we&apos;ll send your gift link on WhatsApp after verifying
              TrxID.
            </p>

            <div className="text-[12.5px] font-bold text-[#475569] mt-1.5 mb-2.5">
              💬 From our customers
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1.5 mb-3.5">
              <div className="min-w-[118px] h-[145px] bg-[#0f172a] rounded-[12px] p-2.5 text-white text-[10px] flex flex-col justify-between border border-[#334155]">
                <div className="text-[#4ade80] font-bold">WhatsApp</div>
                <div>&quot;She literally cried after clicking Not Yet 10 times 😭💙&quot;</div>
                <div className="text-[#94a3b8]">10:42 PM ✓✓</div>
              </div>
              <div className="min-w-[118px] h-[145px] bg-[#0f172a] rounded-[12px] p-2.5 text-white text-[10px] flex flex-col justify-between border border-[#334155]">
                <div className="text-[#4ade80] font-bold">WhatsApp</div>
                <div>&quot;Best ৳99 spent, she forgave me immediately!&quot;</div>
                <div className="text-[#94a3b8]">11:15 PM ✓✓</div>
              </div>
              <div className="min-w-[118px] h-[145px] bg-[#0f172a] rounded-[12px] p-2.5 text-white text-[10px] flex flex-col justify-between border border-[#334155]">
                <div className="text-[#4ade80] font-bold">WhatsApp</div>
                <div>&quot;The PIN lock &amp; envelope animation felt so personal ✨&quot;</div>
                <div className="text-[#94a3b8]">09:18 PM ✓✓</div>
              </div>
            </div>

            <label className="bg-[#f0fdf4] border-[1.5px] border-[#bbf7d0] rounded-[14px] py-3 px-3.5 relative mb-3.5 flex items-center gap-3 cursor-pointer">
              <span className="absolute -top-2.5 left-3 bg-[#16a34a] text-white text-[10px] font-extrabold py-0.5 px-2 rounded-[6px]">
                Recommended
              </span>
              <input
                type="checkbox"
                checked={waOptIn}
                onChange={(e) => setWaOptIn(e.target.checked)}
                className="w-5 h-5 accent-[#16a34a]"
              />
              <span className="text-[13px] font-bold text-[#14532d] flex-1">
                Send my ourMoments Apology gift link on WhatsApp
              </span>
              <span className="text-[24px]">💬</span>
            </label>

            <button
              type="button"
              onClick={completePayment}
              className="w-full p-4 rounded-full border-0 bg-[#e2136e] text-white font-inherit text-base font-bold cursor-pointer flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(226,19,110,0.28)] active:scale-[0.98]"
            >
              Confirm bKash ৳99 &amp; send to {displayTheir}
            </button>

            <div className="flex justify-between text-[11px] text-[#64748b] font-semibold mt-3 px-1.5">
              <span>🔒 Verified bKash</span>
              <span>⚡ Link in seconds</span>
              <span>📅 Live 90 days</span>
            </div>
          </div>
        )}
      </div>

      {/* PAYMENT CONFIRMATION RECEIPT MODAL */}
      {receiptOpen && lastOrder && (
        <div className="fixed inset-0 max-w-[430px] mx-auto bg-[#0f172a]/72 backdrop-blur-sm z-[150] flex items-center justify-center p-5">
          <div className="bg-white rounded-[22px] p-[22px] w-full text-center shadow-[0_24px_50px_rgba(0,0,0,0.3)]">
            <div className="text-[44px] mb-1.5">✅</div>
            <h3 className="text-[20px] font-extrabold text-[#0f172a]">
              bKash Payment Submitted!
            </h3>
            <p className="text-[13px] text-[#64748b] mt-1">
              আপনার পেমেন্ট তথ্য ও গিফট অর্ডার রেকর্ড হয়েছে।
            </p>

            <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-[14px] py-3 px-3.5 text-left text-[13px] my-3.5 leading-[1.75]">
              <div>
                <strong className="text-[#0f172a]">Gift:</strong> Apology for {lastOrder.to} (From{' '}
                {lastOrder.from})
              </div>
              <div>
                <strong className="text-[#0f172a]">Amount Paid:</strong> ৳99 (bKash)
              </div>
              <div>
                <strong className="text-[#0f172a]">Sent To:</strong> {lastOrder.bkashTo}
              </div>
              <div>
                <strong className="text-[#0f172a]">Sender bKash No:</strong> {lastOrder.bkashFrom}
              </div>
              <div>
                <strong className="text-[#0f172a]">TrxID:</strong>{' '}
                <span className="text-[#e2136e] font-extrabold">{lastOrder.trxId}</span>
              </div>
              <div>
                <strong className="text-[#0f172a]">Delivery WhatsApp:</strong> {lastOrder.whatsapp}
              </div>
              <div>
                <strong className="text-[#0f172a]">Gift PIN:</strong> {lastOrder.pin}
              </div>
            </div>

            <a
              href={whatsappAdminHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-4 rounded-full border-0 bg-[#25D366] text-white font-inherit text-base font-bold cursor-pointer flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(37,211,102,0.28)] mb-2.5 no-underline"
            >
              📲 Send Full Details &amp; Photos on WhatsApp
            </a>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyFullOrderText(lastOrder.fullMessage);
                if (ok) {
                  setCopiedOrder(true);
                  window.setTimeout(() => setCopiedOrder(false), 2000);
                }
              }}
              className="w-full py-2.5 px-4 rounded-full bg-[#f8fafc] border border-[#cbd5e1] text-[#0f172a] text-[13px] font-bold cursor-pointer mb-1"
            >
              {copiedOrder ? '✓ সব তথ্য কপি হয়েছে!' : '📋 Copy Full Order Details'}
            </button>
            <button
              type="button"
              onClick={() => setReceiptOpen(false)}
              className="mt-3 bg-transparent border-0 text-[13.5px] font-bold text-[#334155] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Apology;
