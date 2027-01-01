import { Fragment } from 'react';
import { Orbit } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { Button } from '@/components/ui/button';
import { PLANETARY_DIRECTION_TABLE } from '@/data/astrologyData';
import { MASAS, MASA_NAKSHATRA_ORIGINS, NAKSHATRAS, SAMVATSARAS } from '@/data/calendarNames';
import { FACT_TABLES } from '@/data/factTables';
import { PUSHKARALU_RIVERS } from '@/data/pushkaram';
import { ECLIPSE_VERSES, NAVAGRAHA_STOTRAM } from '@/data/verses';
import { grahaName, rashiName } from '@/lib/names';
import FactTable from './FactTable';
import GrahaLink from './GrahaLink';
import VerseQuote from './VerseQuote';

const DIRECTION_COLUMNS = [
    { en: 'Planet', te: 'గ్రహం' }, { en: 'Spin', te: 'భ్రమణం' }, { en: 'Orbit', te: 'కక్ష్య' },
    { en: 'Tilt', te: 'వంపు' }, { en: 'Notes', te: 'వివరాలు' },
];
const DIRECTION_ROWS = PLANETARY_DIRECTION_TABLE.map((p) => [{ en: grahaName(p.target, 'en'), te: p.planet.te }, p.spin, p.orbit, p.tilt, p.note]);

const AnimationButton = ({ onClick, children }) => (
    <Button variant="outline" onClick={onClick} className="mt-3 w-full gap-2">
        <Orbit className="h-4 w-4" />
        {children}
    </Button>
);

/** The twelve Rashis and their rivers. */
const RiverList = ({ lang }) => (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-3">
        {PUSHKARALU_RIVERS.map((river, i) => (
            <li key={river.en} className="px-1.5 py-1">
                <div className="font-semibold"><SkyText>{rashiName(i, lang)}</SkyText></div>
                <div className="text-muted-foreground">{river[lang]}</div>
            </li>
        ))}
    </ul>
);

/** The twelve months, numbered down each column from Chaitra, with the current one marked. Each opens its Nakshatra. */
const MonthList = ({ lang, activeIndex, onSelect }) => (
    <ol className="grid grid-flow-col grid-cols-2 grid-rows-6 gap-x-3 gap-y-2 text-xs sm:grid-cols-3 sm:grid-rows-4">
        {MASA_NAKSHATRA_ORIGINS.map((origin, i) => (
            <li key={MASAS.en[i]} aria-current={i === activeIndex || undefined} className={`rounded px-1.5 py-1 ${i === activeIndex ? 'bg-accent' : ''}`}>
                {origin.nakshatras.length === 1 ? (
                    <button type="button" onClick={() => onSelect(`NAK_${origin.nakshatras[0]}`)} className="block w-full text-left">
                        <span className="block font-semibold">{i + 1}. {MASAS[lang][i]}</span>
                        <span className="link font-normal text-muted-foreground">{origin[lang]}</span>
                    </button>
                ) : (
                    <>
                        <div className="font-semibold">{i + 1}. {MASAS[lang][i]}</div>
                        <div className="text-muted-foreground">
                            {origin[lang].split(' / ').map((name, n) => (
                                <Fragment key={name}>
                                    {n > 0 && ' / '}
                                    <button type="button" onClick={() => onSelect(`NAK_${origin.nakshatras[n]}`)} aria-label={NAKSHATRAS[lang][origin.nakshatras[n]]} className="link text-left font-normal text-muted-foreground">{name}</button>
                                </Fragment>
                            ))}
                        </div>
                    </>
                )}
            </li>
        ))}
    </ol>
);

/** The sixty year names, folded away, numbered down four columns of fifteen, with the current one marked. */
const YearList = ({ lang, ui, activeIndex }) => (
    <details>
        <summary className="link w-fit cursor-pointer text-sm">{ui.yearNames}</summary>
        <ol className="mt-3 grid grid-flow-col grid-cols-4 grid-rows-[repeat(15,auto)] gap-x-1 gap-y-0.5 text-[11px] leading-snug">
            {SAMVATSARAS[lang].map((name, i) => (
                <li key={name} aria-current={i === activeIndex || undefined} className={`min-w-0 rounded px-1 py-0.5 [overflow-wrap:anywhere] ${i === activeIndex ? 'bg-accent font-semibold' : ''}`}>
                    <span className="block text-[10px] text-muted-foreground">{i + 1}</span>
                    {name}
                </li>
            ))}
        </ol>
        <p className="field-label mt-2"><SkyText>{ui.highlightedYearNote}</SkyText></p>
    </details>
);

/** Extra table, list or animation link that belongs to one article. */
export default function FactDetails({ id, lang, ui, data, onSelect, onOpenDayAnimation, onOpenMoonAnimation, onOpenJupiterAnimation }) {
    switch (id) {
        case 'pushkaralu':
            return (
                <>
                    <RiverList lang={lang} />
                    <AnimationButton onClick={onOpenJupiterAnimation}>{ui.jupiterAnimation}</AnimationButton>
                </>
            );
        case 'shashtipurthi':
            return <YearList lang={lang} ui={ui} activeIndex={data.samvatsaraIdx} />;
        case 'masa_names':
            return (
                <>
                    <MonthList lang={lang} activeIndex={data.amantaIdx} onSelect={onSelect} />
                    <p className="field-label"><SkyText>{ui.highlightedMonthNote}</SkyText></p>
                </>
            );
        case 'rahu_ketu_eclipses':
            return (
                <>
                    <h4 className="section-title pt-1">{ui.eclipseLimits}</h4>
                    <FactTable {...FACT_TABLES.eclipse_limits} lang={lang} />
                    <p className="field-label pb-2"><SkyText>{ui.eclipseLimitsNote}</SkyText></p>
                    <h4 className="section-title">{ui.eclipseExamples}</h4>
                    <FactTable {...FACT_TABLES[id]} lang={lang} />
                    <p className="field-label"><SkyText>{ui.eclipseExamplesNote}</SkyText></p>
                    <VerseQuote {...ECLIPSE_VERSES} lang={lang} />
                </>
            );
        case 'bhugol':
            return <GrahaLink target="EARTH" lang={lang} onSelect={onSelect} />;
        case 'navagraha_stotram':
            return <VerseQuote {...NAVAGRAHA_STOTRAM} lang={lang} onSelect={onSelect} />;
        case 'spin_orbit_directions':
            return (
                <>
                    <FactTable columns={DIRECTION_COLUMNS} rows={DIRECTION_ROWS} lang={lang} />
                    <AnimationButton onClick={() => onOpenDayAnimation('venus')}>{ui.dayAnimation}</AnimationButton>
                </>
            );
        case 'moon_motion_phases':
            return (
                <>
                    <FactTable {...FACT_TABLES[id]} lang={lang} />
                    <AnimationButton onClick={onOpenMoonAnimation}>{ui.moonAnimation}</AnimationButton>
                </>
            );
        default:
            return FACT_TABLES[id] ? <FactTable {...FACT_TABLES[id]} lang={lang} /> : null;
    }
}
