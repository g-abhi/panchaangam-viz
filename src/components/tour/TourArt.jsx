// Line drawings for the quick tour. They use the same colours as the 3D view.
import { CalendarDays, MapPin, Pause, RotateCcw } from 'lucide-react';
import { NAKSHATRAS, RASIS } from '@/data/calendarNames';
import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '@/data/constellations';
import { starPosition, starSize, starsOfTarget, symbolLines } from '@/lib/sky';

const GOLD = '#e3a857';
const BLUE = '#86b9d6';
const WEDGE = '#facc15';
const INK = '#ece4d6';
const FAINT = 'rgba(236,228,214,0.28)';

const polar = (cx, cy, r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
};

const Sky = ({ children }) => (
    <svg viewBox="0 0 360 170" className="h-full w-full" fontFamily="Lora, 'Noto Serif Telugu', serif">
        {[[24, 30], [70, 148], [118, 16], [250, 154], [300, 22], [338, 96], [18, 108], [212, 12]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill={INK} opacity="0.6" />
        ))}
        {children}
    </svg>
);

const Label = ({ x, y, color = INK, anchor = 'middle', children }) => (
    <text x={x} y={y} fill={color} fontSize="11" textAnchor={anchor}>{children}</text>
);

const Welcome = ({ ui }) => (
    <Sky>
        <ellipse cx="180" cy="86" rx="128" ry="52" fill="none" stroke={FAINT} />
        <ellipse cx="180" cy="86" rx="78" ry="31" fill="none" stroke={FAINT} />
        <circle cx="180" cy="86" r="15" fill={GOLD} />
        <Label x={180} y={119} color={GOLD}>{ui.sun}</Label>
        <circle cx="282" cy="56" r="8" fill="#5b8fc0" />
        <circle cx="282" cy="56" r="18" fill="none" stroke={FAINT} />
        <circle cx="297" cy="46" r="3.2" fill={INK} />
        <Label x={282} y={90}>{ui.earth}</Label>
        <Label x={306} y={38} anchor="start" color={BLUE}>{ui.moon}</Label>
        <circle cx="112" cy="101" r="4.5" fill="#c9b08a" />
        <circle cx="60" cy="68" r="6.5" fill="#b98a5e" />
    </Sky>
);

// Magha and Leo from the real star data, laid flat: longitude grows to the left, latitude upwards.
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
        maghaLines: path(NAKSHATRA_FIGURES.Magha.lines.map((chain) => chain.map(star))),
        stars: starsOfTarget(LEO).map((id) => ({ id, at: star(id), r: starSize(id) * 0.42 })),
        regulus: star(REGULUS),
    };
})();

/** A star is clicked twice: first its Nakshatra's shape appears, then its Rasi's. Timing is in index.css. */
const Move = ({ lang }) => {
    const [x, y] = drawing.regulus;
    const cardTitle = (text, color, className) => (
        <text x="268" y="56" fontSize="12" fontWeight="700" fill={color} className={className}>{text}</text>
    );
    return (
        <Sky>
            <path d={drawing.leoLines} fill="none" stroke={FAINT} />
            <g fill="none" strokeLinejoin="round" strokeLinecap="round">
                <g className="tour-first">
                    <path d={drawing.magha} stroke="#d9eefc" strokeWidth="1.2" />
                    <path d={drawing.maghaLines} stroke={BLUE} strokeWidth="1.8" />
                </g>
                <g className="tour-second">
                    <path d={drawing.leo} stroke="#f6dfb0" strokeWidth="1.2" />
                    <path d={drawing.leoLines} stroke={GOLD} strokeWidth="1.8" />
                </g>
            </g>
            {drawing.stars.map(({ id, at, r }) => <circle key={id} cx={at[0]} cy={at[1]} r={r} fill="#ffe9a8" />)}

            <rect x="258" y="34" width="86" height="100" rx="4" fill="#211c17" stroke={FAINT} />
            {cardTitle(NAKSHATRAS[lang][9], BLUE, 'tour-first')}
            {cardTitle(RASIS[lang][4], GOLD, 'tour-second')}
            {[68, 80, 92, 104].map((top, i) => <rect key={top} x="268" y={top} width={[62, 52, 58, 38][i]} height="3.5" rx="1.5" fill={FAINT} />)}
            <rect x="268" y="116" width="66" height="9" rx="2" fill={GOLD} opacity="0.8" />

            <circle cx={x} cy={y} r="11" fill="none" stroke={INK} strokeWidth="1.6" className="tour-tap" />
            <path d="M0 0 L0 15 L4 11.5 L6.8 17.5 L9.4 16.3 L6.7 10.6 L11.5 10.3 Z" transform={`translate(${x + 1} ${y + 1})`} fill={INK} stroke="#000" strokeWidth="0.8" />
        </Sky>
    );
};

