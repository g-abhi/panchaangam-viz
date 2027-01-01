import SkyText from '@/components/SkyText';
import { eclipseClassLabel, eclipseName } from '@/lib/eclipseLabels';

const formatDuration = (seconds, ui) => {
    const total = Math.round(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    if (h > 0) return `${h}${ui.eclipseHourShort} ${m}${ui.eclipseMinShort}`;
    return `${m}${ui.eclipseMinShort} ${total % 60}${ui.eclipseSecShort}`;
};

const buildTimeline = (eclipse, ui) => {
    const isAnnular = eclipse.classification === 'Annular';
    const central = isAnnular ? ui.eclipseAnnularity : ui.eclipseTotality;
    const rows = eclipse.type === 'SOLAR'
        ? [
            ['sunrise', ui.sunrise],
            ['firstContact', ui.eclipseBegin],
            ['secondContact', `${central}: ${ui.eclipseBegin}`],
            ['maximum', ui.eclipseMaximum],
            ['thirdContact', `${central}: ${ui.eclipseEnd}`],
            ['fourthContact', ui.eclipseEnd],
            ['sunset', ui.sunset],
        ]
        : [
            ['penumbralBegin', `${ui.eclipsePenumbral}: ${ui.eclipseBegin}`],
            ['partialBegin', `${ui.eclipsePartial}: ${ui.eclipseBegin}`],
            ['totalityBegin', `${ui.eclipseTotality}: ${ui.eclipseBegin}`],
            ['maximum', ui.eclipseMaximum],
            ['totalityEnd', `${ui.eclipseTotality}: ${ui.eclipseEnd}`],
            ['partialEnd', `${ui.eclipsePartial}: ${ui.eclipseEnd}`],
            ['penumbralEnd', `${ui.eclipsePenumbral}: ${ui.eclipseEnd}`],
        ];
    return rows.filter(([key]) => eclipse.contacts[key]).map(([key, label]) => ({ key, label, time: eclipse.contacts[key] }));
};

export default function EclipseCard({ eclipse, ui, onGoTo }) {
    const duration = eclipse.totalityDuration || eclipse.overallDuration;
    const stats = [
        { label: ui.eclipseMagnitude, value: eclipse.magnitude.toFixed(3) },
        eclipse.obscuration !== null && { label: ui.eclipseObscuration, value: `${eclipse.obscuration.toFixed(1)}%` },
        duration && {
            label: eclipse.totalityDuration
                ? (eclipse.classification === 'Annular' ? ui.eclipseAnnularity : ui.eclipseTotality)
                : ui.eclipseDuration,
            value: formatDuration(duration, ui),
        },
    ].filter(Boolean);

    return (
        <section className="rounded border border-eclipse/50 bg-card p-4">
            <h2 className="text-sm font-bold text-eclipse"><SkyText>{eclipseName(eclipse, ui)}</SkyText></h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
                <SkyText>{`${eclipseClassLabel(eclipse, ui)} · ${ui.eclipseVisibleHere}`}</SkyText>
            </p>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {stats.map(({ label, value }) => (
                    <div key={label}>
                        <dt className="field-label"><SkyText>{label}</SkyText></dt>
                        <dd className="text-[15px] font-semibold tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>
            <dl className="mt-3 space-y-1 border-t pt-2.5 text-[13px]">
                {buildTimeline(eclipse, ui).map(({ key, label, time }) => (
                    <div key={key} className={`flex justify-between gap-3 ${key === 'maximum' ? 'font-semibold' : 'text-muted-foreground'}`}>
                        <dt><SkyText>{label}</SkyText></dt>
                        <dd className="tabular-nums">{time}</dd>
                    </div>
                ))}
            </dl>
            <button type="button" onClick={() => onGoTo(eclipse.maxJD)} className="mt-3 text-[13px] font-semibold text-primary hover:underline">
                {ui.goToMaximum} →
            </button>
        </section>
    );
}
