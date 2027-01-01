// Animated drawings for the quick tour. They use the same colors as the 3D view.
import { useEffect, useState } from 'react';
import { CalendarDays, Link2, MapPin, Pause, RotateCcw } from 'lucide-react';
import { NAKSHATRAS, RASIS } from '@/data/calendarNames';
import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '@/data/constellations';
import { starPosition, starSize, starsOfTarget, symbolLines } from '@/lib/sky';
import { MOVE_SECONDS } from './tourSteps';

const GOLD = '#e3a857';
const BLUE = '#86b9d6';
const WEDGE = '#facc15';
const INK = '#ece4d6';
const FAINT = 'rgba(236,228,214,0.28)';

/** Seconds since the page opened, or always `still` for readers who prefer less motion. */
const useSeconds = (still) => {
    const [seconds, setSeconds] = useState(still);
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const start = performance.now();
        let frame;
        const tick = (now) => {
            setSeconds(Math.max(0, now - start) / 1000);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);
    return seconds;
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));
/** 0 before `from`, 1 after `to`, smooth in between. */
const ease = (x, from, to) => {
    const t = clamp01((x - from) / (to - from));
    return t * t * (3 - 2 * t);
};

const polar = (cx, cy, r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
};

const Sky = ({ children }) => (
    <svg viewBox="0 0 360 170" className="h-full w-full" fontFamily="Lora, 'Noto Serif Telugu', serif">
        {children}
    </svg>
);

const Label = ({ x, y, color = INK, anchor = 'middle', children }) => (
    <text x={x} y={y} fill={color} fontSize="12" textAnchor={anchor} stroke="#000" strokeWidth="3" paintOrder="stroke">{children}</text>
);

const Pointer = ({ x, y }) => (
    <path d="M0 0 L0 15 L4 11.5 L6.8 17.5 L9.4 16.3 L6.7 10.6 L11.5 10.3 Z" transform={`translate(${x} ${y})`} fill={INK} stroke="#000" strokeWidth="0.8" />
);

/** Orbits seen from the north, so everything turns counterclockwise. The periods keep their real ratios. */
const YEAR_SECONDS = 48;
const Welcome = ({ ui }) => {
    const years = useSeconds(4) / YEAR_SECONDS;
    const onOrbit = (rx, period, startDeg) => {
        const a = (startDeg * Math.PI) / 180 + (years / period) * 2 * Math.PI;
        return [180 + rx * Math.cos(a), 84 - rx * 0.42 * Math.sin(a)];
    };
    const [venusX, venusY] = onOrbit(66, 0.615, 200);
    const [earthX, earthY] = onOrbit(112, 1, 15);
    const [marsX, marsY] = onOrbit(160, 1.881, 165);
    const [moonX, moonY] = polar(earthX, earthY, 18, 40 + (years / 0.0748) * 360);
    return (
        <Sky>
            {[66, 112, 160].map((rx) => <ellipse key={rx} cx="180" cy="84" rx={rx} ry={rx * 0.42} fill="none" stroke={FAINT} />)}
            <circle cx="180" cy="84" r="15" fill={GOLD} />
            <Label x={180} y={64} color={GOLD}>{ui.sun}</Label>
            <circle cx={venusX} cy={venusY} r="5" fill="#c9b08a" />
            <circle cx={marsX} cy={marsY} r="4.5" fill="#b9694a" />
            <circle cx={earthX} cy={earthY} r="18" fill="none" stroke={FAINT} />
            <circle cx={earthX} cy={earthY} r="8" fill="#5b8fc0" />
            <circle cx={moonX} cy={moonY} r="3.2" fill={INK} />
            <Label x={earthX} y={earthY + (earthY < 84 ? -23 : 31)}>{ui.earth}</Label>
        </Sky>
    );
};