const Read = ({ ui }) => {
    // Schematic: Earth at the centre, Sun beam at 25°, Moon beam at 85° (60° apart = 5 Tithis).
    const [cx, cy] = [180, 172];
    const SUN = 25;
    const MOON = 85;
    const arc = (r, a, b) => {
        const [x1, y1] = polar(cx, cy, r, a);
        const [x2, y2] = polar(cx, cy, r, b);
        return `M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`;
    };
    const [wx, wy] = polar(cx, cy, 52, SUN);
    const [vx, vy] = polar(cx, cy, 52, MOON);
    const [sx, sy] = polar(cx, cy, 96, SUN);
    const [mx, my] = polar(cx, cy, 64, MOON);
    const beamEnd = (deg, r) => polar(cx, cy, r, deg);
    const [bx, by] = beamEnd(SUN, 156);
    const [nx, ny] = beamEnd(MOON, 132);
    return (
        <Sky>
            <path d={arc(156, 4, 176)} fill="none" stroke={GOLD} strokeWidth="9" opacity="0.28" />
            <path d={arc(156, 14, 44)} fill="none" stroke={GOLD} strokeWidth="9" />
            <path d={arc(132, 4, 176)} fill="none" stroke={BLUE} strokeWidth="9" opacity="0.28" />
            <path d={arc(132, 80, 93.3)} fill="none" stroke={BLUE} strokeWidth="9" />
            <path d={`M${cx} ${cy} L${wx} ${wy} A52 52 0 0 0 ${vx} ${vy} Z`} fill={WEDGE} opacity="0.4" />
            <line x1={cx} y1={cy} x2={bx} y2={by} stroke={GOLD} strokeWidth="1.8" />
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={BLUE} strokeWidth="1.8" />
            <circle cx={sx} cy={sy} r="9" fill={GOLD} />
            <circle cx={mx} cy={my} r="5" fill={INK} />
            <circle cx={cx} cy={cy} r="11" fill="#5b8fc0" />
            <Label x={sx + 2} y={sy + 22} color={GOLD}>{ui.sun}</Label>
            <Label x={mx - 12} y={my + 4} anchor="end" color={BLUE}>{ui.moon}</Label>
            <Label x={232} y={118} color={WEDGE}>{ui.tithi}</Label>
        </Sky>
    );
};

const Eclipse = ({ ui }) => (
    <Sky>
        <path d="M62 56 L62 114 L190 98 L190 72 Z" fill={GOLD} opacity="0.12" />
        <path d="M190 70 L310 78 L310 92 L190 100 Z" fill="#ef4444" opacity="0.28" />
        <circle cx="62" cy="85" r="30" fill={GOLD} />
        <circle cx="190" cy="85" r="15" fill="#5b8fc0" />
        <circle cx="290" cy="85" r="7" fill="#b4533c" />
        <Label x={62} y={133} color={GOLD}>{ui.sun}</Label>
        <Label x={190} y={133}>{ui.earth}</Label>
        <Label x={290} y={133} color="#e08a70">{ui.moon}</Label>
        <Label x={180} y={28}>{ui.lunarEclipse}</Label>
    </Sky>
);

// Small copies of the real controls, drawn on paper like the panel.
const Paper = ({ children }) => (
    <div className="flex h-full w-full items-center justify-center bg-background px-6">
        <div className="w-full max-w-[310px]">{children}</div>
    </div>
);

const Time = ({ ui }) => (
    <Paper>
        <div className="flex gap-1.5">
            <span className="flex h-9 flex-1 items-center justify-center gap-2 rounded bg-primary text-sm font-semibold text-primary-foreground">
                <Pause className="h-4 w-4 fill-current" />{ui.pauseLabel}
            </span>
            {[CalendarDays, MapPin, RotateCcw].map((Icon, i) => <span key={i} className="icon-button"><Icon className="h-4 w-4" /></span>)}
        </div>
        <div className="relative mt-6 h-1.5 rounded-full bg-secondary">
            <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-muted-foreground" />
            <div className="absolute left-[68%] top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-card" />
        </div>
        <div className="field-label mt-3 flex justify-between">
            <span>← {ui.reverse}</span><span>{ui.realTime}</span><span>{ui.forward} →</span>
        </div>
    </Paper>
);

const Limbs = ({ ui, lang }) => {
    const sample = lang === 'te'
        ? { tithi: 'శుక్ల పంచమి', nakshatra: 'రోహిణి', time: '06:42 PM' }
        : { tithi: 'Shukla Panchami', nakshatra: 'Rohini', time: '06:42 PM' };
    return (
        <Paper>
            <div className="grid grid-cols-2 gap-4">
                {['tithi', 'nakshatra'].map((key, i) => (
                    <div key={key} className={`rounded p-2 ${i === 0 ? 'bg-accent' : ''}`}>
                        <div className="field-label flex items-center gap-1.5">
                            {ui[key]}
                            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-[9px]">?</span>
                        </div>
                        <div className="text-[15px] font-semibold underline decoration-primary/40 underline-offset-2">{sample[key]}</div>
                        {i === 0 && <div className="field-label mt-0.5">{ui.untilPre} {sample.time}{ui.untilPost}</div>}
                    </div>
                ))}
            </div>
        </Paper>
    );
};

const ART = { welcome: Welcome, move: Move, read: Read, time: Time, limbs: Limbs, more: Eclipse };

export default function TourArt({ id, ui, lang }) {
    const Art = ART[id];
    return <Art ui={ui} lang={lang} />;
}
