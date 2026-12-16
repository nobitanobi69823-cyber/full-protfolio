import React, { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend, copyFullOrderText } from '../utils/whatsappOrder';
import proposalCardImg from '../assets/images/proposal_gift_card_1797317546779.jpg';

interface ProposalProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type ScreenMode = 'builder' | 'weaving' | 'unlock' | 'proposal' | 'celebrate' | 'checkout';
type RelationType =
  | 'Girlfriend'
  | 'Boyfriend'
  | 'Female Bestie'
  | 'Male Bestie'
  | 'Brother'
  | 'Sister';
type MediaMode = 'gif' | 'photos';
type TemplateLang = 'hinglish' | 'english';

interface LoveCard {
  art: string;
  caption: string;
}

interface PleaOption {
  plea: string;
  yesEmoji: string;
}

interface ToastState {
  message: string;
  type: 'info' | 'error';
}

const BKASH_NUMBER = '01799615706';

const RELATIONS: { label: RelationType; emoji: string }[] = [
  { label: 'Girlfriend', emoji: '💑' },
  { label: 'Boyfriend', emoji: '💏' },
  { label: 'Female Bestie', emoji: '💜' },
  { label: 'Male Bestie', emoji: '💙' },
  { label: 'Brother', emoji: '🧡' },
  { label: 'Sister', emoji: '🌸' },
];

const PRESET_QUESTIONS = [
  '💕 Will you be my girlfriend?',
  '💍 Will you be mine forever?',
  '🌹 Will you be my valentine?',
];

const LOVE_CARDS: LoveCard[] = [
  { art: '🐭💋🐭', caption: 'FOREVER YOURS' },
  { art: '🐧💞🐧', caption: 'I LOVE YOU!!!' },
  { art: '🐱🤗🐱', caption: 'WARMEST HUGS' },
  { art: '🐻❤️', caption: 'I LOVE YOU' },
];

const LETTER_TEMPLATES: Record<TemplateLang, string[]> = {
  hinglish: [
    'Main ye roz nahi bolta, par soch yahi hai – tum mere din ki sabse aasan cheez ho. Baaki sab kitna bhi bhaari ho, tumhara ek message sab halka kar deta hai. Thank you for being here.',
    'Pehli baar jab tum hasi thi, mujhe usi waqt laga tha ki ye yaad rakhne wala din hai. Aaj tak yaad hai. Tumhari her chhoti si baat mere liye badi hai – tum meri favourite ho.',
  ],
  english: [
    "I don't say this enough, so I'm writing it down instead. You are the easiest part of my day. However heavy everything else gets, one message from you makes it lighter. Thank you for being here.",
    'The first time you smiled at me I remember thinking I would want to remember it. I still do. Every small thing you do lands bigger than you know, and you are still my favourite person alive.',
  ],
};

const NO_PLEAS: PleaOption[] = [
  { plea: 'Wait, think again 🥺', yesEmoji: '🥺' },
  { plea: 'My heart ❤️', yesEmoji: '' },
  { plea: 'That hurt a little 💔', yesEmoji: '💔' },
  { plea: 'Last chance to say yes 🤍', yesEmoji: '🥹' },
  { plea: "I'll wait... 🙈", yesEmoji: '💀' },
  { plea: "Don't leave 🥺", yesEmoji: '🥺' },
];

