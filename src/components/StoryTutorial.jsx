import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const SLIDE_DURATION_MS = 5500;
const TICK_MS = 50;

const STORY_SLIDES = {
    en: [
        {
            id: 'welcome',
            badge: 'Welcome',
            title: 'Your Live 3D Panchaangam',
            body: 'An astronomy visualization tool to understand the Vedic calendar. Watch the Sun, Moon, planets, and stars move in real time.',
            cta: null,
        },
        {
            id: 'orbit',
            badge: '3D Controls',
            title: 'Explore the Cosmos',
            body: 'Drag to look around, scroll or pinch to zoom, and tap any planetary body (graha), Rasi, or Nakshatra to follow it and view details.',
            cta: null,
        },
        {
            id: 'time',
            badge: 'Time & Place',
            title: 'Explore Any Date or City',
            body: 'Speed up time, pause, pick any date (1800–2399), or search your city for local sunrise, sunset, and daily timings.',
            cta: null,
        },
        {
            id: 'eclipses',
            badge: 'Eclipses',
            title: 'Catch Solar & Lunar Eclipses',
            body: 'We automatically show partial or total (complete) solar and lunar eclipses based on your selected location and time. A live alert pill appears above the 3D view, and the details card shows magnitude, obscuration, and local contact timings.',
            cta: null,
        },
        {
            id: 'split',
            badge: 'Workspace',
            title: 'Resize Both Views Together',
            body: 'Drag the bar between the 3D view and the details panel to adjust both sizes smoothly. Double-click to reset.',
            cta: null,
        },
        {
            id: 'learn',
            badge: 'Explore More',
            title: 'Guides, Stories & Telugu',
            body: 'Open the tabs to understand the cosmos, read fun facts, or switch between English and Telugu anytime.',
            cta: 'Start Exploring',
        },
    ],
    te: [
        {
            id: 'welcome',
            badge: 'స్వాగతం',
            title: 'మీ లైవ్ 3D పంచాంగం',
            body: 'వేద క్యాలెండర్‌ను సులభంగా అర్థం చేసుకోవడానికి రూపొందించిన ఖగోళ దృశ్యమాన సాధనం. సూర్యుడు, చంద్రుడు, గ్రహాలు మరియు నక్షత్రాల కదలికను లైవ్‌లో చూడండి.',
            cta: null,
        },
        {
            id: 'orbit',
            badge: '3D నియంత్రణలు',
            title: 'విశ్వాన్ని తిప్పి చూడండి',
            body: 'చుట్టూ చూడటానికి డ్రాగ్ చేయండి, జూమ్ చేయండి. ఏదైనా గ్రహం (planetary body), రాశి లేదా నక్షత్రాన్ని క్లిక్ చేసి దానిపై దృష్టి సారించి వివరాలు చూడండి.',
            cta: null,
        },
        {
            id: 'time',
            badge: 'సమయం & ప్రదేశం',
            title: 'ఏ తేదీనైనా, ఏ ఊరినైనా చూడండి',
            body: 'వేగాన్ని మార్చండి, ఆపండి, 1800–2399 మధ్య ఏ తేదీనైనా ఎంచుకోండి. మీ నగరానికి తగిన సూర్యోదయం, సూర్యాస్తమయం, రోజువారీ వివరాలు చూడండి.',
            cta: null,
        },
        {
            id: 'eclipses',
            badge: 'గ్రహణాలు',
            title: 'సూర్య & చంద్ర గ్రహణాలు చూడండి',
            body: 'మీరు ఎంచుకున్న స్థానం మరియు సమయం ఆధారంగా పాక్షిక లేదా సంపూర్ణ సూర్య/చంద్ర గ్రహణాలను స్వయంచాలకంగా చూపిస్తాము. 3D దృశ్యం పైన అలర్ట్ పిల్ కనిపిస్తుంది మరియు వివరాల కార్డ్‌లో తీవ్రత, ఆవరణ, స్థానిక సమయాలు తెలుస్తాయి.',
            cta: null,
        },
        {
            id: 'split',
            badge: 'లేఅవుట్',
            title: 'రెండు వైపులా సైజ్ మార్చండి',
            body: '3D దృశ్యం మరియు వివరాల ప్యానెల్ మధ్య ఉన్న బార్‌ను లాగండి — రెండూ ఒకేసారి సర్దుబాటు అవుతాయి. రీసెట్ చేయడానికి డబుల్ క్లిక్ చేయండి.',
            cta: null,
        },
        {
            id: 'learn',
            badge: 'మరింత తెలుసుకోండి',
            title: 'మార్గదర్శిని, విశేషాలు & తెలుగు',
            body: 'విశ్వాన్ని అర్థం చేసుకోండి, ఆసక్తికర విషయాలు చదవండి, లేదా ఎప్పుడైనా EN / తె మార్చుకోండి.',
            cta: 'ప్రారంభించండి',
        },
    ],
};

