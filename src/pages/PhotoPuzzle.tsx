import React, { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import { unlockOccasionAudio, useOccasionMusic } from '../utils/occasionMusic';
import { triggerWhatsAppSend, copyFullOrderText } from '../utils/whatsappOrder';
import puzzleCardImg from '../assets/images/puzzle_gift_card_1797317549263.jpg';

interface PhotoPuzzleProps {
  onNavigate: (page: PageRoute) => void;
  initialName?: string;
}

type ViewMode =
  | 'step1'
  | 'step2'
  | 'step3'
  | 'step4'
  | 'preview'
  | 'success'
  | 'receiverPin'
  | 'receiverPuzzle';

interface DragState {
  sourcePos: number;
  hoverPos: number | null;
  clientX: number;
  clientY: number;
  width: number;
  height: number;
  src: string;
}

interface ConfettiPiece {
  id: number;
  leftPct: number;
  topPx: number;
  color: string;
  delaySec: number;
}

const CONFETTI_COLORS = ['#D96B43', '#F2B84B', '#6BB377', '#5D9CEC', '#E2136E'];

function generateSampleDataUrl(theme: 'sunset' | 'flowers' = 'sunset'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (theme === 'flowers') {
    const grad = ctx.createLinearGradient(0, 0, 600, 600);
    grad.addColorStop(0, '#FCE4EC');
    grad.addColorStop(0.5, '#F8BBD0');
    grad.addColorStop(1, '#F48FB1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 600);

    const spots = [
      { x: 160, y: 180, r: 75, c: '#E91E63' },
      { x: 420, y: 170, r: 85, c: '#FF7043' },
      { x: 300, y: 310, r: 95, c: '#EC407A' },
      { x: 180, y: 440, r: 70, c: '#AB47BC' },
      { x: 430, y: 430, r: 80, c: '#FFCA28' },
    ];
    spots.forEach((s) => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.c;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF8E1';
      ctx.fill();
    });
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#4A3F6B');
    sky.addColorStop(0.55, '#E27249');
    sky.addColorStop(1, '#F9C776');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 600, 420);

    ctx.beginPath();
    ctx.arc(300, 320, 82, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF1B8';
    ctx.fill();

    const sea = ctx.createLinearGradient(0, 420, 0, 600);
    sea.addColorStop(0, '#D96B43');
    sea.addColorStop(1, '#2B211A');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 420, 600, 180);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OurMoments Memory', 300, 555);

  return canvas.toDataURL('image/jpeg', 0.9);
}

function optimisePhotoDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 900;
        let w = img.width || 600;
        let h = img.height || 600;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function buildTileSlices(photoUrl: string, gridSize: 3 | 4): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const total = gridSize * gridSize;
      const slices: string[] = [];
      const srcSize = Math.min(img.width, img.height);
      const offsetX = (img.width - srcSize) / 2;
      const offsetY = (img.height - srcSize) / 2;
      const cellSrc = srcSize / gridSize;
      const outCell = Math.max(180, Math.floor(600 / gridSize));

      for (let idx = 0; idx < total; idx++) {
        const row = Math.floor(idx / gridSize);
        const col = idx % gridSize;
        const c = document.createElement('canvas');
        c.width = outCell;
        c.height = outCell;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(
            img,
            offsetX + col * cellSrc,
            offsetY + row * cellSrc,
            cellSrc,
            cellSrc,
            0,
            0,
            outCell,
            outCell
          );
          slices.push(c.toDataURL('image/jpeg', 0.92));
        }
      }
      resolve(slices);
    };
    img.onerror = () => {
      const fallback = generateSampleDataUrl('sunset');
      buildTileSlices(fallback, gridSize).then(resolve);
    };
    img.src = photoUrl;
  });
}

