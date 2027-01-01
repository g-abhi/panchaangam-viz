import SkyText from '@/components/SkyText';
import { KM_PER_AU, KM_PER_YOJANA } from '@/data/distances';
import { roughly } from '@/lib/bigNumbers';

const Fact = ({ label, value, note }) => (
    <div>
        <div className="field-label"><SkyText>{label}</SkyText></div>
        <div className="mt-0.5 text-sm font-semibold tabular-nums">{value}</div>
        {note && <div className="mt-0.5 text-xs text-muted-foreground"><SkyText>{note}</SkyText></div>}
    </div>
);

/** The distance of a body at the moment shown, in modern units and in yojanas. */
export default function DistanceFacts({ bodyKey, au, ui, lang }) {
    const fromEarth = bodyKey === 'SUN' || bodyKey === 'MOON';
    const km = au * KM_PER_AU;
    return (
        <div className="border-t pt-3">
            <h3 className="section-title"><SkyText self={bodyKey}>{fromEarth ? ui.distanceFromEarth : ui.distanceFromSun}</SkyText></h3>
            <div className="mt-2 grid grid-cols-2 gap-3">
                <Fact label={ui.distanceNow} value={`${au.toFixed(bodyKey === 'MOON' ? 5 : 3)} AU`} note={`${roughly(km, lang)} ${ui.km}`} />
                <Fact label={ui.inYojanas} value={roughly(km / KM_PER_YOJANA, lang)} note={ui.yojanaSize} />
            </div>
            <p className="field-label mt-2"><SkyText self={bodyKey}>{ui.yojanaNote}</SkyText></p>
        </div>
    );
}