// Magha and Leo from the real star data, laid flat: longitude grows to the left, latitude upward.
const LEO = 'RASI_4';
const MAGHA = 'NAK_9';
const REGULUS = 'alLeo';
const flat = ([x, y, z]) => [(-Math.atan2(-z, x) * 180) / Math.PI, (-Math.asin(y) * 180) / Math.PI];
const drawing = (() => {
    const outlines = [LEO, MAGHA].map((target) => symbolLines(target, 1).map((line) => line.map(flat)));
    const all = outlines.flat(2);
    const [xs, ys] = [0, 1].map((axis) => all.map((point) => point[axis]));
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const scale = Math.min(222 / (Math.max(...xs) - left), 138 / (Math.max(...ys) - top));
    const marginTop = (170 - (Math.max(...ys) - top) * scale) / 2;
    const place = ([x, y]) => [16 + (x - left) * scale, marginTop + (y - top) * scale].map((v) => Number(v.toFixed(1)));
    const star = (id) => place(flat(starPosition(id, 1)));
    const path = (lines) => lines.map((line) => `M${line.map((point) => point.join(' ')).join('L')}`).join('');
    return {
        leo: path(outlines[0].map((line) => line.map(place))),
        magha: path(outlines[1].map((line) => line.map(place))),
        leoLines: path(figureLines(SKY_FIGURES.find(({ rasi }) => rasi === 4)).map((chain) => chain.map(star))),
        maghaLines: path(NAKSHATRA_FIGURES[NAKSHATRAS.en[9]].lines.map((chain) => chain.map(star))),
        stars: starsOfTarget(LEO).map((id) => ({ id, at: star(id), r: starSize(id) * 0.42 })),
        regulus: star(REGULUS),
    };
})();

/** A star is clicked twice: first its Nakshatra's shape appears, then its Rashi's. */
const CLICKS = [1, 6];
const Move = ({ lang }) => {
    const t = useSeconds(8) % MOVE_SECONDS;
    const end = 1 - ease(t, MOVE_SECONDS - 0.5, MOVE_SECONDS);
    const first = ease(t, 1.2, 1.7) * (1 - ease(t, 6, 6.4));
    const second = ease(t, 6.2, 6.7) * end;
    const sinceClick = Math.min(...CLICKS.map((at) => (t < at ? Infinity : (t - at) / 0.65)));
    const [x, y] = drawing.regulus;
    const cardTitle = (text, color, opacity) => (
        <text x="268" y="56" fontSize="12" fontWeight="700" fill={color} opacity={opacity}>{text}</text>
    );
    return (
        <Sky>
            <path d={drawing.leoLines} fill="none" stroke={FAINT} />
            <g fill="none" strokeLinejoin="round" strokeLinecap="round">
                <g opacity={first}>
                    <path d={drawing.magha} stroke="#d9eefc" strokeWidth="1.2" />
                    <path d={drawing.maghaLines} stroke={BLUE} strokeWidth="1.8" />
                </g>
                <g opacity={second}>
                    <path d={drawing.leo} stroke="#f6dfb0" strokeWidth="1.2" />
                    <path d={drawing.leoLines} stroke={GOLD} strokeWidth="1.8" />
                </g>
            </g>
            {drawing.stars.map(({ id, at, r }) => <circle key={id} cx={at[0]} cy={at[1]} r={r} fill="#ffe9a8" />)}

            <rect x="258" y="34" width="86" height="100" rx="4" fill="#211c17" stroke={FAINT} />
            {cardTitle(NAKSHATRAS[lang][9], BLUE, first)}
            {cardTitle(RASIS[lang][4], GOLD, second)}
            {[68, 80, 92, 104].map((top, i) => <rect key={top} x="268" y={top} width={[62, 52, 58, 38][i]} height="3.5" rx="1.5" fill={FAINT} />)}
            <rect x="268" y="116" width="66" height="9" rx="2" fill={GOLD} opacity="0.8" />

            {sinceClick < 1 && <circle cx={x} cy={y} r={3 + 14 * sinceClick} fill="none" stroke={INK} strokeWidth="1.6" opacity={1 - sinceClick} />}
            <Pointer x={x + 1} y={y + 1} />
        </Sky>
    );
};

