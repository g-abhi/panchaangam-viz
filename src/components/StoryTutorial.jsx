import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const SLIDE_DURATION_MS = 5500;
const TICK_MS = 50;

const STORY_SLIDES = {
    en: [
        {
            id: 'welcome',
            badge: 'Welcome',
            title: 'Your Live 3D Panchaangam',
            body: 'Watch the Sun, Moon, planets, and all 27 Nakshatras move together using high-precision Swiss Ephemeris astronomy.',
            cta: null,
        },
        {
            id: 'orbit',
            badge: '3D Controls',
            title: 'Orbit, Zoom & Focus',
            body: 'Drag to rotate the sky, scroll or pinch to zoom, and click the Sun, Earth, Moon, Rahu, Ketu, or any planet to follow it.',
            cta: null,
        },
        {
            id: 'time',
            badge: 'Time & Place',
            title: 'Travel Anywhere & Anytime',
            body: 'Adjust the simulation speed, pause, jump to any date (1900–2100), or pick your city for local Sunrise, Sunset, and Lagnam.',
            cta: null,
        },
        {
            id: 'split',
            badge: 'Workspace',
            title: 'Drag to Resize in Tandem',
            body: 'Slide the divider bar between the 3D sky and the Panchaangam panel — both adjust smoothly. Double-click to reset or collapse for full screen.',
            cta: null,
        },
        {
            id: 'learn',
            badge: 'Explore More',
            title: 'At a Glance, Fun Facts & Telugu',
            body: 'Switch tabs to learn the 5 limbs of Panchaangam, discover cosmic stories like star-named months, or toggle EN / తె anytime.',
            cta: 'Start Exploring',
        },
    ],
    te: [
        {
            id: 'welcome',
            badge: 'స్వాగతం',
            title: 'మీ లైవ్ 3D పంచాంగం',
            body: 'అత్యంత ఖచ్చితమైన స్విస్ ఎఫెమెరిస్ గణనలతో సూర్యుడు, చంద్రుడు, గ్రహాలు మరియు 27 నక్షత్రాల కదలికను 3Dలో చూడండి.',
            cta: null,
        },
        {
            id: 'orbit',
            badge: '3D నియంత్రణలు',
            title: 'తిప్పండి, జూమ్ & ఫోకస్ చేయండి',
            body: 'ఆకాశాన్ని తిప్పడానికి డ్రాగ్ చేయండి, జూమ్ చేయండి. సూర్యుడు, భూమి, చంద్రుడు, రాహు, కేతు లేదా ఏ గ్రహాన్నైనా క్లిక్ చేసి ఫోకస్ చేయండి.',
            cta: null,
        },
        {
            id: 'time',
            badge: 'సమయం & ప్రదేశం',
            title: 'ఏ తేదీకైనా, ఏ ఊరికైనా వెళ్లండి',
            body: 'వేగాన్ని మార్చండి, ఆపండి, 1900–2100 మధ్య ఏ తేదీనైనా ఎంచుకోండి. మీ నగరానికి తగిన సూర్యోదయం, సూర్యాస్తమయం, లగ్నం చూడండి.',
            cta: null,
        },
        {
            id: 'split',
            badge: 'లేఅవుట్',
            title: 'బార్ డ్రాగ్ చేసి సైజ్ మార్చండి',
            body: '3D ఆకాశం మరియు పంచాంగం ప్యానెల్ మధ్య ఉన్న బార్‌ను లాగండి — రెండూ ఒకేసారి సర్దుబాటు అవుతాయి. రీసెట్ చేయడానికి డబుల్ క్లిక్ చేయండి.',
            cta: null,
        },
        {
            id: 'learn',
            badge: 'మరింత తెలుసుకోండి',
            title: 'సంక్షిప్తంగా, విశేషాలు & తెలుగు',
            body: 'పంచాంగం 5 అంగాలను మరియు నక్షత్ర మాసాల వంటి ఆసక్తికర విషయాలను ట్యాబ్‌లలో చూడండి. ఎప్పుడైనా EN / తె మార్చుకోవచ్చు.',
            cta: 'ప్రారంభించండి',
        },
    ],
};

