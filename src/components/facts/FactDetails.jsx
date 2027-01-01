import { Orbit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PLANETARY_DIRECTION_TABLE } from '@/data/astrologyData';
import { MAASAMS, MAASAM_NAKSHATRA_ORIGINS, RASIS } from '@/data/calendarNames';
import { FACT_TABLES } from '@/data/factTables';
import { PUSHKARALU_RIVERS } from '@/data/pushkaram';
import { ECLIPSE_VERSES, NAVAGRAHA_STOTRAM } from '@/data/verses';
import FactTable from './FactTable';
import VerseQuote from './VerseQuote';

const DIRECTION_COLUMNS = [
    { en: 'Planet', te: 'గ్రహం' }, { en: 'Spin', te: 'భ్రమణం' }, { en: 'Orbit', te: 'కక్ష్య' },
    { en: 'Tilt', te: 'వంపు' }, { en: 'Notes', te: 'వివరాలు' },
];
const DIRECTION_ROWS = PLANETARY_DIRECTION_TABLE.map((p) => [p.planet, p.spin, p.orbit, p.tilt, p.note]);

const AnimationButton = ({ onClick, children }) => (
    <Button variant="outline" onClick={onClick} className="mt-3 w-full gap-2">
        <Orbit className="h-4 w-4" />
        {children}
    </Button>
);

/** Two-line list (Rasi/river, month/Nakshatra) with the current entry marked. */
const PairList = ({ pairs, activeIndex }) => (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-3">
        {pairs.map(([title, detail], i) => (
            <li key={title} className={`rounded px-1.5 py-1 ${i === activeIndex ? 'bg-accent' : ''}`}>
                <div className="font-semibold">{title}</div>
                <div className="text-muted-foreground">{detail}</div>
            </li>
        ))}
    </ul>
);

/** Extra table, list or animation link that belongs to one article. */
export default function FactDetails({ id, lang, ui, data, onSelect, onOpenDayAnimation, onOpenMoonAnimation }) {
    switch (id) {
        case 'pushkaralu':
            return <PairList pairs={PUSHKARALU_RIVERS.map((river, i) => [RASIS[lang][i], river[lang]])} />;
        case 'maasam_names':
            return (
                <>
                    <PairList activeIndex={data.amantaIdx} pairs={MAASAM_NAKSHATRA_ORIGINS.map((origin, i) => [MAASAMS[lang][i], origin[lang]])} />
                    <p className="field-label">{ui.highlightedMonthNote}</p>
                </>
            );
        case 'rahu_ketu_eclipses':
            return (
                <>
                    <h4 className="section-title pt-1">{ui.eclipseLimits}</h4>
                    <FactTable {...FACT_TABLES.eclipse_limits} lang={lang} />
                    <p className="field-label">{ui.eclipseLimitsNote}</p>
                    <p className="pb-2 text-[13px] leading-relaxed text-foreground/85">{ui.eclipseLimitsSiddhanta}</p>
                    <h4 className="section-title">{ui.eclipseExamples}</h4>
                    <FactTable {...FACT_TABLES[id]} lang={lang} />
                    <VerseQuote {...ECLIPSE_VERSES} lang={lang} />
                </>
            );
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