function createScrambledArray(total: number): number[] {
  const arr = Array.from({ length: total }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((val, idx) => val === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function formatSeconds(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export const PhotoPuzzle: React.FC<PhotoPuzzleProps> = ({ onNavigate, initialName = 'Nusrat' }) => {
  // Navigation & loader
  const [view, setView] = useState<ViewMode>('step1');
  const [lastBuilderStep, setLastBuilderStep] = useState<1 | 2 | 3 | 4>(1);
  const [loaderMsg, setLoaderMsg] = useState<string | null>(null);

  // Builder state
  const [theirName, setTheirName] = useState(initialName);
  const [yourName, setYourName] = useState('Rahul');
  const [photoDataUrl, setPhotoDataUrl] = useState(puzzleCardImg);
  const [gridSize, setGridSize] = useState<3 | 4>(4);
  const [secretNote, setSecretNote] = useState('');
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [builderPinDigits, setBuilderPinDigits] = useState<string[]>(['4', '3', '2', '1']);
  const [pinHidden, setPinHidden] = useState(true);
  const [pinHint, setPinHint] = useState('');

  // Puzzle slices & solver state
  const [tileSlices, setTileSlices] = useState<string[]>([]);
  const [tiles, setTiles] = useState<number[]>([]);
  const [showTileNumbers, setShowTileNumbers] = useState(true);
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [peekOpen, setPeekOpen] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [dragState, setDragState] = useState<DragState | null>(null);

  // Checkout & modals
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [waitModalOpen, setWaitModalOpen] = useState(false);
  const [offerSeconds, setOfferSeconds] = useState(599);
  const [bkashTrxInput, setBkashTrxInput] = useState('');
  const [trxError, setTrxError] = useState(false);
  const [senderWhatsappInput, setSenderWhatsappInput] = useState('');
  const [senderEmailInput, setSenderEmailInput] = useState('');
  const [whatsappNotify, setWhatsappNotify] = useState(true);
  const [bkashCopied, setBkashCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [confirmedTrx, setConfirmedTrx] = useState('');
  const [confirmedWa, setConfirmedWa] = useState('');
  const [giftLink, setGiftLink] = useState('');
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [copiedOrder, setCopiedOrder] = useState(false);

  // Receiver PIN unlock state
  const [returnToPreviewAfterTry, setReturnToPreviewAfterTry] = useState(false);
  const [receiverPinDigits, setReceiverPinDigits] = useState<string[]>(['', '', '', '']);
  const [receiverPinError, setReceiverPinError] = useState(false);
  const [receiverShake, setReceiverShake] = useState(false);
  const [demoPinVisible, setDemoPinVisible] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const builderPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const receiverPinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const trxInputRef = useRef<HTMLInputElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);

  const loaderTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const bkashCopyTimerRef = useRef<number | null>(null);
  const linkCopyTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const displayTheir = theirName.trim() || 'Nusrat';
  const displayYour = yourName.trim() || 'Rahul';
  const pinCode =
    builderPinDigits.join('') || (pinLength === 4 ? '4321' : '432156');

  useOccasionMusic(
    'photopuzzle',
    view === 'preview' || view === 'receiverPin' || view === 'receiverPuzzle',
    musicEnabled
  );

  const toggleMusic = () => {
    setMusicEnabled((prev) => {
      const next = !prev;
      if (next) unlockOccasionAudio();
      return next;
    });
  };

  // Offer countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setOfferSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Puzzle solve timer
  useEffect(() => {
    if (view !== 'receiverPuzzle' || isSolved) return;
    const id = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, isSolved]);

  // Global cleanup on unmount
  useEffect(() => {
    return () => {
      if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current);
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
      if (bkashCopyTimerRef.current) window.clearTimeout(bkashCopyTimerRef.current);
      if (linkCopyTimerRef.current) window.clearTimeout(linkCopyTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (dragCleanupRef.current) dragCleanupRef.current();
    };
  }, []);

  const showHamsterTransition = (message: string, callback: () => void | Promise<void>) => {
    if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current);
    setLoaderMsg(message);
    loaderTimerRef.current = window.setTimeout(async () => {
      try {
        await callback();
      } finally {
        setLoaderMsg(null);
      }
    }, 420);
  };

  const goToBuilderStep = (stepNum: 1 | 2 | 3 | 4) => {
    setLastBuilderStep(stepNum);
    setView(`step${stepNum}` as ViewMode);
  };

  const handleHeaderBack = () => {
    if (view === 'step4') goToBuilderStep(3);
    else if (view === 'step3') goToBuilderStep(2);
    else if (view === 'step2') goToBuilderStep(1);
    else onNavigate('projects');
  };

  const proceedFromStep1 = () => {
    if (!theirName.trim()) setTheirName('Nusrat');
    if (!yourName.trim()) setYourName('Rahul');
    showHamsterTransition('Opening photo picker...', () => {
      goToBuilderStep(2);
    });
  };

  const readImageFile = (file: File) => {
    if (!file || !file.type || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const rawUrl = ev.target?.result;
      if (typeof rawUrl === 'string') {
        const optimised = await optimisePhotoDataUrl(rawUrl);
        setPhotoDataUrl(optimised);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) readImageFile(file);
    event.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) readImageFile(file);
  };

  const proceedFromStep2 = () => {
    if (!photoDataUrl) {
      setPhotoDataUrl(generateSampleDataUrl('sunset'));
    }
    showHamsterTransition('Setting up challenge...', () => {
      goToBuilderStep(3);
    });
  };

  const handlePinLengthChange = (len: 4 | 6) => {
    setPinLength(len);
    setBuilderPinDigits(len === 4 ? ['4', '3', '2', '1'] : ['4', '3', '2', '1', '5', '6']);
  };

  const handleBuilderPinInput = (idx: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...builderPinDigits];
    next[idx] = val;
    setBuilderPinDigits(next);
    if (val && idx < pinLength - 1) {
      builderPinRefs.current[idx + 1]?.focus();
    }
  };

  const handleBuilderPinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !builderPinDigits[idx] && idx > 0) {
      builderPinRefs.current[idx - 1]?.focus();
    }
  };

  const openPreviewScreen = async (overridePhoto?: string) => {
    const activePhoto = overridePhoto || photoDataUrl || generateSampleDataUrl('sunset');
    if (!photoDataUrl) setPhotoDataUrl(activePhoto);

    const slices = await buildTileSlices(activePhoto, gridSize);
    setTileSlices(slices);
    setTiles(createScrambledArray(gridSize * gridSize));
    setIsSolved(false);
    setSelectedTileIdx(null);
    setView('preview');
  };

  const finishBuilderToPreview = () => {
    unlockOccasionAudio();
    showHamsterTransition('Scrambling your puzzle...', async () => {
      await openPreviewScreen();
    });
  };

  const startInteractivePuzzleSession = async () => {
    const activePhoto = photoDataUrl || generateSampleDataUrl('sunset');
    if (!photoDataUrl) setPhotoDataUrl(activePhoto);

    const slices = await buildTileSlices(activePhoto, gridSize);
    setTileSlices(slices);
    setTiles(createScrambledArray(gridSize * gridSize));
    setIsSolved(false);
    setSelectedTileIdx(null);
    setMoves(0);
    setSecondsElapsed(0);
    setConfetti([]);
    setPeekOpen(false);
    setView('receiverPuzzle');
  };

  const openTryItYourself = () => {
    unlockOccasionAudio();
    if (!theirName.trim()) setTheirName('Nusrat');
    if (!yourName.trim()) setYourName('Rahul');
    setReturnToPreviewAfterTry(true);
    startInteractivePuzzleSession();
  };

  const openReceiverMode = () => {
    unlockOccasionAudio();
    if (!theirName.trim()) setTheirName('Nusrat');
    if (!yourName.trim()) setYourName('Rahul');
    if (!photoDataUrl) setPhotoDataUrl(generateSampleDataUrl('sunset'));
    setReturnToPreviewAfterTry(false);
    setReceiverPinDigits(Array(pinLength).fill(''));
    setReceiverPinError(false);
    setReceiverShake(false);
    setDemoPinVisible(false);
    setView('receiverPin');
    window.setTimeout(() => receiverPinRefs.current[0]?.focus(), 100);
  };

  const exitReceiverMode = () => {
    if (returnToPreviewAfterTry) {
      openPreviewScreen();
    } else {
      goToBuilderStep(lastBuilderStep);
    }
  };

  const verifyReceiverPin = (digitsOverride?: string[]) => {
    const entered = (digitsOverride || receiverPinDigits).join('');
    if (entered === pinCode) {
      showHamsterTransition('Unlocking your memory...', async () => {
        await startInteractivePuzzleSession();
      });
    } else {
      setReceiverPinError(true);
      setReceiverShake(true);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setReceiverShake(false), 380);
    }
  };

  const handleReceiverPinInput = (idx: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...receiverPinDigits];
    next[idx] = digit;
    setReceiverPinDigits(next);
    setReceiverPinError(false);

    if (digit && idx < pinLength - 1) {
      receiverPinRefs.current[idx + 1]?.focus();
    } else if (digit && idx === pinLength - 1) {
      verifyReceiverPin(next);
    }
  };

  const handleReceiverPinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !receiverPinDigits[idx] && idx > 0) {
      receiverPinRefs.current[idx - 1]?.focus();
    }
  };

  const triggerSolveCelebration = (finalMoves: number) => {
    setIsSolved(true);
    const pieces: ConfettiPiece[] = Array.from({ length: 42 }, (_, idx) => ({
      id: Date.now() + idx,
      leftPct: Math.random() * 100,
      topPx: -10 - Math.random() * 30,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      delaySec: Math.random() * 0.6,
    }));
    setConfetti(pieces);
    void finalMoves;
  };

  const swapTiles = (posA: number, posB: number) => {
    if (isSolved || posA === posB) return;
    setTiles((prev) => {
      const next = [...prev];
      [next[posA], next[posB]] = [next[posB], next[posA]];
      const nowSolved = next.every((val, idx) => val === idx);
      setMoves((m) => {
        const updatedMoves = m + 1;
        if (nowSolved) {
          triggerSolveCelebration(updatedMoves);
        }
        return updatedMoves;
      });
      return next;
    });
    setSelectedTileIdx(null);
  };

  const handleTileTap = (pos: number) => {
    if (isSolved) return;
    if (selectedTileIdx === null) {
      setSelectedTileIdx(pos);
    } else if (selectedTileIdx === pos) {
      setSelectedTileIdx(null);
    } else {
      swapTiles(selectedTileIdx, pos);
    }
  };

  const handleTilePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    pos: number,
    imgSrc: string
  ) => {
    if (isSolved) return;
    if (e.button !== undefined && e.button !== 0) return;

    const tileEl = e.currentTarget;
    const rect = tileEl.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    let isDragging = false;
    let currentHoverPos: number | null = null;

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dragCleanupRef.current = null;
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      if (!isDragging && Math.hypot(dx, dy) > 8) {
        isDragging = true;
        setSelectedTileIdx(null);
      }

      if (isDragging) {
        const elUnder = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
        const targetTile = elUnder?.closest('[data-pz-pos]') as HTMLElement | null;
        if (targetTile && boardRef.current?.contains(targetTile)) {
          const targetPos = Number(targetTile.dataset.pzPos);
          currentHoverPos = targetPos !== pos ? targetPos : null;
        } else {
          currentHoverPos = null;
        }

        setDragState({
          sourcePos: pos,
          hoverPos: currentHoverPos,
          clientX: moveEvent.clientX,
          clientY: moveEvent.clientY,
          width: rect.width,
          height: rect.height,
          src: imgSrc,
        });
      }
    };

    const onPointerUp = () => {
      cleanup();
      setDragState(null);
      if (isDragging) {
        if (currentHoverPos !== null && currentHoverPos !== pos) {
          swapTiles(pos, currentHoverPos);
        }
      } else {
        handleTileTap(pos);
      }
    };

    if (dragCleanupRef.current) dragCleanupRef.current();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const reshuffleInteractivePuzzle = () => {
    setIsSolved(false);
    setSelectedTileIdx(null);
    setMoves(0);
    setSecondsElapsed(0);
    setConfetti([]);
    setTiles(createScrambledArray(gridSize * gridSize));
  };

  const peekOriginalImage = () => {
    setPeekOpen(true);
    if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = window.setTimeout(() => {
      setPeekOpen(false);
    }, 1400);
  };

  const copyBkashNumber = async () => {
    try {
      await navigator.clipboard?.writeText('01799615706');
    } catch {
      // Ignore clipboard failures
    }
    setBkashCopied(true);
    if (bkashCopyTimerRef.current) window.clearTimeout(bkashCopyTimerRef.current);
    bkashCopyTimerRef.current = window.setTimeout(() => setBkashCopied(false), 1800);
  };

  const copyGiftLink = async () => {
    try {
      await navigator.clipboard?.writeText(giftLink);
    } catch {
      // Ignore clipboard failures
    }
    setLinkCopied(true);
    if (linkCopyTimerRef.current) window.clearTimeout(linkCopyTimerRef.current);
    linkCopyTimerRef.current = window.setTimeout(() => setLinkCopied(false), 1800);
  };

  const buildOrderMessage = (trx: string, wa: string) =>
    [
      `🧩 *New Photo Puzzle Order — OurMoments*`,
      ``,
      `👤 *For:* ${displayTheir}`,
      `🙋 *From:* ${displayYour}`,
      `📐 *Puzzle Grid:* ${gridSize}×${gridSize} (${gridSize * gridSize} pieces)`,
      `💌 *Secret Note (Revealed on Solve):*`,
      secretNote.trim() || '(No secret note added)',
      ``,
      `📸 *Puzzle Photo:* ${
        photoDataUrl === puzzleCardImg
          ? 'Default Gift Photo'
          : 'Custom Photo Uploaded (Please attach your chosen photo right below in this WhatsApp chat!)'
      }`,
      `🔐 *Unlock PIN:* ${pinCode}`,
      `💡 *PIN Hint:* ${pinHint.trim() || 'None'}`,
      ``,
      `💳 *Payment Details (bKash ৳99):*`,
      `• bKash TrxID: ${trx}`,
      `• Paid To: +880 1799615706`,
      `• Customer WhatsApp: ${wa}`,
      `• Email: ${senderEmailInput.trim() || 'Not provided'}`,
    ].join('\n');

  const submitBkashPayment = () => {
    const trxVal = bkashTrxInput.trim().toUpperCase();
    if (trxVal.length < 6) {
      setTrxError(true);
      trxInputRef.current?.focus();
      return;
    }

    setTrxError(false);
    const waClean = senderWhatsappInput.trim();
    const formattedWa = waClean ? `+880${waClean.replace(/^0+/, '')}` : 'Not provided';
    const slug = displayTheir.toLowerCase().replace(/[^a-z0-9]/g, '') || 'gift';
    const uniqueId = Math.random().toString(36).substring(2, 7);
    const generatedUrl = `${window.location.origin}${window.location.pathname}?gift=${slug}-${uniqueId}#photopuzzle`;

    const fullMsg = buildOrderMessage(trxVal, formattedWa);
    triggerWhatsAppSend(fullMsg);

    setConfirmedTrx(trxVal);
    setConfirmedWa(formattedWa);
    setGiftLink(generatedUrl);
    setPaymentModalOpen(false);

    showHamsterTransition('Verifying TrxID & opening WhatsApp...', () => {
      setView('success');
    });
  };

  const offerTimeStr = formatSeconds(offerSeconds);

  const adminWhatsappMsg = buildOrderMessage(confirmedTrx, confirmedWa);
  const adminWhatsappHref = `https://wa.me/8801799615706?text=${encodeURIComponent(adminWhatsappMsg)}`;

  const isBuilderStep =
    view === 'step1' || view === 'step2' || view === 'step3' || view === 'step4';

  return (
    <div
      className="min-h-screen w-full bg-[#F3EDE4] text-[#2B211A] flex justify-center sm:items-center sm:py-4"
      style={{
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="w-full max-w-[440px] min-h-screen sm:min-h-[840px] sm:max-h-[92vh] sm:rounded-[32px] sm:border sm:border-[#E6DDD0] sm:overflow-y-auto bg-[#FBF8F3] relative overflow-x-hidden flex flex-col shadow-[0_20px_60px_rgba(43,33,26,0.08)]">
        {/* ==================== HAMSTER WHEEL LOADER OVERLAY ==================== */}
        {loaderMsg && (
          <div className="absolute inset-0 z-50 bg-[#FBF8F3] flex flex-col items-center justify-center p-6">
            <svg
              width="130"
              height="130"
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="60" cy="60" r="44" stroke="#8C857E" strokeWidth="3.5" fill="#FFFDF9" />
              <g className="pz-wheel-spin">
                <line
                  x1="60"
                  y1="16"
                  x2="60"
                  y2="104"
                  stroke="#A69E96"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1="16"
                  y1="60"
                  x2="104"
                  y2="60"
                  stroke="#A69E96"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="60" cy="60" r="5" fill="#8C857E" />
              </g>
              <g className="pz-hamster-body">
                <rect
                  className="pz-hamster-leg-2"
                  x="66"
                  y="81"
                  width="5"
                  height="9"
                  rx="2.5"
                  fill="#F4A27E"
                />
                <path
                  d="M40 82C40 71 49 65 61 65C73 65 81 71 81 81C81 85 77 87 72 87H47C42 87 40 85 40 82Z"
                  fill="#FFF4E6"
                  stroke="#E59866"
                  strokeWidth="1.5"
                />
                <path
                  d="M43 77C46 69 54 65 63 65C71 65 77 69 79 75C73 74 68 77 61 77C54 77 48 75 43 77Z"
                  fill="#F3A661"
                />
                <circle
                  cx="46"
                  cy="67"
                  r="4.5"
                  fill="#F3A661"
                  stroke="#E59866"
                  strokeWidth="1.2"
                />
                <circle cx="46" cy="67" r="2" fill="#F9C6B8" />
                <circle cx="43.5" cy="74" r="1.8" fill="#2B211A" />
                <circle cx="39.5" cy="77.5" r="1.5" fill="#F08080" />
                <circle cx="45.5" cy="77.5" r="2.4" fill="#FAD2C8" />
                <rect
                  className="pz-hamster-leg-1"
                  x="51"
                  y="81"
                  width="5"
                  height="9"
                  rx="2.5"
                  fill="#F4A27E"
                />
              </g>
            </svg>
            <p className="mt-3 text-xs font-semibold tracking-wide text-[#8C7F75]">{loaderMsg}</p>
          </div>
        )}

        {/* ==================== BUILDER TOP BAR ==================== */}
        {isBuilderStep && (
          <header className="px-5 pt-4 pb-2 flex items-center justify-between sticky top-0 z-20 bg-[#FBF8F3]/95 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleHeaderBack}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5C5047] hover:bg-[#EFE8DC] transition cursor-pointer"
                title={view === 'step1' ? 'Back to Home' : 'Back'}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <div className="w-7 h-7 rounded-lg bg-white border border-[#E6DDD0] flex items-center justify-center shadow-xs">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#D96B43"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </div>
              <span className="font-bold text-[15px] text-[#2B211A] tracking-tight">
                Photo Puzzle
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openReceiverMode}
                className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FBECE6] text-[#C9643B] hover:bg-[#F7DDD3] transition cursor-pointer"
              >
                Receiver View
              </button>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A8E84]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
            </div>
          </header>
        )}

        {/* ==================== STEP 01 / 03: NAMES ==================== */}
        {view === 'step1' && (
          <main className="px-5 pt-2 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="relative">
                <div className="flex items-baseline gap-1">
                  <span className="text-[34px] font-extrabold text-[#D96B43] leading-none tracking-tight">
                    01
                  </span>
                  <span className="text-sm font-semibold text-[#A3968B]">/ 03</span>
                </div>
                <svg
                  className="absolute right-2 top-0 opacity-50 pointer-events-none"
                  width="124"
                  height="44"
                  viewBox="0 0 124 44"
                  fill="none"
                >
                  <rect
                    x="10"
                    y="6"
                    width="18"
                    height="14"
                    rx="3"
                    stroke="#D96B43"
                    strokeWidth="1.5"
                  />
                  <circle cx="19" cy="13" r="3" stroke="#D96B43" strokeWidth="1.4" />
                  <path d="M52 10L62 7L65 16L55 19Z" stroke="#E2A38B" strokeWidth="1.4" />
                  <rect
                    x="92"
                    y="14"
                    width="20"
                    height="20"
                    rx="4"
                    transform="rotate(14 92 14)"
                    stroke="#88B06A"
                    strokeWidth="1.5"
                  />
                  <line x1="98" y1="16" x2="94" y2="33" stroke="#88B06A" strokeWidth="1.2" />
                  <line x1="104" y1="18" x2="100" y2="35" stroke="#88B06A" strokeWidth="1.2" />
                </svg>
              </div>

              <h1 className="mt-3 text-[25px] font-extrabold text-[#2B211A] tracking-tight leading-snug">
                Make them earn the picture.
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#7A6E65]">
                Upload a favourite photo and we&apos;ll shuffle it into a little puzzle. They solve
                it — and the memory (plus your secret note) is the prize.
              </p>

              <div className="mt-6 bg-white rounded-3xl p-4 border border-[#EBE2D5] shadow-xs space-y-4">
                <div className="bg-[#F4EFE6] rounded-[18px] p-3 pb-3.5 border border-transparent focus-within:border-[#E2A38B] focus-within:bg-[#F7F3EC] transition-colors">
                  <span className="inline-block text-[11px] font-bold text-[#C9643B] bg-[#FBECE6] py-0.5 px-[9px] rounded-full mb-[7px] tracking-[0.01em]">
                    Their name
                  </span>
                  <input
                    type="text"
                    maxLength={28}
                    value={theirName}
                    onChange={(e) => setTheirName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        proceedFromStep1();
                      }
                    }}
                    placeholder="e.g. Nusrat"
                    className="w-full bg-white border-[1.5px] border-[#E8DFD3] rounded-[13px] py-3 px-3.5 text-[15px] font-medium text-[#2B211A] outline-none placeholder:text-[#ABA096] placeholder:font-normal focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.12)] transition-all"
                  />
                </div>

                <div className="bg-[#F4EFE6] rounded-[18px] p-3 pb-3.5 border border-transparent focus-within:border-[#E2A38B] focus-within:bg-[#F7F3EC] transition-colors">
                  <span className="inline-block text-[11px] font-bold text-[#C9643B] bg-[#FBECE6] py-0.5 px-[9px] rounded-full mb-[7px] tracking-[0.01em]">
                    Your name
                  </span>
                  <input
                    type="text"
                    maxLength={28}
                    value={yourName}
                    onChange={(e) => setYourName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        proceedFromStep1();
                      }
                    }}
                    placeholder="e.g. Rahul"
                    className="w-full bg-white border-[1.5px] border-[#E8DFD3] rounded-[13px] py-3 px-3.5 text-[15px] font-medium text-[#2B211A] outline-none placeholder:text-[#ABA096] placeholder:font-normal focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.12)] transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={proceedFromStep1}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Pick the photo</span>
                <span className="text-lg leading-none">→</span>
              </button>
            </div>
          </main>
        )}

        {/* ==================== STEP 02 / 03: PHOTO UPLOAD & POLAROID ==================== */}
        {view === 'step2' && (
          <main className="px-5 pt-2 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-[34px] font-extrabold text-[#D96B43] leading-none tracking-tight">
                  02
                </span>
                <span className="text-sm font-semibold text-[#A3968B]">/ 03</span>
              </div>

              <h1 className="mt-3 text-[25px] font-extrabold text-[#2B211A] tracking-tight leading-snug">
                Choose the reveal.
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#7A6E65]">
                A clear photo with a face or a scene works best — it&apos;s more fun to piece
                together.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={handleDrop}
                className="mt-6 rounded-3xl border-2 border-dashed border-[#E2B4A2] bg-[#F7F1E7] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition hover:border-[#D96B43] hover:bg-[#F5EDE0] min-h-[270px]"
              >
                {!photoDataUrl ? (
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-[#EAE0D3] flex items-center justify-center text-[#3D3128] mb-3">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                      </svg>
                    </div>
                    <p className="text-[14px] font-bold text-[#2B211A]">
                      Tap to add a photo — or <span className="text-[#D96B43]">drop it here</span>
                    </p>
                    <p className="mt-1.5 text-[12px] text-[#8C7F75]">
                      JPG or PNG · we resize &amp; optimise it for you
                    </p>
                  </div>
                ) : (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full flex flex-col items-center"
                  >
                    <div className="bg-white p-3 pb-4 rounded-[14px] shadow-[0_12px_28px_rgba(43,33,26,0.12),0_2px_6px_rgba(43,33,26,0.06)] -rotate-[1.5deg] hover:rotate-0 hover:scale-[1.01] transition-transform w-56 sm:w-60">
                      <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#EFE8DC]">
                        <img
                          src={photoDataUrl}
                          alt="The reveal"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p
                        className="text-center text-[21px] text-[#5C5047] mt-2.5 leading-none"
                        style={{ fontFamily: "'Caveat', cursive" }}
                      >
                        the reveal
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 px-4 py-2 rounded-full bg-white border border-[#E5DCD0] text-[12.5px] font-bold text-[#4A3E35] shadow-xs hover:bg-[#FAF6F0] transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>↻</span>
                      <span>Choose a different photo</span>
                    </button>
                  </div>
                )}
              </div>

              {photoDataUrl && (
                <p className="mt-3 text-[13px] font-semibold text-[#3D3128] flex items-center gap-1.5 px-1">
                  <span className="text-[#3C8D58] font-bold">✓</span>
                  <span>Looks great — ready to scramble!</span>
                </p>
              )}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={proceedFromStep2}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Set the challenge</span>
                <span className="text-lg leading-none">→</span>
              </button>
            </div>
          </main>
        )}

        {/* ==================== STEP 03 / 03: DIFFICULTY & SECRET NOTE ==================== */}
        {view === 'step3' && (
          <main className="px-5 pt-2 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-[34px] font-extrabold text-[#D96B43] leading-none tracking-tight">
                  03
                </span>
                <span className="text-sm font-semibold text-[#A3968B]">/ 03</span>
              </div>

              <h1 className="mt-3 text-[25px] font-extrabold text-[#2B211A] tracking-tight leading-snug">
                How tricky?
              </h1>

              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setGridSize(3)}
                  className={`rounded-2xl p-4 border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                    gridSize === 3
                      ? 'bg-[#FDF6F2] border-[#D96B43] shadow-xs'
                      : 'bg-white border-[#E6DDD0]'
                  }`}
                >
                  <svg width="38" height="38" viewBox="0 0 36 36" fill="none" className="mb-2.5">
                    <rect x="2" y="2" width="9" height="9" rx="2" fill="#E27249" />
                    <rect x="13.5" y="2" width="9" height="9" rx="2" fill="#F2B84B" />
                    <rect x="25" y="2" width="9" height="9" rx="2" fill="#6BB377" />
                    <rect x="2" y="13.5" width="9" height="9" rx="2" fill="#5D9CEC" />
                    <rect x="13.5" y="13.5" width="9" height="9" rx="2" fill="#E27249" />
                    <rect x="25" y="13.5" width="9" height="9" rx="2" fill="#F2B84B" />
                    <rect x="2" y="25" width="9" height="9" rx="2" fill="#6BB377" />
                    <rect x="13.5" y="25" width="9" height="9" rx="2" fill="#5D9CEC" />
                    <rect x="25" y="25" width="9" height="9" rx="2" fill="#D96B43" />
                  </svg>
                  <p className="text-[14px] text-[#2B211A]">
                    <strong className="font-extrabold">Playful</strong>{' '}
                    <span className="text-[#7A6E65] font-medium">3 × 3 · 9</span>
                  </p>
                  <p className="text-[12px] text-[#8C7F75] mt-0.5">pieces</p>
                </button>

                <button
                  type="button"
                  onClick={() => setGridSize(4)}
                  className={`rounded-2xl p-4 border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                    gridSize === 4
                      ? 'bg-[#FDF6F2] border-[#D96B43] shadow-xs'
                      : 'bg-white border-[#E6DDD0]'
                  }`}
                >
                  <svg width="38" height="38" viewBox="0 0 36 36" fill="none" className="mb-2.5">
                    <rect x="2" y="2" width="6.5" height="6.5" rx="1.5" fill="#E27249" />
                    <rect x="10.5" y="2" width="6.5" height="6.5" rx="1.5" fill="#F2B84B" />
                    <rect x="19" y="2" width="6.5" height="6.5" rx="1.5" fill="#6BB377" />
                    <rect x="27.5" y="2" width="6.5" height="6.5" rx="1.5" fill="#5D9CEC" />
                    <rect x="2" y="10.5" width="6.5" height="6.5" rx="1.5" fill="#5D9CEC" />
                    <rect x="10.5" y="10.5" width="6.5" height="6.5" rx="1.5" fill="#E27249" />
                    <rect x="19" y="10.5" width="6.5" height="6.5" rx="1.5" fill="#F2B84B" />
                    <rect x="27.5" y="10.5" width="6.5" height="6.5" rx="1.5" fill="#6BB377" />
                    <rect x="2" y="19" width="6.5" height="6.5" rx="1.5" fill="#6BB377" />
                    <rect x="10.5" y="19" width="6.5" height="6.5" rx="1.5" fill="#5D9CEC" />
                    <rect x="19" y="19" width="6.5" height="6.5" rx="1.5" fill="#E27249" />
                    <rect x="27.5" y="19" width="6.5" height="6.5" rx="1.5" fill="#F2B84B" />
                    <rect x="2" y="27.5" width="6.5" height="6.5" rx="1.5" fill="#F2B84B" />
                    <rect x="10.5" y="27.5" width="6.5" height="6.5" rx="1.5" fill="#6BB377" />
                    <rect x="19" y="27.5" width="6.5" height="6.5" rx="1.5" fill="#5D9CEC" />
                    <rect x="27.5" y="27.5" width="6.5" height="6.5" rx="1.5" fill="#D96B43" />
                  </svg>
                  <p className="text-[14px] text-[#2B211A]">
                    <strong className="font-extrabold">Clever</strong>{' '}
                    <span className="text-[#7A6E65] font-medium">4 × 4 · 16</span>
                  </p>
                  <p className="text-[12px] text-[#8C7F75] mt-0.5">pieces</p>
                </button>
              </div>

              <div className="mt-5 bg-[#F4EFE6] rounded-[18px] p-3 pb-3.5 border border-transparent focus-within:border-[#E2A38B] focus-within:bg-[#F7F3EC] transition-colors">
                <div className="mb-2">
                  <span className="text-[12px] font-bold text-[#C9643B]">A secret note</span>
                  <span className="text-[12px] text-[#8C7F75]">
                    {' '}
                    — shown the moment they solve it (optional)
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={secretNote}
                  onChange={(e) => setSecretNote(e.target.value)}
                  placeholder="e.g. Every piece of this was worth it. Happy anniversary, my love. ❤️"
                  className="w-full bg-white border-[1.5px] border-[#E8DFD3] rounded-[13px] py-3 px-3.5 text-[15px] font-medium text-[#2B211A] outline-none resize-none leading-relaxed placeholder:text-[#ABA096] placeholder:font-normal focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.12)] transition-all"
                />
                <div className="text-right mt-1.5">
                  <span className="text-[11.5px] font-semibold text-[#8C7F75]">
                    {secretNote.length}/500
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => goToBuilderStep(2)}
                className="col-span-2 bg-[#F4EFE6] text-[#2B211A] font-semibold border border-[#E6DDD0] rounded-[16px] hover:bg-[#ECE4D7] active:scale-[0.98] transition-all py-4 text-[14.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>←</span>
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => goToBuilderStep(4)}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="col-span-3 text-white font-bold rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all py-4 text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>See the preview</span>
                <span>→</span>
              </button>
            </div>
          </main>
        )}

        {/* ==================== STEP 04 / 04: LOCK YOUR GIFT (PIN) ==================== */}
        {view === 'step4' && (
          <main className="px-5 pt-2 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-[34px] font-extrabold text-[#D96B43] leading-none tracking-tight">
                  04
                </span>
                <span className="text-sm font-semibold text-[#A3968B]">/ 04</span>
              </div>

              <h1 className="mt-3 text-[25px] font-extrabold text-[#2B211A] tracking-tight leading-snug">
                Lock your gift
              </h1>
              <p className="mt-1.5 text-[14px] text-[#7A6E65]">
                Only <span className="font-bold text-[#2B211A]">{displayTheir}</span> can open it,
                with this PIN.
              </p>

              <div className="mt-5 bg-[#F4EFE6] rounded-[18px] p-3 pb-3.5 border border-transparent">
                <span className="inline-block text-[11px] font-bold text-[#C9643B] bg-[#FBECE6] py-0.5 px-[9px] rounded-full mb-[7px] tracking-[0.01em]">
                  Gift PIN
                </span>

                <div>
                  <div className="inline-flex bg-[#EAE1D3] p-1 rounded-xl mb-4">
                    <button
                      type="button"
                      onClick={() => handlePinLengthChange(4)}
                      className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-bold transition cursor-pointer ${
                        pinLength === 4
                          ? 'bg-[#D96B43] text-white shadow-xs'
                          : 'text-[#6E6259] hover:text-[#2B211A]'
                      }`}
                    >
                      4 digits
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePinLengthChange(6)}
                      className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-bold transition cursor-pointer ${
                        pinLength === 6
                          ? 'bg-[#D96B43] text-white shadow-xs'
                          : 'text-[#6E6259] hover:text-[#2B211A]'
                      }`}
                    >
                      6 digits
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {builderPinDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        builderPinRefs.current[i] = el;
                      }}
                      type={pinHidden ? 'password' : 'tel'}
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleBuilderPinInput(i, e.target.value)}
                      onKeyDown={(e) => handleBuilderPinKeyDown(i, e)}
                      className="w-12 h-[54px] bg-white border-[1.5px] border-[#E5DCD0] rounded-[14px] text-center text-[22px] font-bold text-[#2B211A] outline-none transition-all focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.15)] focus:-translate-y-px"
                    />
                  ))}
                </div>

                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={() => setPinHidden((h) => !h)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E5DCD0] text-[12.5px] font-bold text-[#4A3E35] shadow-2xs hover:bg-[#FAF6F0] cursor-pointer"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                    <span>{pinHidden ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                <p className="mt-3 text-[12px] text-[#8C7F75]">
                  Easy to remember. Want more security? Pick 6.
                </p>
              </div>

              <div className="mt-4 bg-[#F4EFE6] rounded-[18px] p-3 pb-3.5 border border-transparent focus-within:border-[#E2A38B] focus-within:bg-[#F7F3EC] transition-colors">
                <div className="mb-2">
                  <span className="inline-block text-[11px] font-bold text-[#C9643B] bg-[#FBECE6] py-0.5 px-[9px] rounded-full tracking-[0.01em]">
                    Hint for {displayTheir}
                  </span>
                  <span className="text-[11.5px] text-[#8C7F75] ml-1">optional</span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={pinHint}
                  onChange={(e) => setPinHint(e.target.value)}
                  placeholder="e.g. the day we first met"
                  className="w-full bg-white border-[1.5px] border-[#E8DFD3] rounded-[13px] py-3 px-3.5 text-[15px] font-medium text-[#2B211A] outline-none placeholder:text-[#ABA096] placeholder:font-normal focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.12)] transition-all"
                />
              </div>

              <div className="mt-4 rounded-2xl bg-[#F4EFE6] border border-[#E6DDD0] px-4 py-3 flex items-start gap-2.5">
                <span className="text-[#D96B43] mt-0.5">🔒</span>
                <p className="text-[12px] leading-relaxed text-[#6E6259]">
                  <span className="font-bold text-[#2B211A]">{displayTheir}</span> will type this
                  PIN to open the gift. You will see it again with your link.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => goToBuilderStep(3)}
                className="col-span-2 bg-[#F4EFE6] text-[#2B211A] font-semibold border border-[#E6DDD0] rounded-[16px] hover:bg-[#ECE4D7] active:scale-[0.98] transition-all py-4 text-[14.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>←</span>
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={finishBuilderToPreview}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="col-span-3 text-white font-bold rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all py-4 text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>See the preview</span>
                <span>→</span>
              </button>
            </div>
          </main>
        )}

        {/* ==================== STEP 4 PREVIEW: READY TO SEND ==================== */}
        {view === 'preview' && (
          <main className="px-5 pt-3 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="relative bg-white rounded-3xl border border-[#E8DFD3] p-5 pt-6 shadow-sm">
                <div className="pz-washi-tape w-24 h-3.5 rounded-xs absolute -top-1.5 left-6 -rotate-2" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#FDF5EC] border border-[#EADBC8] p-1 grid grid-cols-2 gap-0.5">
                      <span className="rounded-[2px] bg-[#E27249]" />
                      <span className="rounded-[2px] bg-[#F2B84B]" />
                      <span className="rounded-[2px] bg-[#6BB377]" />
                      <span className="rounded-[2px] bg-[#5D9CEC]" />
                    </div>
                    <span className="font-extrabold text-[15px] tracking-tight text-[#2B211A]">
                      OurMoments
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleMusic}
                      aria-label="Toggle music"
                      className="w-8 h-8 rounded-full bg-[#F6F1E9] border border-[#E6DDD0] flex items-center justify-center text-sm cursor-pointer"
                    >
                      {musicEnabled ? '🔊' : '🔇'}
                    </button>
                    <span className="text-[10.5px] font-extrabold tracking-widest uppercase text-[#9A8E84] bg-[#F6F1E9] px-2.5 py-1 rounded-full">
                      PUZZLE
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 my-3.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5C2B3]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5C2B3]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5C2B3]" />
                  <span className="w-5 h-1.5 rounded-full bg-[#D96B43]" />
                </div>

                <p className="text-[10.5px] font-extrabold tracking-widest uppercase text-[#9A8E84]">
                  STEP 4 · READY TO SEND
                </p>
                <h2 className="mt-1 text-[24px] font-extrabold text-[#2B211A] tracking-tight">
                  Here&apos;s their <span className="text-[#D96B43]">puzzle.</span>
                </h2>
                <p className="mt-1 text-[13px] text-[#7A6E65]">
                  This is exactly what <strong className="text-[#2B211A]">{displayTheir}</strong>
                  &apos;ll see — scrambled, ready to solve.
                </p>

                <div className="mt-4 bg-[#F6F1E9] p-3 rounded-2xl border border-[#E8DFD3]">
                  <div
                    className="grid gap-1.5 aspect-square w-full"
                    style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
                  >
                    {tiles.map((origIndex, currentPos) => (
                      <div
                        key={currentPos}
                        className="rounded-[10px] overflow-hidden bg-[#EFE8DC] shadow-[0_2px_6px_rgba(43,33,26,0.12)]"
                      >
                        <img
                          src={tileSlices[origIndex] || photoDataUrl}
                          alt={`Piece ${origIndex + 1}`}
                          draggable={false}
                          className="w-full h-full object-cover block pointer-events-none select-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-[#FBF8F3] border border-[#E6DDD0] text-[11.5px] font-bold text-[#4A3E35]">
                    🧩 {gridSize}×{gridSize} pieces
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#FBF8F3] border border-[#E6DDD0] text-[11.5px] font-bold text-[#4A3E35]">
                    🖼️ 1 photo
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#FBF8F3] border border-[#E6DDD0] text-[11.5px] font-bold text-[#7A6E65]">
                    {secretNote.trim() ? '💌 secret note' : 'no note'}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={openTryItYourself}
                  className="w-full py-3.5 rounded-2xl bg-white border border-[#E5DCD0] text-[14px] font-bold text-[#2B211A] shadow-2xs hover:bg-[#FAF6F0] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>👀</span>
                  <span>Try it yourself first</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTrxError(false);
                    setPaymentModalOpen(true);
                  }}
                  style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                  className="w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Create the puzzle link</span>
                  <span>→</span>
                </button>

                <p className="text-center text-[11.5px] text-[#8C7F75] pt-0.5">
                  🔒 One-time payment · link stays live 90 days · unlimited replays
                </p>

                <button
                  type="button"
                  onClick={() => goToBuilderStep(4)}
                  className="w-full py-3 rounded-2xl bg-[#F4EFE6] text-[13.5px] font-bold text-[#4A3E35] hover:bg-[#EAE1D3] transition cursor-pointer"
                >
                  ← Change something
                </button>
              </div>
            </div>
          </main>
        )}

        {/* ==================== PAYMENT & BKASH CHECKOUT MODAL ==================== */}
        {paymentModalOpen && (
          <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-end justify-center">
            <div className="w-full bg-[#FBF8F3] rounded-t-3xl border-t border-[#E6DDD0] p-5 pb-7 max-h-[92vh] overflow-y-auto pz-screen-enter shadow-2xl">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#FBECE6] flex items-center justify-center text-[#D96B43]">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 12v10H4V12" />
                      <path d="M2 7h20v5H2z" />
                      <path d="M12 22V7" />
                      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11.5px] font-semibold text-[#8C7F75]">Your gift</p>
                    <h3 className="text-[17px] font-extrabold text-[#2B211A]">
                      Photo puzzle for {displayTheir}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentModalOpen(false);
                    setWaitModalOpen(true);
                  }}
                  className="w-8 h-8 rounded-full bg-[#EFE8DC] text-[#5C5047] flex items-center justify-center font-bold hover:bg-[#E4DACB] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 bg-white rounded-2xl p-4 border border-[#E8DFD3]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-full bg-[#E6F4EA] text-[#287D44] text-[11px] font-bold">
                      Launch offer · 80% off
                    </span>
                    <p className="mt-1.5 text-[13px] font-semibold text-[#6E6259]">To pay</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5 text-[12px]">
                      <span className="line-through text-[#A3968B]">৳499</span>
                      <span className="text-[#287D44] font-bold">-৳400</span>
                    </div>
                    <p className="text-[28px] font-extrabold text-[#2B211A] leading-tight">৳99</p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#F0E8DC] flex items-center gap-1.5 text-[12px] font-bold text-[#C9643B]">
                  <span>⏱</span>
                  <span>
                    Offer price ends in <span>{offerTimeStr}</span>
                  </span>
                </div>
              </div>

              <ul className="mt-3.5 space-y-2 px-1 text-[13px] font-medium text-[#3D3128]">
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#287D44] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>
                    A private page made only for <strong>{displayTheir}</strong>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#287D44] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>Opens on any phone, no app needed</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#287D44] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>Stays live for 90 days</span>
                </li>
              </ul>

              {/* bKash Send Money Card */}
              <div className="mt-4 rounded-2xl bg-[#FFF0F6] border-2 border-[#F5B8D2] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#E2136E] text-white text-[11px] font-extrabold tracking-wide">
                      bKash
                    </span>
                    <span className="text-[12.5px] font-bold text-[#8A1146]">
                      Send Money (Personal)
                    </span>
                  </div>
                  <span className="text-[12px] font-extrabold text-[#E2136E]">৳99 BDT</span>
                </div>

                <p className="mt-2 text-[12px] text-[#6E304B] leading-snug">
                  Send <strong>৳99</strong> via bKash <em>Send Money</em> to the number below,
                  then enter your <strong>TrxID</strong> to unlock &amp; send your puzzle link:
                </p>

                <div className="mt-2.5 bg-white rounded-xl px-3.5 py-2.5 border border-[#F3C6D9] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#9A6B80]">
                      bKash Number
                    </p>
                    <p className="text-[16px] font-extrabold text-[#2B211A] tracking-wide font-mono">
                      +880 1799615706
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyBkashNumber}
                    className="px-3 py-1.5 rounded-lg bg-[#E2136E] text-white text-[12px] font-bold hover:bg-[#C70F60] active:scale-95 transition cursor-pointer"
                  >
                    {bkashCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                <div className="mt-3">
                  <label className="block text-[11.5px] font-bold text-[#8A1146] mb-1">
                    bKash Transaction ID (TrxID) <span className="text-[#E2136E]">*</span>
                  </label>
                  <input
                    ref={trxInputRef}
                    type="text"
                    maxLength={20}
                    value={bkashTrxInput}
                    onChange={(e) => setBkashTrxInput(e.target.value)}
                    placeholder="e.g. BHG7X92KLP"
                    className="w-full bg-white border-[1.5px] border-[#E8A5C2] rounded-xl px-3.5 py-2.5 text-[14px] font-bold uppercase tracking-wider text-[#2B211A] outline-none focus:border-[#E2136E]"
                  />
                  {trxError && (
                    <p className="mt-1 text-[11.5px] font-semibold text-[#D93025]">
                      Please enter a valid bKash Transaction ID (at least 6 characters).
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-[12.5px] font-bold text-[#2B211A] mb-1.5">
                  Your WhatsApp number
                </label>
                <div className="flex items-center bg-white border-2 border-[#4B9E68] rounded-xl overflow-hidden">
                  <span className="px-3.5 py-3 bg-[#F6F9F7] border-r border-[#E2ECE5] text-[14px] font-extrabold text-[#2B211A] select-none">
                    +880
                  </span>
                  <input
                    type="tel"
                    maxLength={11}
                    value={senderWhatsappInput}
                    onChange={(e) => setSenderWhatsappInput(e.target.value)}
                    placeholder="1XXXXXXXXX"
                    className="w-full px-3.5 py-3 text-[15px] font-semibold text-[#2B211A] outline-none"
                  />
                </div>
              </div>

              <div className="mt-3.5">
                <label className="block text-[12.5px] font-bold text-[#2B211A] mb-1.5">
                  Email <span className="font-normal text-[#8C7F75]">(optional)</span>
                </label>
                <input
                  type="email"
                  value={senderEmailInput}
                  onChange={(e) => setSenderEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-white border-[1.5px] border-[#E8DFD3] rounded-[13px] py-3 px-3.5 text-[15px] font-medium text-[#2B211A] outline-none placeholder:text-[#ABA096] placeholder:font-normal focus:border-[#D96B43]"
                />
              </div>

              <label className="mt-4 flex items-center justify-between bg-[#F0F9F3] border border-[#CBE7D4] rounded-2xl p-3.5 cursor-pointer">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={whatsappNotify}
                    onChange={(e) => setWhatsappNotify(e.target.checked)}
                    className="w-5 h-5 accent-[#25D366] rounded"
                  />
                  <div>
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#25D366] text-white mb-0.5">
                      Recommended
                    </span>
                    <p className="text-[12.5px] font-bold text-[#2B211A] leading-snug">
                      Send my <span className="text-[#D96B43]">OurMoments Puzzle</span> gift link
                      on WhatsApp
                    </p>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
                  </svg>
                </div>
              </label>

              <button
                type="button"
                onClick={submitBkashPayment}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="mt-4 w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] hover:-translate-y-px active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Pay ৳99 &amp; send to {displayTheir}</span>
              </button>

              <div className="mt-3 flex items-center justify-center gap-4 text-[11px] font-semibold text-[#8C7F75]">
                <span>🔒 Secure bKash</span>
                <span>⚡ Link in seconds</span>
                <span>📅 Live 90 days</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================== "WAIT A SECOND" EXIT-INTENT MODAL ==================== */}
        {waitModalOpen && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-5">
            <div className="w-full max-w-[360px] bg-white rounded-3xl p-6 text-center shadow-2xl border border-[#E8DFD3] pz-screen-enter">
              <p className="text-[11px] font-extrabold tracking-widest uppercase text-[#C9643B]">
                WAIT A SECOND
              </p>
              <h3 className="mt-2 text-[22px] font-extrabold text-[#2B211A] leading-snug">
                {displayTheir}&apos;s photo puzzle isn&apos;t sent yet
              </h3>

              <div className="mt-4 bg-[#FAF6F0] border border-[#EAE0D3] rounded-2xl p-3.5 flex items-center justify-between text-left">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] text-[#287D44] flex items-center justify-center text-lg">
                    🧩
                  </div>
                  <div>
                    <p className="text-[13.5px] font-bold text-[#2B211A]">
                      Photo puzzle for {displayTheir}
                    </p>
                    <p className="text-[11.5px] text-[#7A6E65]">Ready, not sent</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] line-through text-[#A3968B]">৳499</p>
                  <p className="text-[17px] font-extrabold text-[#2B211A]">৳99</p>
                </div>
              </div>

              <p className="mt-3 text-[12px] font-bold text-[#287D44]">
                You save ৳400 · offer ends in <span>{offerTimeStr}</span>
              </p>

              <button
                type="button"
                onClick={() => {
                  setWaitModalOpen(false);
                  setPaymentModalOpen(true);
                }}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="mt-4 w-full py-3.5 text-[14.5px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] cursor-pointer"
              >
                Finish payment
              </button>
              <button
                type="button"
                onClick={() => setWaitModalOpen(false)}
                className="mt-2.5 w-full py-2 text-[13.5px] font-bold text-[#7A6E65] hover:text-[#2B211A] cursor-pointer"
              >
                Not now
              </button>
            </div>
          </div>
        )}

        {/* ==================== PAYMENT SUBMITTED & SHARE LINK SCREEN ==================== */}
        {view === 'success' && (
          <main className="px-5 pt-4 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="bg-white rounded-3xl border border-[#E8DFD3] p-5 text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-[#E6F4EA] text-[#287D44] flex items-center justify-center text-2xl mx-auto">
                  ✓
                </div>
                <span className="inline-block mt-3 px-3 py-1 rounded-full bg-[#FFF0F6] text-[#E2136E] text-[11.5px] font-extrabold">
                  bKash TrxID Submitted: <span className="font-mono">{confirmedTrx}</span>
                </span>
                <h2 className="mt-2.5 text-[22px] font-extrabold text-[#2B211A]">
                  Puzzle ready for <span className="text-[#D96B43]">{displayTheir}</span>!
                </h2>
                <p className="mt-1 text-[13px] text-[#7A6E65]">
                  Your payment details have been recorded. Send your TrxID confirmation to admin on
                  WhatsApp and share the gift link below!
                </p>

                <div className="mt-4 bg-[#FAF6F0] rounded-2xl p-3.5 border border-[#E6DDD0] text-left space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#7A6E65]">
                      Secret Gift PIN:
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-white border border-[#E5DCD0] font-mono text-[15px] font-extrabold text-[#D96B43] tracking-widest">
                      {pinCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11.5px] font-semibold text-[#7A6E65] block mb-1">
                      Private Gift Link:
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={giftLink}
                        className="w-full bg-white border border-[#E5DCD0] rounded-xl px-3 py-2 text-[12px] font-mono text-[#4A3E35] outline-none"
                      />
                      <button
                        type="button"
                        onClick={copyGiftLink}
                        className="px-3 py-2 rounded-xl bg-[#2B211A] text-white text-[12px] font-bold shrink-0 cursor-pointer"
                      >
                        {linkCopied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>

                <a
                  href={adminWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 w-full py-3.5 px-4 rounded-2xl bg-[#25D366] text-white text-[13.5px] font-extrabold shadow-md hover:bg-[#1FB858] transition flex items-center justify-center gap-2 no-underline"
                >
                  <span>📲</span>
                  <span>Send Full Details &amp; Photo on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyFullOrderText(adminWhatsappMsg);
                    if (ok) {
                      setCopiedOrder(true);
                      window.setTimeout(() => setCopiedOrder(false), 2000);
                    }
                  }}
                  className="mt-2.5 w-full py-2.5 px-4 rounded-2xl bg-[#FAF6F0] border border-[#E6DDD0] text-[#2B211A] text-[12.5px] font-bold cursor-pointer"
                >
                  {copiedOrder ? '✓ সব তথ্য কপি হয়েছে!' : '📋 Copy Full Order Details'}
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={openReceiverMode}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🎁 Open Receiver Experience (PIN + Puzzle)</span>
              </button>
              <button
                type="button"
                onClick={() => goToBuilderStep(1)}
                className="w-full py-3 text-[13.5px] bg-[#F4EFE6] text-[#2B211A] font-semibold border border-[#E6DDD0] rounded-[16px] hover:bg-[#ECE4D7] cursor-pointer"
              >
                ← Back to Editor
              </button>
            </div>
          </main>
        )}

        {/* ==================== RECEIVER EXPERIENCE: 1. PIN UNLOCK ==================== */}
        {view === 'receiverPin' && (
          <main className="px-5 pt-5 pb-8 flex-1 flex flex-col justify-between pz-screen-enter">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#FDF5EC] border border-[#EADBC8] p-1 grid grid-cols-2 gap-0.5">
                    <span className="rounded-[2px] bg-[#E27249]" />
                    <span className="rounded-[2px] bg-[#F2B84B]" />
                    <span className="rounded-[2px] bg-[#6BB377]" />
                    <span className="rounded-[2px] bg-[#5D9CEC]" />
                  </div>
                  <span className="font-extrabold text-[15px] text-[#2B211A]">OurMoments</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMusic}
                    aria-label="Toggle music"
                    className="w-8 h-8 rounded-full bg-[#F4EFE6] border border-[#E6DDD0] flex items-center justify-center text-sm cursor-pointer"
                  >
                    {musicEnabled ? '🔊' : '🔇'}
                  </button>
                  <button
                    type="button"
                    onClick={exitReceiverMode}
                    className="text-[11.5px] font-bold px-3 py-1 rounded-full bg-[#F4EFE6] text-[#6E6259] hover:bg-[#EAE1D3] cursor-pointer"
                  >
                    ← Builder
                  </button>
                </div>
              </div>

              <div className="mt-6 bg-white rounded-3xl border border-[#E8DFD3] p-6 text-center shadow-sm relative">
                <div className="pz-washi-tape w-24 h-3.5 rounded-xs absolute -top-1.5 left-1/2 -translate-x-1/2" />

                <div className="w-16 h-16 rounded-2xl bg-[#FBECE6] text-[#D96B43] flex items-center justify-center text-3xl mx-auto mt-1">
                  🎁
                </div>

                <p className="mt-3 text-[11px] font-extrabold uppercase tracking-widest text-[#C9643B]">
                  A PRIVATE PHOTO PUZZLE
                </p>
                <h2 className="mt-1.5 text-[23px] font-extrabold text-[#2B211A] leading-snug">
                  For <span className="text-[#D96B43]">{displayTheir}</span>
                </h2>
                <p className="mt-1 text-[13.5px] text-[#7A6E65]">
                  Sent with love by <strong className="text-[#2B211A]">{displayYour}</strong>
                </p>

                {pinHint.trim() && (
                  <div className="mt-4 bg-[#FAF6F0] border border-[#E8DFD3] rounded-2xl px-4 py-2.5 text-[12.5px] text-[#5C5047]">
                    💡 <strong>Hint:</strong> {pinHint.trim()}
                  </div>
                )}

                <div className="mt-6">
                  <p className="text-[12.5px] font-bold text-[#4A3E35] mb-3">
                    Enter the {pinLength}-digit PIN to unlock
                  </p>
                  <div
                    className={`flex items-center justify-center gap-2.5 ${
                      receiverShake ? 'pz-shake' : ''
                    }`}
                  >
                    {receiverPinDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          receiverPinRefs.current[i] = el;
                        }}
                        type="tel"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleReceiverPinInput(i, e.target.value)}
                        onKeyDown={(e) => handleReceiverPinKeyDown(i, e)}
                        className="w-12 h-[54px] bg-white border-[1.5px] border-[#E5DCD0] rounded-[14px] text-center text-[22px] font-bold text-[#2B211A] outline-none transition-all focus:border-[#D96B43] focus:shadow-[0_0_0_3px_rgba(217,107,67,0.15)]"
                      />
                    ))}
                  </div>
                  {receiverPinError && (
                    <p className="mt-2.5 text-[12px] font-bold text-[#D93025]">
                      Incorrect PIN — try again!
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-[#F2ECE2]">
                  <button
                    type="button"
                    onClick={() => setDemoPinVisible(true)}
                    className="text-[11.5px] font-semibold text-[#9A8E84] hover:text-[#D96B43] underline cursor-pointer"
                  >
                    Testing demo? Tap to peek PIN
                  </button>
                  {demoPinVisible && (
                    <p className="mt-1 text-[12px] font-mono font-bold text-[#D96B43]">
                      PIN: {pinCode}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => verifyReceiverPin()}
                style={{ background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)' }}
                className="w-full py-4 text-[15px] font-bold text-white rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🔓 Unlock Puzzle</span>
              </button>
            </div>
          </main>
        )}

        {/* ==================== RECEIVER EXPERIENCE: 2. INTERACTIVE PUZZLE ==================== */}
        {view === 'receiverPuzzle' && (
          <main className="px-5 pt-4 pb-8 flex-1 flex flex-col justify-between pz-screen-enter relative overflow-hidden">
            {/* Confetti */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
              {confetti.map((piece) => (
                <div
                  key={piece.id}
                  className="pz-confetti-piece"
                  style={{
                    left: `${piece.leftPct}%`,
                    top: `${piece.topPx}px`,
                    backgroundColor: piece.color,
                    animationDelay: `${piece.delaySec}s`,
                  }}
                />
              ))}
            </div>

            {/* Floating Drag Clone */}
            {dragState && (
              <div
                style={{
                  left: `${dragState.clientX - dragState.width / 2}px`,
                  top: `${dragState.clientY - dragState.height / 2}px`,
                  width: `${dragState.width}px`,
                  height: `${dragState.height}px`,
                }}
                className="fixed pointer-events-none z-[9999] rounded-[12px] overflow-hidden shadow-[0_16px_32px_rgba(43,33,26,0.35),0_0_0_3px_#D96B43] scale-[1.06] opacity-95"
              >
                <img
                  src={dragState.src}
                  alt="Dragging piece"
                  className="w-full h-full object-cover block"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C9643B]">
                    FOR {displayTheir.toUpperCase()}
                  </p>
                  <h2 className="text-[19px] font-extrabold text-[#2B211A]">
                    Piece together the memory
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMusic}
                    aria-label="Toggle music"
                    className="w-8 h-8 rounded-full bg-[#F4EFE6] border border-[#E6DDD0] flex items-center justify-center text-sm cursor-pointer"
                  >
                    {musicEnabled ? '🔊' : '🔇'}
                  </button>
                  <button
                    type="button"
                    onClick={exitReceiverMode}
                    className="text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-[#F4EFE6] text-[#6E6259] cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between bg-white rounded-2xl px-3.5 py-2.5 border border-[#E8DFD3] gap-2">
                <div className="flex items-center gap-3 text-[12.5px] font-bold text-[#4A3E35]">
                  <span>
                    Moves: <strong className="text-[#D96B43]">{moves}</strong>
                  </span>
                  <span>
                    Time:{' '}
                    <strong className="text-[#2B211A] font-mono">
                      {formatSeconds(secondsElapsed)}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowTileNumbers((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg bg-[#FDF6F2] border border-[#E8D5C8] text-[#C9643B] text-[11px] font-bold hover:bg-[#FBECE6] cursor-pointer ${
                      showTileNumbers ? 'opacity-100' : 'opacity-55'
                    }`}
                  >
                    #123
                  </button>
                  <button
                    type="button"
                    onClick={peekOriginalImage}
                    className="px-2.5 py-1 rounded-lg bg-[#FBECE6] text-[#C9643B] text-[11px] font-bold hover:bg-[#F6DDD2] cursor-pointer"
                  >
                    👁 Peek
                  </button>
                  <button
                    type="button"
                    onClick={reshuffleInteractivePuzzle}
                    className="px-2.5 py-1 rounded-lg bg-[#F4EFE6] text-[#4A3E35] text-[11px] font-bold hover:bg-[#EAE1D3] cursor-pointer"
                  >
                    ↻ Shuffle
                  </button>
                </div>
              </div>

              <div className="mt-4 bg-white p-3 rounded-3xl border border-[#E8DFD3] shadow-sm relative transition-all duration-500">
                {peekOpen && (
                  <div className="absolute inset-3 z-20 rounded-2xl overflow-hidden shadow-lg">
                    <img
                      src={photoDataUrl}
                      alt="Original hint"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold">
                      Original Photo
                    </span>
                  </div>
                )}

                <div
                  ref={boardRef}
                  className={`grid aspect-square w-full transition-all duration-500 ${
                    isSolved
                      ? 'gap-0 p-0 bg-transparent rounded-[14px] overflow-hidden'
                      : 'gap-1.5 bg-[#F6F1E9] p-1.5 rounded-2xl'
                  }`}
                  style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
                >
                  {tiles.map((origIndex, currentPos) => {
                    const imgSrc = tileSlices[origIndex] || photoDataUrl;
                    const isSelected = selectedTileIdx === currentPos;
                    const isDragSource = dragState?.sourcePos === currentPos;
                    const isDragOver = dragState?.hoverPos === currentPos;

                    return (
                      <div
                        key={currentPos}
                        data-pz-pos={currentPos}
                        onPointerDown={(e) => handleTilePointerDown(e, currentPos, imgSrc)}
                        className={`relative select-none touch-none overflow-hidden transition-all duration-200 ${
                          isSolved
                            ? 'rounded-none shadow-none cursor-default'
                            : 'rounded-[10px] bg-[#EFE8DC] shadow-[0_2px_6px_rgba(43,33,26,0.12)] cursor-grab active:cursor-grabbing active:scale-[0.96]'
                        } ${
                          isSelected
                            ? 'scale-[0.93] shadow-[0_0_0_3.5px_#D96B43,0_10px_20px_rgba(217,107,67,0.38)] z-[15]'
                            : ''
                        } ${isDragSource ? 'opacity-45 scale-[0.92]' : ''} ${
                          isDragOver
                            ? 'shadow-[0_0_0_3.5px_#287D44,0_8px_18px_rgba(40,125,68,0.32)] scale-[1.03] z-[12]'
                            : ''
                        }`}
                      >
                        <img
                          src={imgSrc}
                          alt={`Piece ${origIndex + 1}`}
                          draggable={false}
                          className="w-full h-full object-cover block pointer-events-none select-none"
                        />
                        {showTileNumbers && !isSolved && (
                          <span className="absolute top-[5px] left-[5px] min-w-[20px] h-5 px-[5px] rounded-[6px] bg-[#2B211A]/72 text-white text-[11px] font-extrabold flex items-center justify-center pointer-events-none backdrop-blur-[2px]">
                            {origIndex + 1}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {isSolved && (
                  <p
                    className="text-center text-[24px] text-[#5C5047] mt-3 mb-0.5 leading-none"
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    the reveal
                  </p>
                )}
              </div>

              {!isSolved && (
                <p className="mt-3 text-center text-[12.5px] font-medium text-[#7A6E65]">
                  Tap two tiles or drag &amp; drop to swap them into place ✨
                </p>
              )}

              {isSolved && (
                <div className="mt-4 bg-white rounded-3xl border-2 border-[#E2A38B] p-5 shadow-md pz-screen-enter">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#E6F4EA] text-[#287D44] text-[11.5px] font-extrabold">
                      🎉 Solved in {moves} moves!
                    </span>
                    <span className="text-[12px] font-bold text-[#8C7F75]">
                      {formatSeconds(secondsElapsed)}
                    </span>
                  </div>

                  <div className="mt-3.5 bg-[#FDF7F2] rounded-2xl p-4 border border-[#F0DDD0]">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C9643B] mb-1">
                      💌 Secret note from {displayYour}
                    </p>
                    <p className="text-[14.5px] leading-relaxed text-[#2B211A] font-medium whitespace-pre-line">
                      {secretNote.trim()
                        ? secretNote.trim()
                        : `Every piece of this memory was worth putting together. Made just for you, ${displayTheir}! ❤️`}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={reshuffleInteractivePuzzle}
                      className="bg-[#F4EFE6] text-[#2B211A] font-semibold border border-[#E6DDD0] rounded-[16px] hover:bg-[#ECE4D7] py-3 text-[13px] cursor-pointer"
                    >
                      ↻ Replay Puzzle
                    </button>
                    <button
                      type="button"
                      onClick={() => goToBuilderStep(1)}
                      style={{
                        background: 'linear-gradient(135deg, #E27249 0%, #C85A32 100%)',
                      }}
                      className="text-white font-bold rounded-[16px] shadow-[0_8px_20px_-4px_rgba(217,107,67,0.42)] py-3 text-[13px] cursor-pointer"
                    >
                      Make Your Own
                    </button>
                  </div>
                </div>
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  );
};

export default PhotoPuzzle;
