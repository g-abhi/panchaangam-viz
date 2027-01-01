import { Sunrise, Sunset } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { Moonrise, Moonset } from '@/components/ui/moon-icons';
import { VARAS, VARA_GRAHAS, VARA_SUFFIX } from '@/data/calendarNames';
import { grahaName } from '@/lib/names';
import EclipseCard from './EclipseCard';
import Field from './Field';
import HelpTip from './HelpTip';
import NavagrahaTable from './NavagrahaTable';

const RiseSet = ({ icon: Icon, label, value, tone }) => (
    <div className="flex items-start gap-2">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} />
        <div>
            <div className="field-label">{label}</div>
            <div className="text-[15px] font-semibold tabular-nums">{value}</div>
        </div>
    </div>
);

/** The day's values. `onShow(limb)` moves the camera; `highlight` is the limb lit up in the scene. */
export default function PanchangaTab({ ui, lang, data, highlight, onHighlight, onShow, onSelect, onGoToEclipse }) {
    const linked = (limb) => ({
        isActive: highlight === limb,
        onHover: () => onHighlight(limb),
        onLeave: () => onHighlight(null),
        onShow: () => onShow(limb),
    });

    const dayLord = VARA_GRAHAS[data.varaIdx];

    return (
        <div className="space-y-5">
            {data.eclipse && <EclipseCard eclipse={data.eclipse} ui={ui} onGoTo={onGoToEclipse} />}

            <section className="grid grid-cols-2 gap-x-5 gap-y-4">
                <Field label={ui.tithi} value={data.tithi} until={data.tithiUntil} help={ui.tithiDesc} ui={ui} {...linked('tithi')} />
                <Field
                    label={ui.vara}
                    value={data.vara.slice(0, -VARA_SUFFIX[lang].length)}
                    suffix={VARA_SUFFIX[lang] + (lang === 'te' ? '' : ` (${VARAS.sanskrit[data.varaIdx]})`)}
                    linkTitle={grahaName(dayLord, lang)}
                    onShow={() => onSelect(dayLord)}
                    help={ui.varaDesc}
                    ui={ui}
                />
                <Field label={ui.nakshatra} value={data.nakshatra} until={data.nakshatraUntil} pada={data.pada} padaUntil={data.padaUntil} help={ui.nakshatraDesc} ui={ui} {...linked('nakshatra')} />
                <Field label={ui.moonRasi} value={data.moonRasi} help={ui.moonRasiDesc} ui={ui} {...linked('moonRasi')} />
                <Field label={ui.yoga} value={data.yoga} until={data.yogaUntil} help={ui.yogaDesc} ui={ui} />
                <Field label={ui.karana} value={data.karana} until={data.karanaUntil} help={ui.karanaDesc} ui={ui} />
            </section>

            <section className="grid grid-cols-2 gap-x-5 gap-y-4 border-t pt-4">
                <Field label={ui.samvatsara} value={data.samvatsara} help={ui.samvatsaraDesc} ui={ui} />
                <Field label={ui.ayana} value={<SkyText>{data.ayana}</SkyText>} help={ui.ayanaDesc} ui={ui} />
                <div className="col-span-2">
                    <div className="flex items-center gap-1.5">
                        <span className="field-label"><SkyText>{ui.lunarMonth}</SkyText></span>
                        <HelpTip label={`${ui.lunarMonth}: ${ui.explain}`}>{ui.lunarMonthDesc}</HelpTip>
                    </div>
                    <div className="grid grid-cols-2 gap-x-5">
                        {[['amanta', data.amanta], ['purnimanta', data.purnimanta]].map(([key, value]) => (
                            <div key={key}>
                                <div className="text-[15px] font-semibold leading-snug">{value}</div>
                                <div className="field-label"><SkyText>{ui[key]}</SkyText></div>
                            </div>
                        ))}
                    </div>
                </div>
                <Field label={ui.solarMonth} value={data.soura} help={ui.rasiDesc} ui={ui} {...linked('rasi')} />
                <Field label={ui.lagna} value={<SkyText>{data.lagna}</SkyText>} help={ui.lagnaDesc} ui={ui} />
            </section>

            <section className="grid grid-cols-2 gap-x-5 gap-y-3.5 border-t pt-4">
                <RiseSet icon={Sunrise} label={ui.sunrise} value={data.sunrise} tone="text-solar" />
                <RiseSet icon={Sunset} label={ui.sunset} value={data.sunset} tone="text-solar" />
                <RiseSet icon={Moonrise} label={ui.moonrise} value={data.moonrise} tone="text-lunar" />
                <RiseSet icon={Moonset} label={ui.moonset} value={data.moonset} tone="text-lunar" />
            </section>

            <div className="border-t pt-4">
                <NavagrahaTable ui={ui} lang={lang} grahaLongs={data.grahaLongs} onSelect={onSelect} />
            </div>

            <section className="border-t pt-4">
                <div className="flex items-baseline justify-between gap-2">
                    <h2 className="section-title">{ui.engineStats}</h2>
                    <span className="field-label">{ui.precision}</span>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-[13px] tabular-nums">
                    {[
                        [grahaName('SUN', lang), data.sun], [grahaName('MOON', lang), data.moon], [ui.elongation, data.elong], [ui.ayanamsa, data.ayanamsa],
                    ].map(([label, degrees]) => (
                        <div key={label} className="flex justify-between gap-2">
                            <dt className="text-muted-foreground"><SkyText>{label}</SkyText></dt>
                            <dd>{degrees.toFixed(4)}°</dd>
                        </div>
                    ))}
                </dl>
                <p className="field-label mt-3 leading-relaxed"><SkyText>{ui.scaleNote}</SkyText></p>
            </section>
        </div>
    );
}
