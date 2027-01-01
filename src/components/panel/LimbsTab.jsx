import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { GRAHA_INFO } from '@/data/astrologyData';
import { KARANAS, NAKSHATRAS, TITHIS, VARAS, VARA_GRAHAS, YOGAS } from '@/data/calendarNames';

const getLimbs = (ui, lang, data) => [
    { key: 'tithi', count: ui.tithiCount, desc: ui.tithiDesc, note: ui.tithiOrderNote, values: TITHIS[lang], current: data.tithiIdx },
    {
        key: 'vara',
        count: ui.varaCount,
        desc: ui.varaDesc,
        values: lang === 'te' ? VARAS.te : VARAS.en.map((name, i) => `${name} (${VARAS.sanskrit[i]})`),
        current: data.varaIdx,
        rulers: VARA_GRAHAS.map((key) => GRAHA_INFO[key].name[lang]),
    },
    { key: 'nakshatra', count: ui.nakshatraCount, desc: ui.nakshatraDesc, values: NAKSHATRAS[lang], current: data.nakIdx },
    { key: 'yoga', count: ui.yogaCount, desc: ui.yogaDesc, values: YOGAS[lang], current: data.yogaIdx },
    { key: 'karana', count: ui.karanaCount, desc: ui.karanaDesc, values: KARANAS[lang], current: data.karanaIdx },
];

/** One value of a part. Weekdays come with their graha; only these and the Nakshatras are things in the 3D view. */
const nameOf = ({ key, values, rulers }, idx) => {
    const name = `${values[idx]}${rulers ? `: ${rulers[idx]}` : ''}`;
    return key === 'nakshatra' || rulers ? <SkyText>{name}</SkyText> : name;
};

/** The five limbs (pancha + anga) that give the Panchanga its name. */
export default function LimbsTab({ ui, lang, data }) {
    const [openLimb, setOpenLimb] = useState(null);
    return (
        <div>
            <h2 className="text-base font-bold">{ui.glanceTitle}</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">{ui.glanceSubtitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85"><SkyText>{ui.glanceIntro}</SkyText></p>

            <div className="mt-4 divide-y border-t">
                {getLimbs(ui, lang, data).map((limb, i) => {
                    const isOpen = openLimb === limb.key;
                    return (
                        <section key={limb.key} className="py-4">
                            <div className="flex items-baseline justify-between gap-3">
                                <h3 className="text-[15px] font-bold">{i + 1}. {ui[limb.key]}</h3>
                                <span className="field-label shrink-0 text-right">{limb.count}</span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-foreground/85"><SkyText>{limb.desc}</SkyText></p>
                            <p className="mt-2 text-sm">
                                <span className="text-muted-foreground">{ui.now}: </span>
                                <span className="font-semibold">{nameOf(limb, limb.current)}</span>
                            </p>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => setOpenLimb(isOpen ? null : limb.key)}
                                className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
                            >
                                {isOpen ? ui.hideList : ui.showList}
                                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isOpen && (
                                <>
                                    {limb.note && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{limb.note}</p>}
                                    {/* Two columns, each read from top to bottom. */}
                                    <ol
                                        className="mt-2 grid grid-flow-col grid-cols-2 gap-x-3 gap-y-0.5 text-[13px]"
                                        style={{ gridTemplateRows: `repeat(${Math.ceil(limb.values.length / 2)}, auto)` }}
                                    >
                                        {limb.values.map((value, idx) => (
                                            <li key={value} className={`rounded px-1.5 py-0.5 ${idx === limb.current ? 'bg-accent font-semibold' : 'text-muted-foreground'}`}>
                                                {idx + 1}. {nameOf(limb, idx)}
                                            </li>
                                        ))}
                                    </ol>
                                </>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