export const Proposal: React.FC<ProposalProps> = ({ onNavigate, initialName = 'Nusrat' }) => {
  // Intro & screen state
  const [introHidden, setIntroHidden] = useState(false);
  const [screen, setScreen] = useState<ScreenMode>('builder');
  const [currentStep, setCurrentStep] = useState(1);

  // Gift configuration state
  const [theirName, setTheirName] = useState(initialName);
  const [yourName, setYourName] = useState('Rahul');
  const [relation, setRelation] = useState<RelationType | ''>('');
  const [selectedPresetQ, setSelectedPresetQ] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [mediaMode, setMediaMode] = useState<MediaMode>('gif');
  const [selectedGifIndex, setSelectedGifIndex] = useState(1); // matches initial 🐧💞🐧 I LOVE YOU!!!
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([proposalCardImg]);
  const [letterText, setLetterText] = useState('');
  const [templateLang, setTemplateLang] = useState<TemplateLang>('hinglish');

  // PIN state
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [createPinDigits, setCreatePinDigits] = useState<string[]>(['', '', '', '']);
  const [pinVisible, setPinVisible] = useState(true);
  const [pinHintInput, setPinHintInput] = useState('');

  // Weaving state
  const [weavingTick, setWeavingTick] = useState(0);

  // Unlock state
  const [unlockPinDigits, setUnlockPinDigits] = useState<string[]>(['', '', '', '']);
  const [unlockError, setUnlockError] = useState('');

  // Proposal dodging state
  const [noClickCount, setNoClickCount] = useState(0);
  const [noDodgedPos, setNoDodgedPos] = useState<{ left: number; top: number } | null>(null);

  // Celebrate & letter reveal state
  const [letterOpened, setLetterOpened] = useState(false);
  const [typedLetter, setTypedLetter] = useState('');
  const [typingFinished, setTypingFinished] = useState(false);
  const [showPolaroid, setShowPolaroid] = useState(false);
  const [currentPhotoIdx, setCurrentPhotoIdx] = useState(0);

  // Checkout state
  const [senderBkash, setSenderBkash] = useState('');
  const [txnId, setTxnId] = useState('');
  const [receiptData, setReceiptData] = useState<{
    formattedSender: string;
    txnId: string;
    waUrl: string;
    fullText: string;
  } | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  // Audio & Toast state
  const [isPlaying, setIsPlaying] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Refs
  const createPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const unlockPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const proposalCardRef = useRef<HTMLDivElement | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const relationTimerRef = useRef<number | null>(null);
  const weavingIntervalRef = useRef<number | null>(null);
  const weavingTimeoutRef = useRef<number | null>(null);
  const typerIntervalRef = useRef<number | null>(null);
  const confettiRafRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const displayName = theirName.trim() || 'Nusrat';
  const senderName = yourName.trim() || 'Rahul';
  const activeQuestion = selectedPresetQ || customQuestion.trim();
  const createdPin = createPinDigits.join('');
  const resolvedHint = pinHintInput.trim() || "It's easy";
  const trimmedLetter = letterText.trim();
  const wordCount = trimmedLetter ? trimmedLetter.split(/\s+/).length : 0;

  useOccasionMusic(
    'proposal',
    screen === 'weaving' || screen === 'unlock' || screen === 'proposal' || screen === 'celebrate',
    isPlaying
  );

  // Intro timer & full unmount cleanup
  useEffect(() => {
    const introTimer = window.setTimeout(() => {
      setIntroHidden(true);
    }, 2400);

    return () => {
      window.clearTimeout(introTimer);
      if (relationTimerRef.current) window.clearTimeout(relationTimerRef.current);
      if (weavingIntervalRef.current) window.clearInterval(weavingIntervalRef.current);
      if (weavingTimeoutRef.current) window.clearTimeout(weavingTimeoutRef.current);
      if (typerIntervalRef.current) window.clearInterval(typerIntervalRef.current);
      if (confettiRafRef.current) window.cancelAnimationFrame(confettiRafRef.current);
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const showToast = (message: string, type: 'info' | 'error' = 'info') => {
    setToast({ message, type });
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const toggleAudio = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) unlockOccasionAudio();
      return next;
    });
  };

  const goToStep = (step: number) => {
    setScreen('builder');
    setCurrentStep(step);
  };

  const handleBackStep = () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    } else {
      onNavigate('projects');
    }
  };

  const handleSelectRelation = (rel: RelationType) => {
    setRelation(rel);
    if (relationTimerRef.current) window.clearTimeout(relationTimerRef.current);
    relationTimerRef.current = window.setTimeout(() => {
      goToStep(3);
    }, 220);
  };

  const handleSelectPresetQuestion = (q: string) => {
    setSelectedPresetQ(q);
    setCustomQuestion('');
  };

  const handleCustomQuestionChange = (val: string) => {
    setSelectedPresetQ('');
    setCustomQuestion(val);
  };

  const changeLoveCard = (dir: number) => {
    setMediaMode('gif');
    setSelectedGifIndex((prev) => (prev + dir + LOVE_CARDS.length) % LOVE_CARDS.length);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setMediaMode('photos');

    const slotsRemaining = Math.max(0, 5 - uploadedPhotos.length);
    files.slice(0, slotsRemaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          setUploadedPhotos((prev) => (prev.length < 5 ? [...prev, result] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  };

  const removePhoto = (idx: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePinLengthChange = (len: 4 | 6) => {
    setPinLength(len);
    setCreatePinDigits(Array(len).fill(''));
  };

  const handleDigitChange = (
    index: number,
    rawVal: string,
    digits: string[],
    setDigits: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>,
    clearErr?: () => void
  ) => {
    const clean = rawVal.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clearErr) clearErr();
    if (clean && index < digits.length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    digits: string[],
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>
  ) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const prepareUnlockScreen = () => {
    setUnlockPinDigits(Array(pinLength).fill(''));
    setUnlockError('');
    setScreen('unlock');
  };

  const startWeaving = () => {
    unlockOccasionAudio();
    if (weavingIntervalRef.current) window.clearInterval(weavingIntervalRef.current);
    if (weavingTimeoutRef.current) window.clearTimeout(weavingTimeoutRef.current);

    setScreen('weaving');
    setWeavingTick(1);

    let tick = 1;
    weavingIntervalRef.current = window.setInterval(() => {
      tick++;
      setWeavingTick(tick);
      if (tick > 5) {
        if (weavingIntervalRef.current) {
          window.clearInterval(weavingIntervalRef.current);
          weavingIntervalRef.current = null;
        }
        weavingTimeoutRef.current = window.setTimeout(() => {
          prepareUnlockScreen();
        }, 500);
      }
    }, 550);
  };

  const openProposalScreen = () => {
    setNoClickCount(0);
    setNoDodgedPos(null);
    setScreen('proposal');
  };

  const verifyUnlockPin = () => {
    const entered = unlockPinDigits.join('');
    if (entered === createdPin) {
      openProposalScreen();
    } else {
      setUnlockError('Wrong PIN! Check the hint and try again.');
    }
  };

  const dodgeNoButton = () => {
    const card = proposalCardRef.current;
    setNoClickCount((prev) => prev + 1);
    if (card) {
      const maxX = Math.max(40, card.clientWidth - 95);
      const maxY = Math.max(40, card.clientHeight - 55);
      const randX = Math.max(16, Math.floor(Math.random() * maxX));
      const randY = Math.max(24, Math.floor(Math.random() * maxY));
      setNoDodgedPos({ left: randX, top: randY });
    }
  };

  const launchConfetti = () => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const emojis = ['❤️', '💖', '🌹', '🎉', '💍', '✨', '🥂'];
    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: 16 + Math.random() * 14,
      speedY: 2.2 + Math.random() * 3.2,
      speedX: (Math.random() - 0.5) * 2,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    }));

    if (confettiRafRef.current) window.cancelAnimationFrame(confettiRafRef.current);

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.emoji, p.x, p.y);
        p.y += p.speedY;
        p.x += p.speedX;
      });
      frame++;
      if (frame < 160) {
        confettiRafRef.current = window.requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiRafRef.current = null;
      }
    };
    confettiRafRef.current = window.requestAnimationFrame(animate);
  };

  const triggerCelebration = () => {
    if (typerIntervalRef.current) {
      window.clearInterval(typerIntervalRef.current);
      typerIntervalRef.current = null;
    }
    setLetterOpened(false);
    setTypedLetter('');
    setTypingFinished(false);
    setShowPolaroid(false);
    setCurrentPhotoIdx(0);
    setScreen('celebrate');
    window.setTimeout(() => {
      launchConfetti();
    }, 30);
  };

  const openSealedLetter = () => {
    if (typerIntervalRef.current) window.clearInterval(typerIntervalRef.current);
    setLetterOpened(true);
    setTypedLetter('');
    setTypingFinished(false);

    const fullText = trimmedLetter;
    if (!fullText) {
      setTypingFinished(true);
      return;
    }

    let i = 0;
    typerIntervalRef.current = window.setInterval(() => {
      i++;
      setTypedLetter(fullText.slice(0, i));
      if (i >= fullText.length) {
        if (typerIntervalRef.current) {
          window.clearInterval(typerIntervalRef.current);
          typerIntervalRef.current = null;
        }
        setTypingFinished(true);
      }
    }, 24);
  };

  const showMemoriesSection = () => {
    setShowPolaroid(true);
    setCurrentPhotoIdx(0);
  };

  const copyBkashNumber = async () => {
    try {
      await navigator.clipboard?.writeText(BKASH_NUMBER);
      showToast(`bKash নম্বর কপি হয়েছে: ${BKASH_NUMBER}`, 'info');
    } catch {
      showToast(`নম্বর: ${BKASH_NUMBER}`, 'info');
    }
  };

  const submitBkashTxn = () => {
    const rawNum = senderBkash.replace(/[^0-9]/g, '');
    const cleanTxn = txnId.trim().toUpperCase();

    if (rawNum.length < 10) {
      showToast('অনুগ্রহ করে যে নম্বর থেকে টাকা পাঠিয়েছেন (যেমন 017XXXXXXXX) তা সঠিকভাবে লিখুন।', 'error');
      return;
    }
    if (cleanTxn.length < 6) {
      showToast('অনুগ্রহ করে বিকাশের সঠিক TxnID লিখুন।', 'error');
      return;
    }

    const formattedSender = `+880 ${rawNum}`;
    const cardSummary =
      mediaMode === 'photos'
        ? `Custom Uploaded Photos (${uploadedPhotos.length} photo${uploadedPhotos.length === 1 ? '' : 's'})`
        : `Love Card (${LOVE_CARDS[selectedGifIndex].art} ${LOVE_CARDS[selectedGifIndex].caption})`;

    const fullText = [
      `💍 *New Proposal Gift Order — OurMoments*`,
      ``,
      `👤 *For:* ${displayName}`,
      `🙋 *From:* ${senderName}`,
      `💞 *Relation:* ${relation || 'Partner'}`,
      `❓ *Proposal Question:* ${activeQuestion || '💍 Will you be mine forever?'}`,
      `🎨 *Visual Mode:* ${cardSummary}`,
      ``,
      `💌 *Heartfelt Letter:*`,
      trimmedLetter || '(Default romantic proposal letter)',
      ``,
      `🔐 *Unlock PIN:* ${createdPin || '1234'}`,
      `💡 *PIN Hint:* ${resolvedHint}`,
      ``,
      `💳 *Payment Details (bKash ৳99):*`,
      `• Sender bKash: ${formattedSender}`,
      `• TxnID: ${cleanTxn}`,
      `• Paid To: ${BKASH_NUMBER}`,
      uploadedPhotos.length > 0
        ? `\n📸 *Note:* I selected ${uploadedPhotos.length} photo(s) — sending them right below in this chat!`
        : ``,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = triggerWhatsAppSend(fullText);

    setReceiptData({
      formattedSender,
      txnId: cleanTxn,
      waUrl,
      fullText,
    });
    showToast('✅ WhatsApp-এ অর্ডার তথ্য পাঠানো হচ্ছে!', 'info');
  };

  const photoCount = uploadedPhotos.length || 1;
  const weavingSteps = [
    `📸 Framing your ${photoCount} photo${photoCount > 1 ? 's' : ''} into polaroids`,
    `💍 Placing your question: "${activeQuestion}"`,
    `💌 Folding your ${wordCount} words into an envelope`,
    `😉 Teaching the "No" button to run away`,
    `💌 Sealing it with your name, ${yourName.trim()}`,
  ];

  const currentPlea =
    noClickCount > 0 ? NO_PLEAS[(noClickCount - 1) % NO_PLEAS.length] : null;
  const yesLabel = currentPlea
    ? currentPlea.yesEmoji
      ? `Yes ${currentPlea.yesEmoji}`
      : 'Yes'
    : 'Yes 💕';
  const scaleYes = Math.min(1.25, 1 + noClickCount * 0.04);
  const scaleNo = Math.max(0.62, 1 - noClickCount * 0.06);

  const selectedLoveCard = LOVE_CARDS[selectedGifIndex];

  return (
    <div
      className="min-h-screen w-full flex justify-center overflow-x-hidden select-none sm:select-auto text-[#1c191a]"
      style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        background: 'linear-gradient(180deg, #fff6f9 0%, #ffeef4 100%)',
      }}
    >
      <div
        className="w-full max-w-[440px] min-h-screen relative flex flex-col overflow-x-hidden shadow-[0_0_40px_rgba(0,0,0,0.05)]"
        style={{ background: 'linear-gradient(180deg, #fff8fa 0%, #fff0f5 100%)' }}
      >
        {/* Non-blocking Toast Banner */}
        {toast && (
          <div
            role="status"
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-[1000] max-w-[90vw] w-[380px] px-4 py-3 rounded-2xl shadow-lg text-xs font-bold text-center border transition-all ${
              toast.type === 'error'
                ? 'bg-[#fff1f2] border-[#fecdd3] text-[#be123c]'
                : 'bg-[#ecfdf5] border-[#6ee7b7] text-[#065f46]'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Intro Heart Drawing Animation */}
        <div
          onClick={() => setIntroHidden(true)}
          className={`fixed inset-0 z-[999] flex items-center justify-center transition-all duration-500 cursor-pointer ${
            introHidden ? 'opacity-0 invisible pointer-events-none' : 'opacity-100 visible'
          }`}
          style={{ background: 'linear-gradient(180deg, #fff7f9 0%, #ffedf3 100%)' }}
        >
          <svg width="320" height="120" viewBox="0 0 320 120" fill="none">
            <path
              className="prop-heart-path"
              d="M 20 68 Q 85 55, 145 64 C 155 42, 130 22, 148 16 C 162 12, 165 34, 160 44 C 168 32, 188 18, 195 32 C 202 46, 175 64, 160 72 Q 225 60, 300 68"
              stroke="#d82964"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>

        {/* Top Header for Builder Steps */}
        {screen === 'builder' && (
          <div className="flex items-center justify-between px-5 pt-4 pb-2 relative z-[5]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleBackStep}
                aria-label={currentStep === 1 ? 'Back to Home' : 'Previous step'}
                className="w-[34px] h-[34px] rounded-full border border-[#f0dde3] bg-white flex items-center justify-center cursor-pointer text-[#1c191a] text-base transition-transform active:scale-90"
              >
                ‹
              </button>
              <div className="inline-flex items-center gap-1.5 bg-white border border-[#f5d3df] px-3.5 py-1.5 rounded-full text-[13px] font-bold text-[#d82964] shadow-[0_2px_8px_rgba(216,41,100,0.06)]">
                🎁 Surprise
              </div>
            </div>
            <button
              type="button"
              onClick={toggleAudio}
              title="Toggle Music"
              className="w-9 h-9 rounded-full border-0 bg-white/85 flex items-center justify-center cursor-pointer text-[#1c191a] shadow-[0_2px_10px_rgba(0,0,0,0.05)]"
            >
              {isPlaying ? '🔊' : '🔇'}
            </button>
          </div>
        )}

        {/* STEP 01: Who is this for? */}
        {screen === 'builder' && currentStep === 1 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                01
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 05</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              Who is this for?
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              You&apos;re about to make someone&apos;s day unforgettable
            </p>

            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mb-3.5">
              <span className="inline-block bg-[#fde8ef] text-[#d82964] text-[12px] font-bold px-3 py-1 rounded-full mb-2.5">
                Their name
              </span>
              <input
                type="text"
                value={theirName}
                onChange={(e) => setTheirName(e.target.value)}
                placeholder="e.g. Nusrat"
                className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
              />
            </div>

            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mb-3.5">
              <span className="inline-block bg-[#fde8ef] text-[#d82964] text-[12px] font-bold px-3 py-1 rounded-full mb-2.5">
                Your name
              </span>
              <input
                type="text"
                value={yourName}
                onChange={(e) => setYourName(e.target.value)}
                placeholder="e.g. Rahul"
                className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
              />
            </div>

            <button
              type="button"
              disabled={!(theirName.trim() && yourName.trim())}
              onClick={() => goToStep(2)}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-auto active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
              style={{
                background:
                  theirName.trim() && yourName.trim()
                    ? 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)'
                    : 'linear-gradient(135deg, #f3a6bf 0%, #eb8fad 100%)',
                boxShadow:
                  theirName.trim() && yourName.trim()
                    ? '0 8px 20px rgba(216, 41, 100, 0.28)'
                    : 'none',
              }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* STEP 02: Who are they to you? */}
        {screen === 'builder' && currentStep === 2 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                02
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 05</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              Who are they to you?
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              Pick what fits best
            </p>

            <div className="grid grid-cols-2 gap-3.5 mt-1.5">
              {RELATIONS.map((rel) => {
                const isSelected = relation === rel.label;
                return (
                  <button
                    key={rel.label}
                    type="button"
                    onClick={() => handleSelectRelation(rel.label)}
                    className={`rounded-[20px] py-6 px-3 flex flex-col items-center justify-center gap-2.5 cursor-pointer border-2 transition-all shadow-[0_6px_18px_rgba(0,0,0,0.03)] hover:-translate-y-0.5 ${
                      isSelected
                        ? 'border-[#d82964] bg-[#fff5f8] -translate-y-0.5'
                        : 'border-[#faebf0] bg-white hover:border-[#d82964] hover:bg-[#fff5f8]'
                    }`}
                  >
                    <div className="text-[32px]">{rel.emoji}</div>
                    <div className="text-[15px] font-bold text-[#1c191a]">{rel.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 03: Pick a question */}
        {screen === 'builder' && currentStep === 3 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                03
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 05</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              Pick a question
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              Or write your own below
            </p>

            <div className="self-center bg-[#fde8ef] text-[#d82964] font-bold text-[13px] px-4 py-1.5 rounded-full mb-3.5">
              For {displayName}
            </div>

            {PRESET_QUESTIONS.map((q) => {
              const isSelected = selectedPresetQ === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSelectPresetQuestion(q)}
                  className={`w-full text-left border-[1.5px] rounded-[16px] px-4 py-[15px] mb-2.5 text-[15px] font-bold flex items-center gap-2.5 cursor-pointer transition-all shadow-[0_4px_12px_rgba(0,0,0,0.02)] ${
                    isSelected
                      ? 'bg-[#fff2f6] border-[#d82964] text-[#b81d52]'
                      : 'bg-white border-[#f7dce5] text-[#1c191a]'
                  }`}
                >
                  <span>{q}</span>
                  {isSelected && (
                    <span className="ml-auto text-[#d82964] font-extrabold">✓</span>
                  )}
                </button>
              );
            })}

            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mt-2 mb-3.5">
              <span className="inline-block bg-[#fde8ef] text-[#d82964] text-[12px] font-bold px-3 py-1 rounded-full mb-2.5">
                Or type your own question
              </span>
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => handleCustomQuestionChange(e.target.value)}
                placeholder="Or type your own question..."
                className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
              />
            </div>

            <button
              type="button"
              disabled={!activeQuestion}
              onClick={() => goToStep(4)}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-auto active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
              style={{
                background: activeQuestion
                  ? 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)'
                  : 'linear-gradient(135deg, #f3a6bf 0%, #eb8fad 100%)',
                boxShadow: activeQuestion ? '0 8px 20px rgba(216, 41, 100, 0.28)' : 'none',
              }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* STEP 04: Make it personal */}
        {screen === 'builder' && currentStep === 4 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                04
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 05</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              Make it personal
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              Use GIFs to express, or upload your own photos
            </p>

            {/* Love Cards Box */}
            <div
              onClick={() => setMediaMode('gif')}
              className={`bg-white rounded-[22px] p-4 border-2 mb-4 shadow-[0_8px_24px_rgba(28,25,26,0.06)] transition-colors cursor-pointer ${
                mediaMode === 'gif' ? 'border-[#d82964]' : 'border-[#faebf0]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-[15px] font-extrabold flex items-center gap-1.5">
                  🎬 Love Cards
                </div>
                {mediaMode === 'gif' && (
                  <span className="bg-[#d82964] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                    ✓ Selected
                  </span>
                )}
              </div>

              <div className="flex items-center justify-center relative bg-[#fff8fa] rounded-[16px] p-3.5 min-h-[195px] border border-[#f7dce5]">
                <div className="text-center w-full">
                  <div className="text-[64px] leading-[1.1] mb-2 prop-pulse-love">
                    {selectedLoveCard.art}
                  </div>
                  <div className="text-[18px] font-extrabold text-[#d82964] tracking-[0.4px]">
                    {selectedLoveCard.caption}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    changeLoveCard(-1);
                  }}
                  className="bg-white border border-[#f0d3dd] rounded-full py-[5px] px-3 text-[12px] font-bold text-[#d82964] cursor-pointer"
                >
                  ‹ Prev
                </button>
                <span className="text-[12px] text-[#786c70] text-center">
                  Curated for the moment ✨
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    changeLoveCard(1);
                  }}
                  className="bg-white border border-[#f0d3dd] rounded-full py-[5px] px-3 text-[12px] font-bold text-[#d82964] cursor-pointer"
                >
                  Next ›
                </button>
              </div>
            </div>

            {/* Your Photos Box */}
            <div
              onClick={() => setMediaMode('photos')}
              className={`bg-white rounded-[22px] p-4 border-2 mb-4 shadow-[0_8px_24px_rgba(28,25,26,0.06)] transition-colors cursor-pointer ${
                mediaMode === 'photos' ? 'border-[#d82964]' : 'border-[#faebf0]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-[15px] font-extrabold flex items-center gap-1.5">
                  📸 Your Photos
                </div>
                {mediaMode === 'photos' && (
                  <span className="bg-[#d82964] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                    ✓ Selected
                  </span>
                )}
              </div>

              <div className="border-[1.5px] border-dashed border-[#ebb6c8] rounded-[16px] py-5 px-3.5 text-center bg-[#fffafc] mb-3">
                <div className="text-[13.5px] font-bold text-[#d82964]">
                  Your photos appear here
                </div>
                <div className="text-[12px] text-[#786c70] mt-0.5">Tap &quot;Upload&quot; below</div>

                {uploadedPhotos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2.5">
                    {uploadedPhotos.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-[12px] overflow-hidden border border-[#f0d3dd]"
                      >
                        <img
                          src={src}
                          alt={`Memory ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(idx);
                          }}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white border-0 text-[11px] cursor-pointer flex items-center justify-center"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="w-full bg-[#d82964] text-white border-0 rounded-full p-[13px] text-[14px] font-bold cursor-pointer flex items-center justify-center gap-2"
              >
                {uploadedPhotos.length > 0
                  ? `📷 + Add more photos (${5 - uploadedPhotos.length} left)`
                  : '📷 Tap to upload photos'}
              </button>

              {uploadedPhotos.length > 0 && (
                <div className="text-center text-[12px] text-[#786c70] mt-2">
                  {uploadedPhotos.length} of 5 photos added ✓
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => goToStep(5)}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-auto active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)',
                boxShadow: '0 8px 20px rgba(216, 41, 100, 0.28)',
              }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* STEP 05: The part they'll never forget */}
        {screen === 'builder' && currentStep === 5 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                05
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 05</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              The part they&apos;ll never forget
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              A few honest lines. {displayName} will read this at the very end — make it count.
            </p>

            <div className="self-center bg-[#fde8ef] text-[#d82964] font-bold text-[13px] px-4 py-1.5 rounded-full mb-3.5">
              For {displayName}
            </div>

            <textarea
              value={letterText}
              onChange={(e) => setLetterText(e.target.value)}
              maxLength={500}
              placeholder="Write what you never say out loud..."
              className="w-full min-h-[145px] border-[1.5px] border-[#f2dce3] rounded-[18px] p-4 font-inherit text-[15px] leading-[1.55] text-[#1c191a] bg-white resize-none outline-none focus:border-[#d82964]"
            />

            <div className="flex justify-between text-[12px] text-[#786c70] mt-2 mx-1 mb-4 font-semibold">
              <span>
                {wordCount > 0
                  ? `${wordCount} words — they'll feel every single one 🥺`
                  : '0 words'}
              </span>
              <span>{letterText.length}/500</span>
            </div>

            <div className="text-[13px] font-bold text-[#786c70]">
              Stuck? Tap one to start with:
            </div>
            <div className="flex gap-2 mt-2 mb-3">
              <button
                type="button"
                onClick={() => setTemplateLang('hinglish')}
                className={`py-[7px] px-4 rounded-full border-[1.5px] text-[13px] font-bold cursor-pointer ${
                  templateLang === 'hinglish'
                    ? 'bg-[#d82964] text-white border-[#d82964]'
                    : 'bg-white text-[#1c191a] border-[#ecd4dc]'
                }`}
              >
                Hinglish
              </button>
              <button
                type="button"
                onClick={() => setTemplateLang('english')}
                className={`py-[7px] px-4 rounded-full border-[1.5px] text-[13px] font-bold cursor-pointer ${
                  templateLang === 'english'
                    ? 'bg-[#d82964] text-white border-[#d82964]'
                    : 'bg-white text-[#1c191a] border-[#ecd4dc]'
                }`}
              >
                English
              </button>
            </div>

            <div>
              {LETTER_TEMPLATES[templateLang].map((txt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLetterText(txt)}
                  className="w-full text-left bg-white border border-[#f7dce5] rounded-[16px] p-3.5 text-[13.5px] leading-[1.5] text-[#b81d52] font-semibold mb-2.5 cursor-pointer transition-all hover:border-[#d82964] hover:-translate-y-px"
                >
                  {txt}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={wordCount === 0}
              onClick={() => goToStep(6)}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-3.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
              style={{
                background:
                  wordCount > 0
                    ? 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)'
                    : 'linear-gradient(135deg, #f3a6bf 0%, #eb8fad 100%)',
                boxShadow: wordCount > 0 ? '0 8px 20px rgba(216, 41, 100, 0.28)' : 'none',
              }}
            >
              Create the surprise →
            </button>
          </div>
        )}

        {/* STEP 06: Lock your gift */}
        {screen === 'builder' && currentStep === 6 && (
          <div className="px-[22px] pt-2 pb-8 flex-1 flex flex-col relative z-[2] prop-fade-slide">
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-[40px] font-extrabold text-[#d82964] leading-none tracking-[-1px]">
                06
              </span>
              <span className="text-[15px] font-semibold text-[#a39599]">/ 06</span>
            </div>
            <h1 className="text-[25px] font-extrabold text-[#1c191a] mt-2 tracking-[-0.4px]">
              Lock your gift
            </h1>
            <p className="text-[14px] text-[#786c70] mt-1 mb-5 leading-[1.45]">
              Only {displayName} can open it, with this PIN.
            </p>

            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mb-3.5">
              <span className="inline-block bg-[#fde8ef] text-[#d82964] text-[12px] font-bold px-3 py-1 rounded-full mb-2.5">
                Gift PIN
              </span>
              <br />
              <div className="inline-flex bg-[#f8e6ec] p-1 rounded-full mb-[18px]">
                <button
                  type="button"
                  onClick={() => handlePinLengthChange(4)}
                  className={`border-0 py-[7px] px-4 rounded-full text-[13px] font-bold cursor-pointer ${
                    pinLength === 4
                      ? 'bg-[#d82964] text-white'
                      : 'bg-transparent text-[#786c70]'
                  }`}
                >
                  4 digits
                </button>
                <button
                  type="button"
                  onClick={() => handlePinLengthChange(6)}
                  className={`border-0 py-[7px] px-4 rounded-full text-[13px] font-bold cursor-pointer ${
                    pinLength === 6
                      ? 'bg-[#d82964] text-white'
                      : 'bg-transparent text-[#786c70]'
                  }`}
                >
                  6 digits
                </button>
              </div>

              <div className="flex gap-2.5 justify-center mb-3.5">
                {createPinDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      createPinRefs.current[i] = el;
                    }}
                    type={pinVisible ? 'tel' : 'password'}
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) =>
                      handleDigitChange(
                        i,
                        e.target.value,
                        createPinDigits,
                        setCreatePinDigits,
                        createPinRefs
                      )
                    }
                    onKeyDown={(e) =>
                      handleDigitKeyDown(i, e, createPinDigits, createPinRefs)
                    }
                    className={`border-2 border-[#ecd3dc] rounded-[14px] text-center font-extrabold text-[#1c191a] bg-white outline-none focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] ${
                      pinLength === 6
                        ? 'w-[42px] h-[50px] text-[19px]'
                        : 'w-[54px] h-[58px] text-[22px]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPinVisible((v) => !v)}
                className="inline-flex items-center gap-1.5 border border-[#ecd3dc] bg-white py-1.5 px-3.5 rounded-full text-[12px] font-bold text-[#1c191a] cursor-pointer mb-2.5"
              >
                {pinVisible ? '👁 Hide' : '👁 Show'}
              </button>
              <div className="text-[12px] text-[#786c70]">
                Easy to remember. Want more security? Pick 6.
              </div>
            </div>

            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mb-3.5">
              <span className="inline-block bg-[#fde8ef] text-[#d82964] text-[12px] font-bold px-3 py-1 rounded-full mb-2.5">
                Hint for {displayName} (optional)
              </span>
              <input
                type="text"
                value={pinHintInput}
                onChange={(e) => setPinHintInput(e.target.value)}
                placeholder="e.g. the day we first met"
                className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
              />
            </div>

            <div className="bg-[#fff3f7] rounded-[14px] py-3 px-3.5 text-[12.5px] text-[#786c70] flex items-center gap-2.5 mb-4">
              <span>🔒</span>
              <span>
                {displayName} will type this PIN to open the gift. You will see it again with your
                link.
              </span>
            </div>

            <button
              type="button"
              disabled={createdPin.length !== pinLength}
              onClick={startWeaving}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-auto active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
              style={{
                background:
                  createdPin.length === pinLength
                    ? 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)'
                    : 'linear-gradient(135deg, #f3a6bf 0%, #eb8fad 100%)',
                boxShadow:
                  createdPin.length === pinLength
                    ? '0 8px 20px rgba(216, 41, 100, 0.28)'
                    : 'none',
              }}
            >
              See the preview →
            </button>
          </div>
        )}

        {/* WEAVING / LOADING SCREEN */}
        {screen === 'weaving' && (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="bg-white rounded-[26px] py-8 px-6 w-full text-center shadow-[0_12px_32px_rgba(216,41,100,0.08)] border border-[#f7dce5]">
              <div className="text-[46px] inline-block prop-wobble mb-2.5">🧵</div>
              <h2 className="text-[22px] font-extrabold">
                {weavingTick >= 3 ? 'Almost there...' : 'Weaving your story...'}
              </h2>
              <p className="text-[13.5px] text-[#786c70] mt-1">
                Something precious is taking shape
              </p>
              <ul className="list-none text-left mt-[22px] border-t border-[#f6e6ec] pt-4">
                {weavingSteps.map((stepText, idx) => {
                  const isDone = weavingTick > idx + 1;
                  const isCurrent = weavingTick === idx + 1;
                  return (
                    <li
                      key={idx}
                      className={`flex items-center gap-2.5 text-[13.5px] py-2 transition-colors ${
                        isDone
                          ? 'text-[#d82964] font-bold'
                          : isCurrent
                          ? 'text-[#1c191a] font-semibold'
                          : 'text-[#a39599] font-medium'
                      }`}
                    >
                      <span>{isDone ? '✓' : isCurrent ? '···' : '○'}</span>
                      <span>{stepText}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {/* PREVIEW PIN UNLOCK SCREEN */}
        {screen === 'unlock' && (
          <div className="flex-1 flex flex-col px-[22px] pt-4 pb-8">
            <div className="bg-[#1c191a] text-white text-[11px] font-extrabold tracking-[0.8px] py-[5px] px-3 rounded-full self-start mb-[18px]">
              PREVIEW
            </div>

            <div className="text-center flex-1 flex flex-col justify-center">
              <div className="w-[82px] h-[62px] bg-white border-2 border-[#f2ceda] rounded-[14px] mx-auto mt-3 mb-[18px] flex items-center justify-center shadow-[0_8px_20px_rgba(216,41,100,0.12)]">
                <div className="w-[30px] h-[30px] rounded-full bg-[#d82964] text-white flex items-center justify-center text-[14px]">
                  🔒
                </div>
              </div>

              <div className="text-[11px] font-extrabold tracking-[1.2px] text-[#d82964] mb-1.5">
                A PRIVATE GIFT
              </div>
              <h1 className="text-[30px] font-extrabold mb-2">For {displayName}</h1>
              <p className="text-[14px] text-[#786c70] mb-5">
                {senderName} locked this gift. Enter the {pinLength}-digit PIN to open it.
              </p>

              <div className="flex gap-2.5 justify-center mb-3.5">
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
                    onChange={(e) =>
                      handleDigitChange(
                        i,
                        e.target.value,
                        unlockPinDigits,
                        setUnlockPinDigits,
                        unlockPinRefs,
                        () => setUnlockError('')
                      )
                    }
                    onKeyDown={(e) =>
                      handleDigitKeyDown(i, e, unlockPinDigits, unlockPinRefs)
                    }
                    className={`border-2 border-[#ecd3dc] rounded-[14px] text-center font-extrabold text-[#1c191a] bg-white outline-none focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] ${
                      pinLength === 6
                        ? 'w-[42px] h-[50px] text-[19px]'
                        : 'w-[54px] h-[58px] text-[22px]'
                    }`}
                  />
                ))}
              </div>

              <div className="text-[#d91e36] text-[13px] font-bold mb-2 min-h-[18px]">
                {unlockError}
              </div>
              <div className="text-[12.5px] text-[#786c70]">
                Ask {senderName} if you do not have it.
              </div>

              <div className="bg-white border border-[#f4d6e0] rounded-[14px] py-[11px] px-4 text-[13.5px] font-semibold text-[#1c191a] my-[14px_0_18px]">
                💡 Hint from {senderName}: {resolvedHint}
              </div>

              <button
                type="button"
                onClick={verifyUnlockPin}
                className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-1 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)',
                  boxShadow: '0 8px 20px rgba(216, 41, 100, 0.28)',
                }}
              >
                Open the gift
              </button>

              <div className="flex justify-center gap-6 mt-4">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="bg-transparent border-0 text-[13.5px] font-bold text-[#1c191a] cursor-pointer underline"
                >
                  Back to edit
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(6)}
                  className="bg-transparent border-0 text-[13.5px] font-bold text-[#1c191a] cursor-pointer underline"
                >
                  Change PIN
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PROPOSAL SCREEN */}
        {screen === 'proposal' && (
          <div
            className="flex-1 flex flex-col px-5 pt-4 pb-7 relative overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #ffdce8 0%, #fff4f8 50%, #ffe6ef 100%)',
            }}
          >
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setScreen('unlock')}
                className="bg-white border-0 rounded-full py-[7px] px-3.5 text-[12.5px] font-bold text-[#d82964] cursor-pointer shadow-[0_3px_10px_rgba(0,0,0,0.06)]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={toggleAudio}
                className="w-9 h-9 rounded-full border-0 bg-white/85 flex items-center justify-center cursor-pointer text-[#1c191a] shadow-[0_2px_10px_rgba(0,0,0,0.05)]"
              >
                {isPlaying ? '🔊' : '🔇'}
              </button>
            </div>

            <div className="self-center bg-[#fde047] text-[#422006] text-[11px] font-extrabold tracking-[0.7px] py-[5px] px-3.5 rounded-full my-[14px_0_18px]">
              PREVIEW MODE
            </div>

            <div
              ref={proposalCardRef}
              className="bg-white/95 rounded-[28px] pt-9 px-[22px] pb-11 text-center shadow-[0_16px_40px_rgba(216,41,100,0.14)] relative min-h-[410px] flex flex-col items-center justify-center"
            >
              <div className="text-[56px] mb-3.5 prop-heartbeat">💖</div>
              <div className="text-[32px] font-extrabold text-[#d82964] mb-2">
                {displayName},
              </div>
              <div className="text-[19px] font-extrabold text-[#1c191a] mb-7 leading-[1.35]">
                {activeQuestion || '💍 Will you be mine forever?'}
              </div>

              <button
                type="button"
                onClick={triggerCelebration}
                style={{
                  background: 'linear-gradient(135deg, #f43f5e 0%, #d82964 100%)',
                  transform: `scale(${scaleYes})`,
                }}
                className="text-white border-0 rounded-full py-4 px-[46px] text-[20px] font-extrabold cursor-pointer shadow-[0_10px_24px_rgba(216,41,100,0.35)] transition-transform duration-200 z-[3]"
              >
                {yesLabel}
              </button>

              <div className="mt-[22px] h-[44px] flex items-center justify-center">
                <button
                  type="button"
                  onClick={dodgeNoButton}
                  onMouseOver={dodgeNoButton}
                  style={
                    noDodgedPos
                      ? {
                          position: 'absolute',
                          left: `${noDodgedPos.left}px`,
                          top: `${noDodgedPos.top}px`,
                          transform: `scale(${scaleNo})`,
                        }
                      : {
                          position: 'static',
                          transform: `scale(${scaleNo})`,
                        }
                  }
                  className="bg-[#f5f3f4] text-[#574e51] border border-[#e5dfe1] rounded-full py-2.5 px-6 text-[14px] font-bold cursor-pointer transition-all duration-200 z-[4]"
                >
                  No 🙈
                </button>
              </div>

              <div className="mt-5 text-[13.5px] font-bold italic text-[#d82964] min-h-[20px]">
                {currentPlea?.plea || ''}
              </div>
            </div>
          </div>
        )}

        {/* CELEBRATION, LETTER & PHOTOS SCREEN */}
        {screen === 'celebrate' && (
          <div
            className="flex-1 flex flex-col px-5 pt-4 pb-8 relative overflow-x-hidden"
            style={{
              background: 'linear-gradient(180deg, #ffd6e5 0%, #fff2f6 55%, #ffe6ef 100%)',
            }}
          >
            <canvas
              ref={confettiCanvasRef}
              className="fixed inset-0 pointer-events-none z-20"
            />

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={openProposalScreen}
                className="bg-white border-0 rounded-full py-[7px] px-3.5 text-[12.5px] font-bold text-[#d82964] cursor-pointer shadow-[0_3px_10px_rgba(0,0,0,0.06)]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={toggleAudio}
                className="w-9 h-9 rounded-full border-0 bg-white/85 flex items-center justify-center cursor-pointer text-[#1c191a] shadow-[0_2px_10px_rgba(0,0,0,0.05)]"
              >
                {isPlaying ? '🔊' : '🔇'}
              </button>
            </div>

            <div className="self-center bg-[#fde047] text-[#422006] text-[11px] font-extrabold tracking-[0.7px] py-[5px] px-3.5 rounded-full my-[14px_0_18px]">
              PREVIEW MODE
            </div>

            <h1 className="text-[28px] font-extrabold text-[#d82964] text-center leading-[1.25]">
              Yayy! {displayName} said YES! 🎉
            </h1>
            <div className="text-center text-[14px] font-semibold text-[#786c70] mt-2 mb-[22px]">
              Knew you&apos;d say yes 💕
            </div>

            {/* Sealed Envelope */}
            {!letterOpened && !showPolaroid && (
              <div
                onClick={openSealedLetter}
                className="bg-white rounded-[22px] py-[34px] px-5 text-center shadow-[0_12px_32px_rgba(216,41,100,0.12)] border border-[#f7d2df] cursor-pointer transition-transform active:scale-[0.98]"
              >
                <div className="text-[46px] mb-2.5">💌</div>
                <div className="text-[16px] font-extrabold text-[#d82964]">
                  Your letter, sealed for {displayName}
                </div>
                <div className="text-[13px] text-[#786c70] mt-1">Tap to open it</div>
              </div>
            )}

            {/* Opened Typewriter Letter */}
            {letterOpened && !showPolaroid && (
              <>
                <div className="bg-[#fffdf9] rounded-[22px] py-[26px] px-[22px] shadow-[0_14px_36px_rgba(216,41,100,0.14)] border-[1.5px] border-[#f7d2df] relative mt-2">
                  <div className="w-[34px] h-[26px] bg-white border-[1.5px] border-[#f0c2d2] rounded-[6px] flex items-center justify-center mx-auto -mt-[38px] mb-3.5 text-[14px]">
                    💌
                  </div>
                  <div
                    className="text-[20px] font-bold text-[#d82964] mb-3"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Dear {displayName},
                  </div>
                  <div className="text-[15px] leading-[1.65] text-[#2b2628] whitespace-pre-wrap min-h-[80px]">
                    {typedLetter}
                  </div>
                  <div
                    className="text-right italic text-[17px] font-bold text-[#d82964] mt-4"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    — with love, {senderName} ❤️
                  </div>
                </div>

                {typingFinished && (
                  <button
                    type="button"
                    onClick={showMemoriesSection}
                    className="mt-[22px] mx-auto bg-white border-[1.5px] border-[#f0c2d2] rounded-full py-3 px-6 text-[14px] font-bold text-[#1c191a] cursor-pointer inline-flex items-center gap-2 shadow-[0_6px_16px_rgba(0,0,0,0.06)]"
                  >
                    See the photos 📸 →
                  </button>
                )}
              </>
            )}

            {/* Polaroid / Love Card Section */}
            {showPolaroid && (
              <div className="flex flex-col items-center prop-fade-slide">
                <div className="bg-white p-[14px_14px_20px] rounded-[18px] shadow-[0_14px_34px_rgba(0,0,0,0.1)] w-full max-w-[320px] text-center mb-[18px]">
                  <div className="w-full aspect-square rounded-[12px] overflow-hidden bg-[#fff5f8] flex items-center justify-center">
                    {uploadedPhotos.length > 0 ? (
                      <img
                        src={uploadedPhotos[currentPhotoIdx]}
                        alt="Memory"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <div className="text-[84px]">{selectedLoveCard.art}</div>
                        <div className="text-[20px] font-extrabold text-[#d82964] mt-2">
                          {selectedLoveCard.caption}
                        </div>
                      </div>
                    )}
                  </div>
                  <div
                    className="italic text-[18px] font-bold text-[#d82964] mt-3"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    forever
                  </div>
                </div>

                {uploadedPhotos.length > 1 && (
                  <div className="flex gap-2 mb-3">
                    {uploadedPhotos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Photo ${idx + 1}`}
                        onClick={() => setCurrentPhotoIdx(idx)}
                        className={`h-[9px] border-0 cursor-pointer transition-all ${
                          idx === currentPhotoIdx
                            ? 'bg-[#d82964] w-[22px] rounded-full'
                            : 'bg-[#e5b8c7] w-[9px] rounded-full'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <div className="text-[13px] font-bold text-[#d82964] text-center mb-3.5">
                  ✨ Jo abhi tumne feel kiya, woh bhi feel karegi — because of you ❤️
                </div>

                <button
                  type="button"
                  onClick={() => setScreen('checkout')}
                  className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)',
                    boxShadow: '0 8px 20px rgba(216, 41, 100, 0.28)',
                  }}
                >
                  Send This to {displayName} 💌
                </button>
              </div>
            )}
          </div>
        )}

        {/* BKASH CHECKOUT & TXNID SCREEN */}
        {screen === 'checkout' && (
          <div className="flex-1 flex flex-col px-5 pt-[18px] pb-9 bg-[#fff8fa]">
            <div className="flex items-center justify-between pt-2 pb-4">
              <button
                type="button"
                onClick={() => setScreen('celebrate')}
                className="w-[34px] h-[34px] rounded-full border border-[#f0dde3] bg-white flex items-center justify-center cursor-pointer text-[#1c191a] text-base transition-transform active:scale-90"
              >
                ‹
              </button>
              <div className="font-extrabold text-[15px]">bKash Payment</div>
              <div className="w-[34px]" />
            </div>

            <div className="bg-white rounded-[22px] p-5 border border-[#f5d3df] shadow-[0_8px_24px_rgba(28,25,26,0.06)] mb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="text-[24px]">🩷</span>
                <div className="text-[19px] font-extrabold">Surprise for {displayName}</div>
              </div>
              <div className="inline-block bg-[#dcfce7] text-[#15803d] text-[12px] font-extrabold py-1 px-2.5 rounded-full my-2">
                Launch offer · 80% off
              </div>
              <div className="flex justify-between items-baseline border-b border-[#f5e6eb] pb-3 mb-3">
                <span className="text-[#786c70] font-semibold">To pay (bKash)</span>
                <div>
                  <span className="line-through text-[#a39599] text-[14px] mr-1.5">৳499</span>
                  <span className="text-[24px] font-extrabold text-[#e2136e]">৳99</span>
                </div>
              </div>
              <ul className="list-none text-[13.5px] text-[#1c191a] leading-[1.9] font-semibold">
                <li>✅ A private page made only for {displayName}</li>
                <li>✅ Opens on any phone, no app needed</li>
                <li>✅ Stays live for 90 days</li>
              </ul>
            </div>

            {/* bKash Receiver Number Box */}
            <div
              className="border-2 border-[#f5a9c8] rounded-[22px] p-[18px] mb-3.5 shadow-[0_8px_22px_rgba(226,19,110,0.08)]"
              style={{ background: 'linear-gradient(135deg, #fff0f6 0%, #ffe3ef 100%)' }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="bg-[#e2136e] text-white text-[12px] font-extrabold py-[5px] px-3 rounded-full tracking-[0.4px]">
                  bKash Personal / Send Money
                </span>
                <span className="text-[12px] font-bold text-[#e2136e]">Amount: ৳99</span>
              </div>

              <div className="text-[12.5px] font-bold text-[#3b2730]">এই নম্বরে টাকা পাঠান:</div>
              <div className="flex items-center justify-between bg-white border-[1.5px] border-[#f5b8d0] rounded-[14px] py-3 px-3.5 my-2.5">
                <span className="text-[16px] font-extrabold text-[#e2136e] tracking-[0.4px]">
                  {BKASH_NUMBER}
                </span>
                <button
                  type="button"
                  onClick={copyBkashNumber}
                  className="bg-[#e2136e] text-white border-0 rounded-[10px] py-[7px] px-3 text-[12px] font-bold cursor-pointer"
                >
                  Copy
                </button>
              </div>

              <div className="text-[12.5px] text-[#4a353e] leading-[1.55] font-semibold">
                ১. আপনার <strong>bKash App</strong> বা <strong>*247#</strong> থেকে{' '}
                <strong>{BKASH_NUMBER}</strong> নম্বরে <strong>৳99</strong> Send Money করুন।
                <br />
                ২. টাকা পাঠানোর পর আপনার নম্বর এবং <strong>TxnID</strong> নিচের বক্সে লিখে সাবমিট
                করুন।
              </div>
            </div>

            {/* Sender bKash Number & TxnID Form */}
            <div className="bg-white rounded-[22px] p-[18px] shadow-[0_8px_24px_rgba(28,25,26,0.06)] border border-[#faebf0] mb-3.5">
              <label
                htmlFor="input-sender-bkash"
                className="block text-[13px] font-bold text-[#1c191a] mb-1.5"
              >
                যে নম্বর থেকে টাকা পাঠিয়েছেন (Sender bKash)
              </label>
              <div className="flex gap-2 mt-1.5 mb-3.5">
                <div className="bg-[#fff5f8] border-[1.5px] border-[#f0e1e6] rounded-[14px] py-3.5 px-3 font-extrabold text-[14px] text-[#1c191a] flex items-center whitespace-nowrap">
                  🇧🇩 +880
                </div>
                <input
                  id="input-sender-bkash"
                  type="tel"
                  maxLength={11}
                  value={senderBkash}
                  onChange={(e) => setSenderBkash(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
                />
              </div>

              <label
                htmlFor="input-txnid"
                className="block text-[13px] font-bold text-[#1c191a] mb-1.5"
              >
                বিকাশ Transaction ID (TxnID)
              </label>
              <input
                id="input-txnid"
                type="text"
                value={txnId}
                onChange={(e) => setTxnId(e.target.value.toUpperCase())}
                placeholder="e.g. 9B74K8L2M1"
                className="w-full border-[1.5px] border-[#f0e1e6] rounded-[14px] px-4 py-3.5 text-base font-semibold text-[#1c191a] bg-[#fffcfd] outline-none uppercase transition-all focus:border-[#d82964] focus:shadow-[0_0_0_3px_rgba(216,41,100,0.12)] focus:bg-white placeholder:text-[#b5a7ac] placeholder:font-medium"
              />
              <div className="text-[11.5px] text-[#786c70] mt-1.5">
                টাকা পাঠানোর কনফার্মেশন মেসেজ বা অ্যাপ থেকে TxnID কপি করে দিন।
              </div>
            </div>

            <button
              type="button"
              onClick={submitBkashTxn}
              className="w-full border-0 rounded-full py-4 px-6 text-base font-bold text-white cursor-pointer flex items-center justify-center gap-2 transition-all mt-auto active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #e0316d 0%, #c81e56 100%)',
                boxShadow: '0 8px 20px rgba(216, 41, 100, 0.28)',
              }}
            >
              Submit TxnID for {displayName}
            </button>

            {receiptData && (
              <div className="bg-[#ecfdf5] border-[1.5px] border-[#6ee7b7] text-[#065f46] rounded-[18px] p-4 mt-3.5 text-[13.5px] leading-[1.6] font-semibold space-y-2.5">
                <div>
                  <strong>✅ TxnID রিসিভ হয়েছে!</strong>
                  <br />• <strong>প্রেরকের বিকাশ নম্বর:</strong> {receiptData.formattedSender}
                  <br />• <strong>TxnID:</strong> {receiptData.txnId}
                  <br />• <strong>প্রাপকের নম্বর:</strong> {BKASH_NUMBER}
                  <br />• <strong>সারপ্রাইজ PIN:</strong> {createdPin || 'সেট করা PIN'}
                  <br />
                  <span className="inline-block mt-1 text-[12px]">
                    নিচের বাটনে ক্লিক করে আপনার পূরণ করা সব তথ্য ও ছবি WhatsApp-এ পাঠান। অ্যাডমিন চেক করে {displayName}-এর লিংক তৈরি করে দিবে।
                  </span>
                </div>
                <a
                  href={receiptData.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-full bg-[#25D366] text-white text-[13.5px] font-extrabold flex items-center justify-center gap-2 no-underline shadow-sm"
                >
                  📲 Send Full Details &amp; Photos on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyFullOrderText(receiptData.fullText);
                    if (ok) {
                      setCopiedOrder(true);
                      window.setTimeout(() => setCopiedOrder(false), 2000);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-full bg-white border border-[#6ee7b7] text-[#065f46] text-[12.5px] font-bold cursor-pointer"
                >
                  {copiedOrder ? '✓ সব তথ্য কপি হয়েছে!' : '📋 Copy Full Order Details'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default Proposal;