/** One day passes per second: the Moon moves about 13° a day, the Sun about 1°. */
const Read = ({ ui }) => {
    const days = 1 + Math.min(useSeconds(4) % 11.5, 10.5);
    const sun = 18 + days * 0.986;
    const moon = sun + days * 12.19;
    const [cx, cy] = [180, 168];
    const arc = (r, a, b) => {
        const [x1, y1] = polar(cx, cy, r, a);
        const [x2, y2] = polar(cx, cy, r, b);
        return `M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`;
    };
    const division = (deg, span, start) => {
        const from = start + Math.floor((deg - start) / span) * span;
        return [from + 0.6, from + span - 0.6];
    };
    const at = (r, deg) => polar(cx, cy, r, deg);
    const [[wx, wy], [vx, vy]] = [at(52, sun), at(52, moon)];
    const [[sx, sy], [mx, my]] = [at(96, sun), at(64, moon)];
    const [[bx, by], [nx, ny]] = [at(152, sun), at(128, moon)];
    const [lx, ly] = at(86, moon);
    return (
        <Sky>
            <path d={arc(152, 4, 176)} fill="none" stroke={GOLD} strokeWidth="9" opacity="0.28" />
            <path d={arc(152, ...division(sun, 30, 14))} fill="none" stroke={GOLD} strokeWidth="9" />
            <path d={arc(128, 4, 176)} fill="none" stroke={BLUE} strokeWidth="9" opacity="0.28" />
            <path d={arc(128, ...division(moon, 360 / 27, 0))} fill="none" stroke={BLUE} strokeWidth="9" />
            <path d={`M${cx} ${cy} L${wx} ${wy} A52 52 0 0 0 ${vx} ${vy} Z`} fill={WEDGE} opacity="0.4" />
            <line x1={cx} y1={cy} x2={bx} y2={by} stroke={GOLD} strokeWidth="1.8" />
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={BLUE} strokeWidth="1.8" />
            <circle cx={sx} cy={sy} r="9" fill={GOLD} />
            <circle cx={mx} cy={my} r="5" fill={INK} />
            <circle cx={cx} cy={cy} r="11" fill="#5b8fc0" />
            <Label x={sx + 2} y={sy + 21} color={GOLD}>{ui.sun}</Label>
            <Label x={lx} y={ly + 4} color={BLUE}>{ui.moon}</Label>
            <Label x={14} y={24} color={WEDGE} anchor="start">{ui.tithi} {Math.floor((days * 12.19) / 12) + 1}</Label>
        </Sky>
    );
};

/** The Moon crosses Earth's shadow and turns red inside it. */
const Eclipse = ({ ui }) => {
    const angle = -32 + 64 * ((useSeconds(4) % 8) / 8);
    const [moonX, moonY] = polar(190, 85, 100, angle);
    const inShadow = clamp01((14 - Math.abs(moonY - 85)) / 14);
    return (
        <Sky>
            <path d="M62 56 L62 114 L190 98 L190 72 Z" fill={GOLD} opacity="0.12" />
            <path d="M190 70 L310 76 L310 94 L190 100 Z" fill="#ef4444" opacity="0.28" />
            <path d={`M${polar(190, 85, 100, -36).join(' ')} A100 100 0 0 0 ${polar(190, 85, 100, 36).join(' ')}`} fill="none" stroke={FAINT} />
            <circle cx="62" cy="85" r="30" fill={GOLD} />
            <circle cx="190" cy="85" r="15" fill="#5b8fc0" />
            <circle cx={moonX} cy={moonY} r="7" fill={INK} />
            <circle cx={moonX} cy={moonY} r="7" fill="#b4533c" opacity={inShadow} />
            <Label x={62} y={133} color={GOLD}>{ui.sun}</Label>
            <Label x={190} y={133}>{ui.earth}</Label>
            <Label x={moonX + 13} y={moonY + 4} anchor="start" color={inShadow > 0.5 ? '#e08a70' : INK}>{ui.moon}</Label>
            <Label x={180} y={24}>{ui.lunarEclipse}</Label>
        </Sky>
    );
};

// Small copies of the real controls, drawn on paper like the panel.
const Paper = ({ children }) => (
    <div className="flex h-full w-full items-center justify-center bg-background px-6">
        <div className="w-full max-w-[310px]">{children}</div>
    </div>
);