function SlideArt({ id }) {
    switch (id) {
        case 'welcome':
            return (
                <svg viewBox="0 0 260 150" className="w-full h-36 sm:h-40" aria-hidden="true">
                    <defs>
                        <radialGradient id="st-sun" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#fde047" />
                            <stop offset="55%" stopColor="#f59e0b" />
                            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <ellipse cx="130" cy="78" rx="108" ry="44" fill="none" stroke="rgba(250,204,21,0.18)" strokeWidth="1" strokeDasharray="3 5" />
                    <ellipse cx="130" cy="78" rx="76" ry="30" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                    <ellipse cx="130" cy="78" rx="46" ry="18" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                    <circle cx="130" cy="78" r="28" fill="url(#st-sun)" opacity="0.4" />
                    <circle cx="130" cy="78" r="14" fill="#fbbf24" />
                    <circle cx="198" cy="64" r="6" fill="#38bdf8" />
                    <circle cx="209" cy="56" r="2.2" fill="#e2e8f0" />
                    <circle cx="84" cy="78" r="3.5" fill="#fb7185" />
                    <circle cx="62" cy="112" r="8" fill="#d97706" opacity="0.85" />
                    <circle cx="44" cy="36" r="1.5" fill="#fff" opacity="0.7" />
                    <circle cx="218" cy="28" r="1.5" fill="#fff" opacity="0.6" />
                    <circle cx="232" cy="104" r="1.2" fill="#fde047" opacity="0.8" />
                    <circle cx="30" cy="86" r="1.2" fill="#fff" opacity="0.5" />
                </svg>
            );
        case 'orbit':
            return (
                <svg viewBox="0 0 260 150" className="w-full h-36 sm:h-40" aria-hidden="true">
                    <ellipse cx="130" cy="76" rx="88" ry="34" fill="none" stroke="rgba(250,204,21,0.32)" strokeWidth="1.2" />
                    <ellipse cx="130" cy="76" rx="40" ry="62" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" transform="rotate(-24 130 76)" />
                    <circle cx="130" cy="76" r="22" fill="rgba(56,189,248,0.14)" stroke="rgba(56,189,248,0.65)" strokeWidth="1.5" />
                    <circle cx="130" cy="76" r="10" fill="#38bdf8" />
                    <circle cx="164" cy="52" r="3.5" fill="#e2e8f0" />
                    <path d="M98 46 L112 56" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />
                    <circle cx="94" cy="43" r="3" fill="none" stroke="#fde047" strokeWidth="1.5" />
                    <path d="M62 118 C82 128, 108 132, 134 131" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M128 126 L136 131 L128 136" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="108" y="14" width="44" height="16" rx="8" fill="rgba(250,204,21,0.18)" stroke="rgba(250,204,21,0.5)" />
                    <text x="130" y="25" textAnchor="middle" fill="#fde047" fontSize="8" fontWeight="700" letterSpacing="1.2">EARTH</text>
                </svg>
            );
        case 'time':
            return (
                <svg viewBox="0 0 260 150" className="w-full h-36 sm:h-40" aria-hidden="true">
                    <rect x="34" y="42" width="192" height="66" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" />
                    <line x1="56" y1="74" x2="148" y2="74" stroke="rgba(255,255,255,0.15)" strokeWidth="4" strokeLinecap="round" />
                    <line x1="56" y1="74" x2="108" y2="74" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="108" cy="74" r="7" fill="#0e1118" stroke="#facc15" strokeWidth="2.5" />
                    <rect x="164" y="61" width="22" height="26" rx="6" fill="rgba(250,204,21,0.15)" stroke="rgba(250,204,21,0.45)" />
                    <rect x="168" y="69" width="14" height="2" rx="1" fill="#fde047" />
                    <circle cx="172" cy="78" r="1.5" fill="#fde047" />
                    <circle cx="178" cy="78" r="1.5" fill="#fde047" />
                    <rect x="194" y="61" width="22" height="26" rx="6" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" />
                    <path d="M205 68 C201 68 199 71 199 74 C199 79 205 83 205 83 C205 83 211 79 211 74 C211 71 209 68 205 68 Z" fill="none" stroke="#fde047" strokeWidth="1.5" />
                    <circle cx="205" cy="74" r="1.8" fill="#fde047" />
                    <text x="56" y="58" fill="rgba(255,255,255,0.5)" fontSize="8" fontWeight="600" letterSpacing="1.2">SPEED</text>
                    <text x="56" y="95" fill="#facc15" fontSize="9" fontWeight="600">1900 — 2100 • ANY CITY</text>
                </svg>
            );
        case 'split':
            return (
                <svg viewBox="0 0 260 150" className="w-full h-36 sm:h-40" aria-hidden="true">
                    <rect x="30" y="24" width="200" height="102" rx="12" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.16)" />
                    <rect x="40" y="36" width="76" height="78" rx="8" fill="rgba(250,204,21,0.07)" stroke="rgba(250,204,21,0.2)" />
                    <line x1="50" y1="52" x2="96" y2="52" stroke="rgba(250,204,21,0.65)" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="50" y1="68" x2="84" y2="68" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinecap="round" />
                    <line x1="50" y1="84" x2="100" y2="84" stroke="rgba(250,204,21,0.5)" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="50" y1="100" x2="78" y2="100" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round" />
                    <rect x="124" y="24" width="6" height="102" fill="rgba(250,204,21,0.25)" />
                    <rect x="125.5" y="58" width="3" height="34" rx="1.5" fill="#fde047" />
                    <path d="M118 75 L112 75 M114 72 L111 75 L114 78" stroke="#fde047" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M136 75 L142 75 M140 72 L143 75 L140 78" stroke="#fde047" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <ellipse cx="182" cy="75" rx="34" ry="18" fill="none" stroke="rgba(255,255,255,0.2)" />
                    <circle cx="182" cy="75" r="9" fill="#fbbf24" />
                    <circle cx="206" cy="64" r="3" fill="#38bdf8" />
                </svg>
            );
        case 'learn':
        default:
            return (
                <svg viewBox="0 0 260 150" className="w-full h-36 sm:h-40" aria-hidden="true">
                    <rect x="30" y="34" width="200" height="24" rx="8" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" />
                    <rect x="33" y="37" width="62" height="18" rx="6" fill="rgba(250,204,21,0.18)" stroke="rgba(250,204,21,0.4)" />
                    <text x="64" y="49" textAnchor="middle" fill="#fde047" fontSize="6.5" fontWeight="700" letterSpacing="0.8">DETAILS</text>
                    <text x="130" y="49" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="6.5" fontWeight="600" letterSpacing="0.8">AT A GLANCE</text>
                    <text x="196" y="49" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="6.5" fontWeight="600" letterSpacing="0.8">FUN FACTS</text>
                    <rect x="30" y="70" width="94" height="48" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" />
                    <text x="42" y="88" fill="#facc15" fontSize="9" fontWeight="700">5 Limbs</text>
                    <text x="42" y="103" fill="rgba(255,255,255,0.5)" fontSize="7.5">Tithi · Nakshatra · Yoga</text>
                    <rect x="136" y="70" width="94" height="48" rx="10" fill="rgba(250,204,21,0.08)" stroke="rgba(250,204,21,0.28)" />
                    <text x="148" y="88" fill="#fde047" fontSize="9" fontWeight="700">EN / తె</text>
                    <text x="148" y="103" fill="rgba(255,255,255,0.6)" fontSize="7.5">Instant bilingual switch</text>
                </svg>
            );
    }
}

