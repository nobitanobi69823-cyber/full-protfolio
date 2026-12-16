import React, { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../types/routes';
import birthdayCardImg from '../assets/images/birthday_gift_card_1797317267672.jpg';
import girlfriendCardImg from '../assets/images/girlfriend_gift_card_1797317269108.jpg';
import bestFriendCardImg from '../assets/images/bestfriend_neutral_card_1797317547563.jpg';
import anniversaryCardImg from '../assets/images/anniversary_gift_card_1797317268496.jpg';
import proposalCardImg from '../assets/images/proposal_gift_card_1797317546779.jpg';
import apologyCardImg from '../assets/images/apology_gift_card_1797317549472.jpg';
import puzzleCardImg from '../assets/images/puzzle_gift_card_1797317549263.jpg';
import eidCardImg from '../assets/images/eid_gift_card_1797317550169.jpg';

interface ProjectsProps {
  onNavigate: (page: PageRoute) => void;
  initialRecipientName?: string;
  onRecipientNameChange?: (name: string) => void;
}

interface OccasionItem {
  name: string;
  emoji: string;
  desc: string;
  bg: string;
  color: string;
  image?: string;
}

interface ChatEntry {
  sender: 'bot' | 'me';
  text: string;
}

const OCCASIONS: OccasionItem[] = [
  { name: 'Birthday', emoji: '🎂', desc: 'Ribbons, cake, balloons & a letter', bg: '#2c1a4d', color: '#ffffff', image: birthdayCardImg },
  { name: 'Girlfriend', emoji: '🎀', desc: 'Your ten little stories, one by one', bg: '#fdf0cf', color: '#231b3a', image: girlfriendCardImg },
  { name: 'Best Friend', emoji: '💍', desc: 'A tiny museum of your friendship', bg: '#1f5c56', color: '#ffffff', image: bestFriendCardImg },
  { name: 'Anniversary', emoji: '💞', desc: 'A timeline of your years together', bg: '#161325', color: '#ffd27a', image: anniversaryCardImg },
  { name: 'Proposal', emoji: '🎵', desc: 'Music, photos and one big question', bg: '#ffe3ec', color: '#231b3a', image: proposalCardImg },
  { name: 'Apology', emoji: '💌', desc: 'Saying sorry in your own words', bg: '#dfeaff', color: '#231b3a', image: apologyCardImg },
  { name: 'Photo Puzzle', emoji: '🧩', desc: 'Solve the photo to unlock the letter', bg: '#f3f0e4', color: '#231b3a', image: puzzleCardImg },
  { name: 'Eid', emoji: '🌙', desc: 'Coming Soon', bg: '#4a2a1c', color: '#ffd27a', image: eidCardImg },
];

const STEPS = [
  {
    num: '১',
    title: 'তথ্য দিন',
    desc: 'নাম, কয়েকটা ছবি আর একটা চিঠি।',
    screenType: 'form' as const,
  },
  {
    num: '২',
    title: 'ফ্রি দেখুন, তারপর ৳৯৯',
    desc: 'পছন্দ হলে বিকাশে পেমেন্ট।',
    screenType: 'preview' as const,
  },
  {
    num: '৩',
    title: 'লিংক পাঠান',
    desc: 'WhatsApp বা যেকোনো জায়গায়। ৯০ দিন চালু থাকবে।',
    screenType: 'sent' as const,
  },
];

interface CustomerReview {
  id: number;
  name: string;
  city: string;
  occasion: string;
  platform: 'WhatsApp' | 'Messenger';
  avatarBg: string;
  initials: string;
  time: string;
  messages: { from: 'customer' | 'us'; text: string; reaction?: string }[];
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 1,
    name: 'Fahim Ahmed',
    city: 'Dhaka',
    occasion: '🎂 Birthday',
    platform: 'WhatsApp',
    avatarBg: '#2563eb',
    initials: 'FA',
    time: '12:14 AM',
    messages: [
      {
        from: 'customer',
        text: 'ভাইয়া!! রাত ১২টায় লিংকটা দিলাম, কেক কাটা আর চিঠি পড়ে ও তো পুরাই কেঁদে ফেলছে খুশিতে 😭🎂',
      },
      {
        from: 'customer',
        text: 'ওর এই রিঅ্যাকশন দেখে আমার দিনটাই সার্থক হয়ে গেল। অসংখ্য ধন্যবাদ!',
        reaction: '❤️',
      },
      { from: 'us', text: 'শুনে মনটা ভরে গেল ভাই! সবসময় ভালো থাকুন দুজন 🤍' },
    ],
  },
  {
    id: 2,
    name: 'Tasfia Rahman',
    city: 'Chattogram',
    occasion: '💞 Anniversary',
    platform: 'WhatsApp',
    avatarBg: '#db2777',
    initials: 'TR',
    time: '9:42 PM',
    messages: [
      {
        from: 'customer',
        text: 'Anniversary লিংকটা খোলার পর ও কিছুক্ষণ একদম চুপ হয়ে তাকিয়ে ছিল 🥹',
      },
      {
        from: 'customer',
        text: 'Then & Now ছবি আর মেমোরি টাইমলাইন দেখে বলে এটা ওর পাওয়া সেরা গিফট! ৳৯৯ তে এত সুন্দর কিছু পাবো ভাবিনি।',
        reaction: '🥹💞',
      },
      { from: 'us', text: 'Happy Anniversary! আপনাদের গল্প আরও সুন্দর হোক ✨' },
    ],
  },
  {
    id: 3,
    name: 'Rafiul Islam',
    city: 'Sylhet',
    occasion: '💍 Best Friend',
    platform: 'Messenger',
    avatarBg: '#0f766e',
    initials: 'RI',
    time: '8:05 PM',
    messages: [
      {
        from: 'customer',
        text: 'দোস্তরে Best Friend এর লিংক দিলাম, দরজায় ৩ বার নক আর ফটো পাজল সলভ করে পুরাই পাগল হয়ে গেছে 😂🔥',
      },
      {
        from: 'customer',
        text: 'শেষে ফ্রেন্ডশিপ রুলসে সাইন করে স্টোরিতেও দিছে! সেরা জিনিস বানাইছেন ভাই।',
        reaction: '😂🙌',
      },
      { from: 'us', text: 'বন্ধুত্ব আজীবন এমনই থাকুক দোস্ত! 🎉' },
    ],
  },
  {
    id: 4,
    name: 'Nusrat Jahan',
    city: 'Rajshahi',
    occasion: '🎵 Proposal',
    platform: 'WhatsApp',
    avatarBg: '#7c3aed',
    initials: 'NJ',
    time: '10:28 PM',
    messages: [
      {
        from: 'customer',
        text: "প্রপোজ লিংকটা পাঠাইছিলাম... ও 'No' বাটনে চাপ দিতে গিয়ে বাটন সরে যাওয়ায় হাসতে হাসতে 'Yes' দিয়ে দিছে 😭💍",
      },
      {
        from: 'customer',
        text: 'ব্যাকগ্রাউন্ড মিউজিক আর চিঠিটা অসাধারণ ছিল। Thank you so much!',
        reaction: '💍❤️',
      },
      { from: 'us', text: 'অভিনন্দন আপু! দারুণ মুহূর্ত তৈরি হলো ✨' },
    ],
  },
  {
    id: 5,
    name: 'Tanvir Hasan',
    city: 'Khulna',
    occasion: '🧩 Photo Puzzle',
    platform: 'WhatsApp',
    avatarBg: '#c2410c',
    initials: 'TH',
    time: '7:50 PM',
    messages: [
      {
        from: 'customer',
        text: 'ছবির ধাঁধাটা দারুণ আইডিয়া! পাজল মিলিয়ে যখন সিক্রেট নোটটা খুললো, তখন ওর মুখের হাসিটা দেখার মতো ছিল 🧩😊',
      },
      {
        from: 'customer',
        text: 'দূরে থেকেও এত পার্সোনাল একটা উপহার দেওয়া গেল, সত্যিই দারুণ!',
        reaction: '✨',
      },
      { from: 'us', text: 'অনেক ধন্যবাদ ভাই! আবারও আসবেন 💙' },
    ],
  },
  {
    id: 6,
    name: 'Samira Chowdhury',
    city: 'Dhaka',
    occasion: '🎀 Girlfriend',
    platform: 'Messenger',
    avatarBg: '#be185d',
    initials: 'SC',
    time: '11:15 PM',
    messages: [
      {
        from: 'customer',
        text: 'গিফট লিংকটা পাওয়ার পর ১০টা স্টোরি কার্ড আর গোলাপের এনিমেশন দেখে একদম মুগ্ধ হয়ে গেছে 🎀🌹',
      },
      {
        from: 'customer',
        text: 'অন্য যেকোনো গিফটের চেয়ে এটা অনেক বেশি ইউনিক। আমার আরও দুইজন বন্ধু লিংক অর্ডার করবে বলছে!',
        reaction: '🥰🌹',
      },
      { from: 'us', text: 'কৃতজ্ঞতা রইল আপু! আমাদের সাথেই থাকুন 💜' },
    ],
  },
];