/** The slider swings both ways and the date follows it. */
const Time = ({ ui, lang }) => {
    const phase = (useSeconds(1.5) * 2 * Math.PI) / 9;
    const date = new Date(Date.UTC(2027, 0, 14 + Math.round(45 * (1 - Math.cos(phase)))));
    return (
        <Paper>
            <div className="text-center text-[15px] font-semibold tabular-nums">
                {date.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
            </div>
            <div className="mt-2 flex gap-1.5">
                <span className="flex h-9 flex-1 items-center justify-center gap-2 rounded bg-primary text-sm font-semibold text-primary-foreground">
                    <Pause className="h-4 w-4 fill-current" />{ui.pauseLabel}
                </span>
                {[CalendarDays, MapPin, Link2, RotateCcw].map((Icon, i) => <span key={i} className="icon-button"><Icon className="h-4 w-4" /></span>)}
            </div>
            <div className="relative mt-5 h-1.5 rounded-full bg-secondary">
                <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-muted-foreground" />
                <div className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-card" style={{ left: `${50 + 34 * Math.sin(phase)}%` }} />
            </div>
            <div className="field-label mt-3 flex justify-between">
                <span>← {ui.reverse}</span><span>{ui.realTime}</span><span>{ui.forward} →</span>
            </div>
        </Paper>
    );
};

/** Pointing at a value lights up the matching part of the sky. */
const Limbs = ({ ui, lang }) => {
    const t = useSeconds(1) % 6;
    const toNakshatra = ease(t, 2.5, 3) * (1 - ease(t, 5.5, 6));
    const active = toNakshatra > 0.5 ? 'nakshatra' : 'tithi';
    const sample = lang === 'te'
        ? { tithi: 'శుక్ల పంచమి', nakshatra: 'రోహిణి' }
        : { tithi: 'Śukla Pañcamī', nakshatra: 'Rohiṇī' };
    const [cx, cy] = [20, 104];
    const at = (r, deg) => polar(cx, cy, r, deg).join(' ');
    return (
        <Paper>
            <div className="flex items-center gap-4">
                <div className="relative flex-1 space-y-1.5">
                    {['tithi', 'nakshatra'].map((key) => (
                        <div key={key} className={`h-[52px] rounded px-2 py-1 transition-colors ${active === key ? 'bg-accent' : ''}`}>
                            <div className="field-label flex items-center gap-1.5">
                                {ui[key]}
                                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-[9px]">?</span>
                            </div>
                            <div className="text-[15px] font-semibold underline decoration-primary/40 underline-offset-2">{sample[key]}</div>
                        </div>
                    ))}
                    <svg viewBox="0 0 14 20" className="absolute right-3 h-5 w-3.5" style={{ top: `${28 + 58 * toNakshatra}px` }}><Pointer x={1} y={1} /></svg>
                </div>
                <svg viewBox="0 0 124 124" className="h-[116px] w-[116px] shrink-0 rounded bg-black">
                    <path d={`M${cx} ${cy} L${at(46, 8)} A46 46 0 0 0 ${at(46, 62)} Z`} fill={WEDGE} opacity={active === 'tithi' ? 0.75 : 0.2} />
                    <path d={`M${at(86, 2)} A86 86 0 0 0 ${at(86, 88)}`} fill="none" stroke={BLUE} strokeWidth="9" opacity="0.28" />
                    <path d={`M${at(86, 54)} A86 86 0 0 0 ${at(86, 70)}`} fill="none" stroke={BLUE} strokeWidth="9" opacity={active === 'nakshatra' ? 1 : 0.3} />
                    <path d={`M${cx} ${cy} L${at(88, 8)}`} stroke={GOLD} strokeWidth="1.8" />
                    <path d={`M${cx} ${cy} L${at(88, 62)}`} stroke={BLUE} strokeWidth="1.8" />
                    <circle cx={cx} cy={cy} r="8" fill="#5b8fc0" />
                </svg>
            </div>
        </Paper>
    );
};

const ART = { welcome: Welcome, move: Move, read: Read, time: Time, limbs: Limbs, more: Eclipse };

export default function TourArt({ id, ui, lang }) {
    const Art = ART[id];
    return <Art ui={ui} lang={lang} />;
}