export default function StoryTutorial({ open, onClose, lang, onLangChange }) {
    const slides = STORY_SLIDES[lang] || STORY_SLIDES.en;
    const [index, setIndex] = useState(0);
    const [progress, setProgress] = useState(0); // 0..100
    const [isPaused, setIsPaused] = useState(false);
    const holdRef = useRef(false);

    useEffect(() => {
        if (open) {
            setIndex(0);
            setProgress(0);
            setIsPaused(false);
        }
    }, [open]);

    const goNext = useCallback(() => {
        setProgress(0);
        setIndex((prev) => {
            if (prev >= slides.length - 1) {
                onClose();
                return prev;
            }
            return prev + 1;
        });
    }, [slides.length, onClose]);

    const goPrev = useCallback(() => {
        setProgress(0);
        setIndex((prev) => Math.max(0, prev - 1));
    }, []);

    useEffect(() => {
        if (!open || isPaused) return;
        const step = (TICK_MS / SLIDE_DURATION_MS) * 100;
        const timer = window.setInterval(() => {
            if (holdRef.current) return;
            setProgress((prev) => {
                const next = prev + step;
                if (next >= 100) {
                    window.setTimeout(goNext, 0);
                    return 0;
                }
                return next;
            });
        }, TICK_MS);
        return () => window.clearInterval(timer);
    }, [open, isPaused, index, goNext]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'ArrowRight') {
                goNext();
            } else if (e.key === 'ArrowLeft') {
                goPrev();
            } else if (e.key === ' ') {
                e.preventDefault();
                setIsPaused((p) => !p);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, goNext, goPrev, onClose]);

    if (!open) return null;

    const current = slides[index] || slides[0];
    const isLast = index === slides.length - 1;

    const handleSurfaceClick = (e) => {
        if (e.target.closest('button')) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(rect.width, 1);
        if (relX < 0.3) {
            goPrev();
        } else {
            goNext();
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 select-none"
            role="dialog"
            aria-modal="true"
            aria-label="Panchaangam quick tour"
        >
            {/* Desktop prev/next buttons outside card */}
            <button
                onClick={goPrev}
                disabled={index === 0}
                aria-label="Previous slide"
                className="hidden sm:flex mr-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none border border-white/15 items-center justify-center text-white transition-all"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Story Card */}
            <div
                onClick={handleSurfaceClick}
                onPointerDown={() => { holdRef.current = true; }}
                onPointerUp={() => { holdRef.current = false; }}
                onPointerLeave={() => { holdRef.current = false; }}
                className="relative w-full max-w-[380px] rounded-[28px] border border-white/15 bg-gradient-to-b from-[#131724] via-[#0c0f18] to-[#080a10] shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col cursor-pointer"
                style={{ minHeight: '500px' }}
            >
                {/* Segmented Progress Bars */}
                <div className="px-4 pt-4 pb-2 flex gap-1.5 z-10">
                    {slides.map((s, i) => {
                        const width = i < index ? 100 : i === index ? progress : 0;
                        return (
                            <div key={s.id} className="h-[3px] flex-1 rounded-full bg-white/20 overflow-hidden">
                                <div
                                    className="h-full bg-yellow-400 rounded-full transition-[width] duration-75 ease-linear"
                                    style={{ width: `${width}%` }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Story Header */}
                <div className="px-4 py-2 flex items-center justify-between gap-2 z-10">
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-yellow-400/20 border border-yellow-400/50 flex items-center justify-center text-yellow-300 text-xs font-bold shrink-0">
                            ॐ
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-semibold text-white leading-tight truncate">Panchaangam</div>
                            <div className="text-[10px] text-white/45 leading-tight tabular-nums">
                                {index + 1} / {slides.length}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        {onLangChange && (
                            <div className="flex bg-white/10 rounded-lg p-0.5 border border-white/10">
                                <button
                                    onClick={() => onLangChange('en')}
                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${lang === 'en' ? 'bg-yellow-400 text-black' : 'text-white/60 hover:text-white'}`}
                                >
                                    EN
                                </button>
                                <button
                                    onClick={() => onLangChange('te')}
                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${lang === 'te' ? 'bg-yellow-400 text-black' : 'text-white/60 hover:text-white'}`}
                                >
                                    తె
                                </button>
                            </div>
                        )}
                        <button
                            onClick={() => setIsPaused((p) => !p)}
                            aria-label={isPaused ? 'Resume tour' : 'Pause tour'}
                            className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        </button>
                        <button
                            onClick={onClose}
                            aria-label="Close tour"
                            className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Slide Illustration */}
                <div className="px-5 pt-6 pb-2 flex items-center justify-center">
                    <div className="w-full rounded-2xl bg-black/35 border border-white/[0.07] py-4 px-2 flex items-center justify-center">
                        <SlideArt id={current.id} />
                    </div>
                </div>

                {/* Slide Content */}
                <div className="flex-1 px-6 pt-5 pb-6 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                            {current.badge}
                        </span>
                        <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-white leading-snug">
                            {current.title}
                        </h2>
                        <p className="text-sm text-white/70 leading-relaxed">
                            {current.body}
                        </p>
                    </div>

                    {/* Footer Action */}
                    <div className="flex items-center justify-between gap-3 pt-2">
                        {isLast ? (
                            <button
                                onClick={onClose}
                                className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-sm font-bold tracking-wide transition-colors shadow-[0_0_24px_rgba(250,204,21,0.35)]"
                            >
                                {current.cta || 'Start Exploring'}
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={onClose}
                                    className="text-xs font-medium text-white/45 hover:text-white/80 transition-colors"
                                >
                                    {lang === 'te' ? 'దాటవేయండి' : 'Skip'}
                                </button>
                                <button
                                    onClick={goNext}
                                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-yellow-400 hover:text-black border border-white/15 text-xs font-semibold text-white transition-all flex items-center gap-1"
                                >
                                    <span>{lang === 'te' ? 'తదుపరి' : 'Next'}</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Desktop next button outside card */}
            <button
                onClick={goNext}
                aria-label={isLast ? 'Finish tour' : 'Next slide'}
                className="hidden sm:flex ml-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center text-white transition-all"
            >
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
    );
}