const FAQS = [
  { q: 'পেমেন্টের আগে দেখা যাবে?', a: 'হ্যাঁ, আপনার নাম ও ছবি দিয়ে ফ্রি প্রিভিউ দেখা যাবে।' },
  { q: 'লিংক কখন পাব?', a: 'পেমেন্ট নিশ্চিত হলেই।' },
  { q: 'কীভাবে পাঠাব?', a: 'লিংক কপি করে যেকোনো মেসেঞ্জারে পাঠান।' },
  { q: 'কতদিন চালু থাকবে?', a: '৯০ দিন।' },
  { q: 'খরচ কত?', a: 'প্রতি উপহার ৳৯৯।' },
  { q: 'ছবি কে দেখতে পারবে?', a: 'যার কাছে লিংক আছে শুধু সে।' },
];

export default function Projects({
  onNavigate,
  initialRecipientName = 'Nusrat',
  onRecipientNameChange,
}: ProjectsProps) {
  const [recipientName, setRecipientName] = useState(initialRecipientName);
  const [tagFlipped, setTagFlipped] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [chatLog, setChatLog] = useState<ChatEntry[]>([{ sender: 'bot', text: 'কী জানতে চান?' }]);
  const [candleOut, setCandleOut] = useState(false);

  // Gift Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [eidComingSoonOpen, setEidComingSoonOpen] = useState(false);
  const [activeScreenshot, setActiveScreenshot] = useState<CustomerReview | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState(OCCASIONS[0].name);
  const [toName, setToName] = useState('Nusrat');
  const [fromName, setFromName] = useState('Rahul');
  const [letterText, setLetterText] = useState('');
  const [previewImgUrl, setPreviewImgUrl] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const chatLogRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayName = recipientName.trim() || 'Nusrat';

  // Auto-cycle 3 steps
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [activeStep]);

  // Scroll FAQ chat log to bottom
  useEffect(() => {
    if (chatLogRef.current) {
      chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight;
    }
  }, [chatLog]);

  // Revoke object URL on unmount or change
  useEffect(() => {
    return () => {
      if (previewImgUrl) URL.revokeObjectURL(previewImgUrl);
    };
  }, [previewImgUrl]);

  const openMaker = (index: number) => {
    const cleanName = recipientName.trim() || 'Nusrat';
    onRecipientNameChange?.(cleanName);
    if (index === 0) {
      onNavigate('birthday');
      return;
    }
    if (index === 1) {
      onNavigate('girlfriend');
      return;
    }
    if (index === 2) {
      onNavigate('bestfriend');
      return;
    }
    if (index === 3) {
      onNavigate('anniversary');
      return;
    }
    if (index === 4) {
      onNavigate('proposal');
      return;
    }
    if (index === 5) {
      onNavigate('apology');
      return;
    }
    if (index === 6) {
      onNavigate('photopuzzle');
      return;
    }
    if (index === 7) {
      setEidComingSoonOpen(true);
      return;
    }
    setSelectedOccasion(OCCASIONS[index].name);
    setToName(recipientName);
    setIsPreviewMode(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setIsPreviewMode(false);
  };

  const handleFaqClick = (faq: { q: string; a: string }) => {
    setChatLog((prev) => [
      ...prev,
      { sender: 'me', text: faq.q },
      { sender: 'bot', text: faq.a },
    ]);
  };

  const handleGiftSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (previewImgUrl) {
      URL.revokeObjectURL(previewImgUrl);
      setPreviewImgUrl(null);
    }
    if (file) {
      setPreviewImgUrl(URL.createObjectURL(file));
    }
    setIsPreviewMode(true);
  };

  const handleRecipientInput = (val: string) => {
    setRecipientName(val);
    onRecipientNameChange?.(val.trim() || 'Nusrat');
  };

  return (
    <div
      className="min-h-screen bg-[#faf7ff] text-[#231b3a] leading-[1.6]"
      style={{ fontFamily: "'Hind Siliguri', sans-serif" }}
    >
      {/* Header */}
      <header className="sticky top-0 bg-[#fffffff2] backdrop-blur-sm z-20 border-b border-[#eee6fb]">
        <div className="max-w-[1040px] mx-auto px-4">
          <nav className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[1.5rem] text-[#6d32c9] cursor-pointer shrink-0"
              style={{ fontFamily: "'Galada', cursive" }}
            >
              My Projects
            </button>

            <div className="flex flex-wrap items-center gap-3 md:gap-4 text-[0.9rem]">
              <a href="#gifts" className="text-[#231b3a] hover:text-[#6d32c9] transition">
                উপহার
              </a>
              <a href="#how" className="text-[#231b3a] hover:text-[#6d32c9] transition">
                কীভাবে
              </a>
              <a href="#help" className="text-[#231b3a] hover:text-[#6d32c9] transition">
                সাহায্য
              </a>
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="text-[#231b3a] hover:text-[#6d32c9] font-semibold transition cursor-pointer"
              >
                My Portfolio
              </button>
              <button
                type="button"
                onClick={() => openMaker(0)}
                className="font-bold bg-[#6d32c9] text-white rounded-lg px-4 py-2 cursor-pointer shadow-[0_5px_14px_#6d32c944] hover:bg-[#5c26b3] transition"
              >
                বানান
              </button>
            </div>
          </nav>

          {/* Occasion chips */}
          <div className="flex gap-2 overflow-x-auto pb-2.5">
            {OCCASIONS.map((occ, i) => (
              <button
                key={occ.name}
                type="button"
                onClick={() => openMaker(i)}
                className="text-[0.85rem] whitespace-nowrap bg-white border border-[#e4d9fa] rounded-lg px-3 py-1 cursor-pointer text-[#231b3a] hover:border-[#6d32c9] transition"
              >
                {occ.emoji} {occ.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12">
        <div className="max-w-[1040px] mx-auto px-4 grid gap-8 grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-center">
          <div>
            <h1
              className="text-[clamp(2rem,7vw,3.4rem)] leading-[1.25] font-normal"
              style={{ fontFamily: "'Tiro Bangla', serif" }}
            >
              কার জন্য বানাবেন?
            </h1>
            <label htmlFor="nm" className="text-[0.8rem] text-[#6f6885] block mt-3.5">
              তার নাম
            </label>
            <input
              id="nm"
              maxLength={18}
              value={recipientName}
              onChange={(e) => handleRecipientInput(e.target.value)}
              className="w-full border-0 border-b-2 border-[#d9ccf5] focus:border-[#6d32c9] focus:outline-none bg-transparent py-1.5 text-[#231b3a]"
            />
            <p className="text-[#6f6885] mt-3.5 mb-5">
              Their name goes right on the gift tag — wrapped with music, your favourite photos, and a heartfelt letter.
            </p>
            <div className="flex items-center flex-wrap mb-3">
              <span
                className="inline-block border-2 border-dashed border-[#6d32c9] text-[#6d32c9] text-[1.5rem] px-3 -rotate-[5deg] my-3.5 mr-2.5"
                style={{ fontFamily: "'Galada', cursive" }}
              >
                ৳৯৯
              </span>
              <small>একবার পেমেন্ট, একটা লিংক</small>
            </div>
            <button
              type="button"
              onClick={() => openMaker(0)}
              className="font-bold bg-[#6d32c9] text-white rounded-lg px-5 py-2.5 cursor-pointer shadow-[0_5px_14px_#6d32c944] hover:bg-[#5c26b3] transition"
            >
              বাকি উপহারটা সাজান
            </button>
          </div>

          {/* Interactive Phone + Swinging Tag Stage */}
          <div className="relative h-[370px] max-w-[340px] w-full mx-auto">
            <div
              className="absolute right-0 top-5 w-[190px] h-[340px] border-[7px] border-[#1b1430] rounded-[30px] text-white text-center px-3.5 py-20 rotate-[6deg] shadow-[0_20px_40px_#2a154855]"
              style={{ background: 'linear-gradient(160deg, #3b2168, #1b1033)' }}
            >
              <div>🎁</div>
              <p>তোমার জন্য</p>
              <b
                className="block text-[1.6rem] text-[#ffb32c] break-words"
                style={{ fontFamily: "'Galada', cursive" }}
              >
                {displayName}
              </b>
              <span className="block bg-[#ffb32c] text-[#231b3a] rounded-[30px] mt-[30px] font-bold py-1.5">
                খুলে দেখো
              </span>
            </div>

            <button
              type="button"
              onClick={() => setTagFlipped((prev) => !prev)}
              aria-label="ট্যাগ উল্টান"
              className="gift-swing absolute left-2.5 top-0 w-[170px] cursor-pointer bg-transparent border-0 text-inherit"
            >
              <i className="block w-[2px] h-[90px] bg-[#9a8fb8] mx-auto" />
              <div className="bg-white px-2 py-4 min-h-[120px] shadow-[0_10px_24px_#0002]">
                {tagFlipped ? (
                  <>
                    Wrapped inside:
                    <br />
                    Sweet music
                    <br />
                    Your photos
                    <br />
                    A love letter
                  </>
                ) : (
                  <>
                    <small>উপহার</small>
                    <strong
                      className="block text-[2rem] text-[#6d32c9] break-words"
                      style={{ fontFamily: "'Galada', cursive" }}
                    >
                      {displayName}
                    </strong>
                    <small>ভালোবাসাসহ</small>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Occasions Grid */}
      <section
        id="gifts"
        className="py-12 scroll-mt-[100px]"
        style={{
          background: '#f3edff radial-gradient(#ddd0f7 1px, transparent 1px) 0 0 / 18px 18px',
        }}
      >
        <div className="max-w-[1040px] mx-auto px-4">
          <h2
            className="text-[clamp(1.7rem,5vw,2.4rem)] leading-[1.25] font-normal"
            style={{ fontFamily: "'Tiro Bangla', serif" }}
          >
            উপলক্ষ বেছে নিন
          </h2>
          <p className="text-[#6f6885] mt-1.5 mb-5">সাতটা তৈরি আছে, আরেকটা আসছে।</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-5">
            {OCCASIONS.map((occ, i) => {
              const soon = i === 7;
              return (
                <button
                  key={occ.name}
                  type="button"
                  onClick={() => openMaker(i)}
                  className={`group polaroid-tape relative bg-white p-2 pb-2.5 shadow-[0_8px_20px_#2a154818] text-left cursor-pointer transition-transform duration-200 min-w-0 hover:-translate-y-[5px] ${
                    i % 2 === 1 ? 'rotate-[1.5deg]' : '-rotate-[1.5deg]'
                  }`}
                >
                  {occ.image ? (
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#1b1430]">
                      <img
                        src={occ.image}
                        alt={occ.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1 text-white">
                        <span className="text-[clamp(0.7rem,2.2vw,0.95rem)] font-bold truncate drop-shadow">
                          {soon ? 'Coming Soon' : displayName}
                        </span>
                        <span className="text-sm leading-none drop-shadow">{occ.emoji}</span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="aspect-[3/4] flex flex-col justify-center items-center gap-2 text-center text-[clamp(0.65rem,2.4vw,1rem)] p-1.5"
                      style={{ background: occ.bg, color: occ.color }}
                    >
                      <span className="text-[clamp(2rem,9vw,4rem)] leading-none">{occ.emoji}</span>
                      {soon ? (
                        <span>Coming Soon</span>
                      ) : (
                        <>
                          <b className="break-words">{displayName}</b>
                          <span>For you</span>
                        </>
                      )}
                    </div>
                  )}
                  <h3 className="text-[0.9rem] font-bold mt-2">
                    {occ.name}
                    {soon ? '' : ' · ৳99'}
                  </h3>
                  <p className="text-[0.75rem] text-[#6d32c9]">{occ.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Steps Section */}
      <section id="how" className="py-12 scroll-mt-[100px]">
        <div className="max-w-[1040px] mx-auto px-4 grid gap-8 grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-center">
          <div>
            <h2
              className="text-[clamp(1.7rem,5vw,2.4rem)] leading-[1.25] font-normal mb-6"
              style={{ fontFamily: "'Tiro Bangla', serif" }}
            >
              তিন ধাপ, সবই ফোনে
            </h2>
            <div className="space-y-2">
              {STEPS.map((st, idx) => (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`flex gap-3.5 p-3 rounded-lg cursor-pointer text-left w-full transition ${
                    activeStep === idx
                      ? 'opacity-100 bg-white shadow-[0_6px_18px_#0000000f]'
                      : 'opacity-50 bg-transparent'
                  }`}
                >
                  <em
                    className="not-italic text-[1.5rem] text-[#6d32c9]"
                    style={{ fontFamily: "'Tiro Bangla', serif" }}
                  >
                    {st.num}
                  </em>
                  <span>
                    <b>{st.title}</b>
                    <br />
                    {st.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="w-[210px] h-[390px] mx-auto border-[7px] border-[#1b1430] rounded-[30px] bg-white px-3.5 py-10 text-center flex flex-col justify-center gap-3">
            {STEPS[activeStep].screenType === 'form' && (
              <>
                <b>কার জন্মদিন?</b>
                <div className="h-[30px] border border-[#ddd] rounded-[6px]" />
                <div className="h-[30px] border border-[#ddd] rounded-[6px]" />
                <div className="h-[30px] border border-[#ddd] rounded-[6px]" />
                <span className="block bg-[#ffb32c] text-[#231b3a] rounded-[30px] mt-[30px] font-bold py-1.5">
                  পরের ধাপ
                </span>
              </>
            )}
            {STEPS[activeStep].screenType === 'preview' && (
              <>
                <span className="text-[4rem] leading-none">💜</span>
                <b>তোমার জন্য একটা চমক</b>
              </>
            )}
            {STEPS[activeStep].screenType === 'sent' && (
              <>
                <span className="text-[4rem] leading-none">📨</span>
                <b>লিংক পাঠানো হয়েছে</b>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Customer Notes Section */}
      <section
        className="py-12"
        style={{
          background: '#f3edff radial-gradient(#ddd0f7 1px, transparent 1px) 0 0 / 18px 18px',
        }}
      >
        <div className="max-w-[1040px] mx-auto px-4">
          <h2
            className="text-[clamp(1.7rem,5vw,2.4rem)] leading-[1.25] font-normal"
            style={{ fontFamily: "'Tiro Bangla', serif" }}
          >
            উপহার খোলার পর যা শুনি
          </h2>
          <p className="text-[#6f6885] mt-1.5 mb-5">
            আমাদের গিফট লিংক পাঠানোর পর কাস্টমারদের পাঠানো সত্যিকারের অনুভূতি ও চ্যাট স্ক্রিনশট (বড় করে দেখতে ক্লিক করুন)।
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {CUSTOMER_REVIEWS.map((review) => (
              <button
                key={review.id}
                type="button"
                onClick={() => setActiveScreenshot(review)}
                className="group bg-white rounded-2xl p-2.5 shadow-[0_8px_22px_#2a154814] border border-[#eae1fb] text-left cursor-pointer hover:-translate-y-1 transition-all duration-200 flex flex-col"
              >
                {/* Card label & occasion */}
                <div className="flex items-center justify-between gap-2 px-1 pb-2">
                  <span className="text-[0.75rem] font-bold text-[#231b3a]">
                    কাস্টমারের কথা #{review.id}
                  </span>
                  <span className="text-[0.68rem] font-semibold bg-[#f3edff] text-[#6d32c9] px-2 py-0.5 rounded-full">
                    {review.occasion}
                  </span>
                </div>

                {/* Realistic Phone Chat Screenshot */}
                <div className="rounded-xl overflow-hidden border border-[#2a2242] bg-[#0f171e] text-white flex-1 flex flex-col">
                  {/* Status + Chat App Header */}
                  <div
                    className={`px-3 py-2 flex items-center justify-between border-b border-white/10 ${
                      review.platform === 'WhatsApp' ? 'bg-[#1f2c34]' : 'bg-[#242526]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                        style={{ backgroundColor: review.avatarBg }}
                      >
                        {review.initials}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <div className="text-[0.78rem] font-semibold truncate">{review.name}</div>
                        <div className="text-[0.62rem] text-white/60">
                          {review.platform} · {review.city}
                        </div>
                      </div>
                    </div>
                    <span className="text-[0.62rem] text-emerald-400 font-semibold shrink-0">★★★★★</span>
                  </div>

                  {/* Chat Body */}
                  <div
                    className="p-2.5 space-y-2 flex-1 flex flex-col justify-between text-[0.73rem] leading-[1.45]"
                    style={{
                      background:
                        review.platform === 'WhatsApp'
                          ? 'radial-gradient(#ffffff0a 1px, transparent 1px) 0 0 / 12px 12px, #0b141a'
                          : '#18191a',
                    }}
                  >
                    <div className="space-y-2">
                      {review.messages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col ${m.from === 'us' ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`relative rounded-xl px-2.5 py-1.5 max-w-[92%] ${
                              m.from === 'us'
                                ? review.platform === 'WhatsApp'
                                  ? 'bg-[#005c4b] text-white rounded-tr-xs'
                                  : 'bg-[#6d32c9] text-white rounded-tr-xs'
                                : review.platform === 'WhatsApp'
                                  ? 'bg-[#202c33] text-[#e9edef] rounded-tl-xs'
                                  : 'bg-[#303030] text-[#e4e6eb] rounded-tl-xs'
                            }`}
                          >
                            <p>{m.text}</p>
                            <div className="flex items-center justify-end gap-1 mt-0.5 text-[0.58rem] text-white/55">
                              <span>{review.time}</span>
                              {m.from === 'us' && <span className="text-sky-400">✓✓</span>}
                            </div>
                            {m.reaction && (
                              <span className="absolute -bottom-2 left-2 bg-[#232f37] border border-white/15 rounded-full px-1.5 py-0.2 text-[0.65rem] shadow">
                                {m.reaction}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-right text-[0.62rem] text-white/45 group-hover:text-[#ffb32c] transition">
                      স্ক্রিনশট জুম করুন ↗
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Chat Section */}
      <section id="help" className="py-12 scroll-mt-[100px]">
        <div className="max-w-[1040px] mx-auto px-4 grid gap-8 grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-center">
          <div>
            <h2
              className="text-[clamp(1.7rem,5vw,2.4rem)] leading-[1.25] font-normal"
              style={{ fontFamily: "'Tiro Bangla', serif" }}
            >
              পেমেন্টের আগে যা জানতে চান
            </h2>
            <p className="text-[#6f6885] mt-1.5 mb-5">একটা প্রশ্নে চাপ দিন।</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-[0_10px_30px_#2a154818]">
            <b className="block mb-2">Gift Help</b>
            <div ref={chatLogRef} className="max-h-[260px] overflow-auto flex flex-col gap-2 mb-3.5">
              {chatLog.map((entry, idx) => (
                <p
                  key={idx}
                  className={`px-3 py-1.5 rounded-[10px] max-w-[85%] ${
                    entry.sender === 'me'
                      ? 'self-end bg-[#6d32c9] text-white'
                      : 'self-start bg-[#f2eefb] text-[#231b3a]'
                  }`}
                >
                  {entry.text}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {FAQS.map((faq) => (
                <button
                  key={faq.q}
                  type="button"
                  onClick={() => handleFaqClick(faq)}
                  className="text-[0.85rem] whitespace-nowrap bg-white border border-[#e4d9fa] rounded-lg px-3 py-1 cursor-pointer text-[#231b3a] hover:border-[#6d32c9] transition"
                >
                  {faq.q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Birthday Cake Section */}
      <section
        className="py-12"
        style={{
          background: '#f3edff radial-gradient(#ddd0f7 1px, transparent 1px) 0 0 / 18px 18px',
        }}
      >
        <div className="max-w-[1040px] mx-auto px-4 grid gap-8 grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-center">
          <button
            type="button"
            onClick={() => setCandleOut((prev) => !prev)}
            aria-label="মোমবাতি নেভান"
            className="bg-transparent border-0 cursor-pointer mx-auto block"
          >
            <svg width="240" height="220" viewBox="0 0 240 220">
              {!candleOut && <ellipse className="cake-flame" cx="120" cy="46" rx="11" ry="19" fill="#ffb32c" />}
              <rect x="115" y="66" width="10" height="55" fill="#6d32c9" />
              <rect x="65" y="118" width="110" height="42" rx="5" fill="#e3d4ff" />
              <rect x="40" y="158" width="160" height="52" rx="5" fill="#b996f2" />
              <ellipse cx="120" cy="212" rx="100" ry="6" fill="#ddd" />
            </svg>
          </button>

          <div>
            <small className="text-[#6f6885]">
              {candleOut ? '✨ উইশ পৌঁছে গেছে! আবার জ্বালাতে চাপ দিন' : 'মনে মনে কিছু চান, তারপর শিখায় চাপ দিন'}
            </small>
            <h2
              className="text-[clamp(1.7rem,5vw,2.4rem)] leading-[1.25] font-normal mt-1"
              style={{ fontFamily: "'Tiro Bangla', serif" }}
            >
              আগে একটা উইশ করুন।
            </h2>
            <p className="text-[#6f6885] mt-1.5 mb-5">জন্মদিনের উপহারে রাত ১২টা পর্যন্ত কাউন্টডাউন রাখা যাবে।</p>
            <button
              type="button"
              onClick={() => openMaker(0)}
              className="font-bold bg-[#6d32c9] text-white rounded-lg px-5 py-2.5 cursor-pointer shadow-[0_5px_14px_#6d32c944] hover:bg-[#5c26b3] transition"
            >
              জন্মদিনের উপহার বানান
            </button>
          </div>
        </div>
      </section>

      {/* Payment Help Card */}
      <section className="py-12">
        <div className="max-w-[1040px] mx-auto px-4">
          <div className="bg-white p-4 shadow-[0_6px_16px_#0001] text-[0.85rem] max-w-[560px] mx-auto space-y-1.5">
            <h3 className="text-base font-bold">টাকা দিয়েছেন, লিংক পাননি?</h3>
            <p>আবার পেমেন্ট করবেন না। ট্রানজ্যাকশন আইডি আমাদের পাঠান।</p>
            <p>
              <b>WhatsApp:</b> 01799615706
              <br />
              <b>ইমেইল:</b> wakilzzman@gmail.com
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1b1430] text-[#cfc7e6] py-9 text-[0.85rem]">
        <div className="max-w-[1040px] mx-auto px-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-5">
          <div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[1.5rem] text-[#ffb32c] cursor-pointer"
              style={{ fontFamily: "'Galada', cursive" }}
            >
              My Projects
            </button>
            <p>ফোনেই বানান, এক লিংকে পাঠান।</p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-1">উপহার</h4>
            <p>
              {OCCASIONS.map((occ, idx) => (
                <React.Fragment key={occ.name}>
                  {occ.name}
                  {idx < OCCASIONS.length - 1 && <br />}
                </React.Fragment>
              ))}
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-1">সাহায্য</h4>
            <p>
              01799615706
              <br />
              wakilzzman@gmail.com
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="text-[#ffb32c] hover:underline cursor-pointer"
              >
                My Portfolio
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Gift Maker / Preview Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1b1430cc] flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white text-[#231b3a] rounded-[14px] p-[22px] w-[min(420px,92vw)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!isPreviewMode ? (
              <form onSubmit={handleGiftSubmit}>
                <h2 className="text-2xl mb-1" style={{ fontFamily: "'Tiro Bangla', serif" }}>
                  উপহার সাজান
                </h2>

                <label className="text-[0.8rem] text-[#6f6885] block mt-3.5">উপলক্ষ</label>
                <input
                  value={selectedOccasion}
                  readOnly
                  className="w-full border-0 border-b-2 border-[#d9ccf5] bg-transparent py-1.5 text-[#231b3a]"
                />

                <label className="text-[0.8rem] text-[#6f6885] block mt-3.5">তার নাম</label>
                <input
                  required
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  className="w-full border-0 border-b-2 border-[#d9ccf5] focus:border-[#6d32c9] focus:outline-none bg-transparent py-1.5 text-[#231b3a]"
                />

                <label className="text-[0.8rem] text-[#6f6885] block mt-3.5">আপনার নাম</label>
                <input
                  required
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="w-full border-0 border-b-2 border-[#d9ccf5] focus:border-[#6d32c9] focus:outline-none bg-transparent py-1.5 text-[#231b3a]"
                />

                <label className="text-[0.8rem] text-[#6f6885] block mt-3.5">চিঠি</label>
                <textarea
                  rows={3}
                  required
                  value={letterText}
                  onChange={(e) => setLetterText(e.target.value)}
                  className="w-full border-0 border-b-2 border-[#d9ccf5] focus:border-[#6d32c9] focus:outline-none bg-transparent py-1.5 text-[#231b3a]"
                />

                <label className="text-[0.8rem] text-[#6f6885] block mt-3.5">ছবি (ঐচ্ছিক)</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="w-full border-0 border-b-2 border-[#d9ccf5] bg-transparent py-1.5 text-[#231b3a] text-sm"
                />

                <div className="mt-4 flex gap-2">
                  <button
                    type="submit"
                    className="font-bold bg-[#6d32c9] text-white rounded-lg px-5 py-2.5 cursor-pointer shadow-[0_5px_14px_#6d32c944]"
                  >
                    প্রিভিউ দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="font-bold bg-white text-[#231b3a] rounded-lg px-5 py-2.5 cursor-pointer shadow-[0_3px_10px_#0001]"
                  >
                    বন্ধ
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center">
                <h2 className="text-2xl" style={{ fontFamily: "'Tiro Bangla', serif" }}>
                  🎉 {toName}
                </h2>
                {previewImgUrl && (
                  <img
                    src={previewImgUrl}
                    alt="উপহারের ছবি"
                    className="max-w-full max-h-[220px] mx-auto mt-3 rounded-lg object-contain"
                  />
                )}
                <pre className="whitespace-pre-wrap my-3.5 break-words" style={{ fontFamily: 'inherit' }}>
                  {letterText}
                </pre>
                <p>— {fromName}</p>
                <p className="text-[#6f6885] text-[0.8rem] my-3">এটা শুধু প্রিভিউ। পেমেন্ট ও লিংক এখনো যুক্ত হয়নি।</p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="font-bold bg-[#6d32c9] text-white rounded-lg px-5 py-2.5 cursor-pointer shadow-[0_5px_14px_#6d32c944]"
                >
                  বন্ধ
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Eid Coming Soon Modal */}
      {eidComingSoonOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1b1430cc] backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEidComingSoonOpen(false)}
        >
          <div
            className="bg-white text-[#231b3a] rounded-[20px] p-7 w-[min(380px,92vw)] shadow-2xl text-center border border-[#eee6fb]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-24 h-28 mx-auto mb-4 rounded-2xl overflow-hidden shadow-md border border-[#eee6fb]">
              <img
                src={eidCardImg}
                alt="Eid Gift"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="inline-block text-xs font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-[#f3edff] text-[#6d32c9] mb-2">
              Eid Gift
            </span>
            <h2 className="text-3xl font-extrabold text-[#231b3a] tracking-tight mb-2">Coming Soon...</h2>
            <p className="text-sm text-[#6f6885] mb-6">Our special Eid gift experience is coming soon. Stay tuned!</p>
            <button
              type="button"
              onClick={() => setEidComingSoonOpen(false)}
              className="w-full font-bold bg-[#6d32c9] text-white rounded-xl px-5 py-2.5 cursor-pointer shadow-[0_5px_14px_#6d32c944] hover:bg-[#5c26b3] transition"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}

      {/* Enlarged Customer Screenshot Modal */}
      {activeScreenshot && (
        <div
          className="fixed inset-0 z-50 bg-[#0b0718d9] backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveScreenshot(null)}
        >
          <div
            className="w-[min(390px,94vw)] rounded-[28px] overflow-hidden border-[6px] border-[#1b1430] bg-[#0b141a] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Phone Notch + App Bar */}
            <div
              className={`px-4 py-3 flex items-center justify-between border-b border-white/10 ${
                activeScreenshot.platform === 'WhatsApp' ? 'bg-[#1f2c34]' : 'bg-[#242526]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                  style={{ backgroundColor: activeScreenshot.avatarBg }}
                >
                  {activeScreenshot.initials}
                </span>
                <div>
                  <div className="text-sm font-bold leading-tight">{activeScreenshot.name}</div>
                  <div className="text-xs text-white/65">
                    {activeScreenshot.platform} · {activeScreenshot.city} · {activeScreenshot.occasion}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveScreenshot(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-lg flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Chat Screen Content */}
            <div
              className="p-4 space-y-3 text-sm leading-relaxed"
              style={{
                background:
                  activeScreenshot.platform === 'WhatsApp'
                    ? 'radial-gradient(#ffffff0c 1px, transparent 1px) 0 0 / 14px 14px, #0b141a'
                    : '#18191a',
              }}
            >
              <div className="text-center">
                <span className="inline-block text-[11px] bg-white/10 text-white/70 px-3 py-0.5 rounded-full">
                  Today · Verified Customer Review #{activeScreenshot.id}
                </span>
              </div>

              {activeScreenshot.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.from === 'us' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`relative rounded-2xl px-3.5 py-2.5 max-w-[88%] ${
                      m.from === 'us'
                        ? activeScreenshot.platform === 'WhatsApp'
                          ? 'bg-[#005c4b] text-white rounded-tr-xs'
                          : 'bg-[#6d32c9] text-white rounded-tr-xs'
                        : activeScreenshot.platform === 'WhatsApp'
                          ? 'bg-[#202c33] text-[#e9edef] rounded-tl-xs'
                          : 'bg-[#303030] text-[#e4e6eb] rounded-tl-xs'
                    }`}
                  >
                    <p>{m.text}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-white/60">
                      <span>{activeScreenshot.time}</span>
                      {m.from === 'us' && <span className="text-sky-400">✓✓</span>}
                    </div>
                    {m.reaction && (
                      <span className="absolute -bottom-2.5 left-3 bg-[#232f37] border border-white/15 rounded-full px-2 py-0.5 text-xs shadow">
                        {m.reaction}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#151226] border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-xs text-white/70">★★★★★ Verified Happy Customer</span>
              <button
                type="button"
                onClick={() => setActiveScreenshot(null)}
                className="text-xs font-bold bg-[#6d32c9] text-white px-4 py-1.5 rounded-lg cursor-pointer hover:bg-[#5c26b3]"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
