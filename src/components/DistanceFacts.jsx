import VerseQuote from '@/components/facts/VerseQuote';
import { KM_PER_AU, KM_PER_YOJANA, SIDDHANTA_ORBITS, SIDDHANTA_URL, siddhantaDistance } from '@/data/distances';
import { exactly, roughly } from '@/lib/bigNumbers';

const Fact = ({ label, value, note }) => (
    <div>
        <div className="field-label">{label}</div>
        <div className="mt-0.5 text-sm font-semibold tabular-nums">{value}</div>
        {note && <div className="mt-0.5 text-xs text-muted-foreground">{note}</div>}
    </div>
);

/** The distance of a body at the moment shown, and what the Surya Siddhanta says about its orbit. */
export default function DistanceFacts({ bodyKey, au, ui, lang }) {
    const fromEarth = bodyKey === 'SUN' || bodyKey === 'MOON';
    const { orbit, verses } = SIDDHANTA_ORBITS[bodyKey];
    const km = au * KM_PER_AU;
    return (
        <div className="border-t pt-3">
            <h3 className="section-title">{fromEarth ? ui.distanceFromEarth : ui.distanceFromSun}</h3>
            <div className="mt-2 grid grid-cols-2 gap-3">
                <Fact label={ui.distanceNow} value={`${au.toFixed(bodyKey === 'MOON' ? 5 : 3)} AU`} note={`${roughly(km, lang)} ${ui.km}`} />
                <Fact label={ui.inYojanas} value={roughly(km / KM_PER_YOJANA, lang)} note={ui.yojanaSize} />
            </div>

            <h3 className="section-title mt-4">{ui.siddhantaSays}</h3>
            {orbit && (
                <div className="mt-2 grid grid-cols-2 gap-3">
                    <Fact label={ui.orbitAroundEarth} value={`${exactly(orbit, lang)} ${ui.yojanas}`} />
                    <Fact label={ui.siddhantaDistance} value={`${roughly(siddhantaDistance(orbit), lang)} ${ui.yojanas}`} note={ui.siddhantaDistanceRule} />
                </div>
            )}
            <VerseQuote source={ui.siddhantaSource} url={SIDDHANTA_URL} verses={verses} lang={lang} />
            {orbit && <p className="field-label mt-3">{ui.numberWords} {ui.siddhantaModel}</p>}
        </div>
    );
}