function SlideArt({ id, lang }) {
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
        case 'time': {
            const isTe = lang === 'te';
            return (
                <div className="w-full px-3 py-2" aria-hidden="true">
                    <div className="rounded-2xl border border-border/80 bg-card/80 p-3.5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex-1 space-y-2 min-w-0">
                                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                    {isTe ? 'వేగం' : 'Speed'}
                                </div>
                                <div className="relative h-1.5 rounded-full bg-secondary">
                                    <div className="h-full w-[58%] rounded-full bg-primary" />
                                    <div className="absolute top-1/2 left-[58%] -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-background border-2 border-primary shadow-[0_0_8px_rgba(245,184,30,0.45)]" />
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                                <div className="w-8 h-8 rounded-xl bg-accent/60 border border-primary/40 flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="3" />
                                        <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                                    </svg>
                                </div>
                                <div className="w-8 h-8 rounded-xl bg-secondary/70 border border-border/80 flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10z" />
                                        <circle cx="12" cy="11" r="2" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2.5 border-t border-border/70 flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-primary tabular-nums tracking-wide">
                                1800 – 2399 CE
                            </span>
                            <span className="text-muted-foreground font-medium">
                                {isTe ? 'ఏ నగరమైనా' : 'Any city worldwide'}
                            </span>
                        </div>
                    </div>
                </div>
            );
        }
        case 'eclipses': {
            const isTe = lang === 'te';
            return (
                <div className="w-full px-3 py-2 space-y-3" aria-hidden="true">
                    {/* Alignment Diagram: Sun — Earth — Blood Moon */}
                    <svg viewBox="0 0 260 66" className="w-full h-16">
                        <defs>
                            <radialGradient id="st-ecl-sun" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#fde047" />
                                <stop offset="60%" stopColor="#f59e0b" />
                                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                            </radialGradient>
                            <radialGradient id="st-ecl-moon" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#f87171" />
                                <stop offset="65%" stopColor="#991b1b" />
                                <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
                            </radialGradient>
                        </defs>
                        {/* Shadow cone behind Earth */}
                        <polygon points="130,22 232,12 232,54 130,44" fill="rgba(239,68,68,0.12)" />
                        <line x1="60" y1="33" x2="216" y2="33" stroke="rgba(255,255,255,0.22)" strokeWidth="1" strokeDasharray="3 4" />
                        <circle cx="46" cy="33" r="22" fill="url(#st-ecl-sun)" opacity="0.45" />
                        <circle cx="46" cy="33" r="11" fill="#fbbf24" />
                        <circle cx="130" cy="33" r="11" fill="#38bdf8" />
                        <circle cx="130" cy="33" r="11" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="1.5" />
                        <circle cx="206" cy="33" r="14" fill="url(#st-ecl-moon)" opacity="0.65" />
                        <circle cx="206" cy="33" r="7" fill="#dc2626" stroke="rgba(252,165,165,0.6)" strokeWidth="1" />
                    </svg>

                    {/* Preview of HUD Pill */}
                    <div className="flex justify-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#140709]/90 border border-red-500/45 text-red-200 shadow-[0_6px_20px_rgba(0,0,0,0.5)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.12em]">
                                {isTe ? 'చంద్ర గ్రహణం' : 'Lunar Eclipse'}
                            </span>
                            <span className="w-px h-2.5 bg-red-400/30" />
                            <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-red-300/90">
                                {isTe ? 'పాక్షిక' : 'Partial'}
                            </span>
                        </div>
                    </div>

                    {/* Preview of Metrics */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-red-500/25 bg-red-950/25 py-1.5 px-2.5 text-center">
                            <div className="text-[8.5px] uppercase tracking-[0.12em] text-white/45">
                                {isTe ? 'తీవ్రత' : 'Magnitude'}
                            </div>
                            <div className="text-xs font-bold text-white tabular-nums">0.3387</div>
                        </div>
                        <div className="rounded-xl border border-red-500/25 bg-red-950/25 py-1.5 px-2.5 text-center">
                            <div className="text-[8.5px] uppercase tracking-[0.12em] text-white/45">
                                {isTe ? 'ఆవరణ' : 'Obscuration'}
                            </div>
                            <div className="text-xs font-bold text-white tabular-nums">33.9%</div>
                        </div>
                    </div>
                </div>
            );
        }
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
        default: {
            const isTe = lang === 'te';
            return (
                <div className="w-full px-3 py-2 space-y-2.5" aria-hidden="true">
                    {/* Tab Preview */}
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-secondary/50 p-1 border border-border/80 text-center">
                        <div className="rounded-lg bg-accent border border-primary/40 px-1 py-1.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-primary flex items-center justify-center leading-tight">
                            {isTe ? 'పంచాంగం' : 'Panchaangam'}
                        </div>
                        <div className="rounded-lg px-1 py-1.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-muted-foreground flex items-center justify-center leading-tight">
                            {isTe ? 'ఒక్క చూపులో' : 'At a Glance'}
                        </div>
                        <div className="rounded-lg px-1 py-1.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-muted-foreground flex items-center justify-center leading-tight">
                            {isTe ? 'ఆసక్తికర విషయాలు' : 'Fun Facts'}
                        </div>
                    </div>

                    {/* Feature Cards Preview */}
                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl border border-border/80 bg-card/80 p-3 space-y-1 min-w-0">
                            <div className="text-xs font-semibold text-primary leading-snug">
                                {isTe ? 'మార్గదర్శిని' : 'Calendar Guide'}
                            </div>
                            <div className="text-[11px] text-muted-foreground leading-snug">
                                {isTe ? 'విశ్వాన్ని సులభంగా అర్థం చేసుకోండి' : 'Understand the cosmos'}
                            </div>
                        </div>
                        <div className="rounded-xl border border-primary/30 bg-accent/55 p-3 space-y-1 min-w-0">
                            <div className="text-xs font-semibold text-primary leading-snug">
                                EN / తె
                            </div>
                            <div className="text-[11px] text-foreground/70 leading-snug">
                                {isTe ? 'తక్షణ భాషా మార్పిడి' : 'Instant bilingual switch'}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05070e] p-4 select-none"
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
                className="relative w-full max-w-[380px] rounded-[28px] border border-border/90 bg-gradient-to-b from-card via-surface to-background shadow-[0_32px_100px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col cursor-pointer animate-panel-enter"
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
                <div className="px-5 pt-3 pb-1 flex items-center justify-center">
                    <div className="w-full min-h-[168px] rounded-2xl bg-black/35 border border-border/70 py-3 px-2 flex items-center justify-center">
                        <SlideArt id={current.id} lang={lang} />
                    </div>
                </div>

                {/* Slide Content */}
                <div className="flex-1 px-6 pt-5 pb-6 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                        <Badge variant="gold">
                            {current.badge}
                        </Badge>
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
