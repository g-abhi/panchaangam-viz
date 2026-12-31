// Line drawings for the quick tour. They use the same colours as the 3D view.
import { CalendarDays, MapPin, Pause, RotateCcw } from 'lucide-react';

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

const Move = ({ ui }) => (
    <Sky>
        <ellipse cx="150" cy="80" rx="86" ry="30" fill="none" stroke={FAINT} />
        <circle cx="150" cy="80" r="20" fill="#5b8fc0" />
        <rect x="122" y="28" width="56" height="19" rx="3" fill={GOLD} />
        <text x="150" y="41.5" fontSize="11" fontWeight="600" textAnchor="middle" fill="#1a1511">{ui.earth}</text>
        <path d="M74 128 C110 146 190 146 226 128" fill="none" stroke={INK} strokeWidth="1.6" />
        <path d="M80 122 L73 128 L82 132 M220 122 L227 128 L218 132" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="258" y="34" width="78" height="96" rx="4" fill="#211c17" stroke={FAINT} />
        <rect x="268" y="46" width="42" height="5" rx="2" fill={GOLD} />
        {[62, 74, 86, 98].map((y, i) => <rect key={y} x="268" y={y} width={[56, 48, 54, 36][i]} height="3.5" rx="1.5" fill={FAINT} />)}
        <rect x="268" y="112" width="58" height="9" rx="2" fill={GOLD} opacity="0.8" />
        <path d="M184 78 L246 78" stroke={FAINT} strokeDasharray="3 4" />
    </Sky>
);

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
