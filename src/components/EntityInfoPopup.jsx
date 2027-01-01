import { useEffect } from 'react';
import { Crosshair, Crown, Orbit, X } from 'lucide-react';
import DistanceFacts from '@/components/DistanceFacts';
import SkyText from '@/components/SkyText';
import { Button } from '@/components/ui/button';
import {
    GRAHA_INFO, GRAHA_TEAMS, NAVAGRAHA_KEYS, RASI_LORDS, formatArcminDMS, formatDegInRasi, getNakshatraPadas,
} from '@/data/astrologyData';
import { NAKSHATRAS } from '@/data/calendarNames';
import { GRAHA_ORIGINS, NAKSHATRA_ORIGINS, RASI_ORIGINS } from '@/data/nameOrigins';
import { starNote } from '@/data/starNotes';
import { SYMBOLS } from '@/data/symbols';
import { grahaName, rashiName } from '@/lib/names';
import { nakshatrasInRasi } from '@/lib/padas';

const Header = ({ self, title, tag, detail, color, ui, onClose }) => (
    <div className="phone:sticky phone:top-0 phone:z-10 phone:bg-popover phone:pt-4 flex items-start justify-between gap-3 border-b pb-3">
        <div className="flex min-w-0 items-start gap-2.5">
            {color && <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border" style={{ backgroundColor: color }} />}
            <div className="min-w-0">
                <h2 className="text-base font-bold leading-snug">{title}</h2>
                <p className="field-label"><SkyText self={self}>{[tag, detail].filter(Boolean).join(' · ')}</SkyText></p>
            </div>
        </div>
        <button type="button" onClick={onClose} aria-label={ui.close} className="-mr-1 -mt-1 shrink-0 rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="h-4 w-4" />
        </button>
    </div>
);

const SymbolNote = ({ target, ui, lang }) => (
    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{ui.symbolNote} <SkyText self={target}>{SYMBOLS[target].note?.[lang] ?? ''}</SkyText></span>
);

const Row = ({ label, children }) => (
    <div>
        <div className="field-label"><SkyText>{label}</SkyText></div>
        <div className="mt-0.5 text-sm font-semibold leading-snug">{children}</div>
    </div>
);

const NameOrigin = ({ origin, self, ui, lang }) => (
    <div>
        <div className="field-label">{ui.nameOrigin}</div>
        <p className="mt-0.5 text-[13px] leading-relaxed text-foreground/85"><SkyText self={self}>{origin[lang]}</SkyText></p>
    </div>
);

/** Comma-separated links to other bodies or signs. */
const Links = ({ items, onSelect }) => items.map(({ target, label, note }, i) => (
    <span key={target}>
        {i > 0 && ', '}
        <button type="button" onClick={() => onSelect(target)} className="link">{label}</button>
        {note && <span className="font-normal tabular-nums text-muted-foreground"> {note}</span>}
    </span>
));

function GrahaDetails({ graha, ui, lang, longitude, distance, onSelect, onClose, onOpenDayAnimation, onOpenMoonAnimation, onOpenJupiterAnimation }) {
    const { science, isNode, isGraha } = graha;
    const text = (value) => <SkyText self={graha.key}>{value}</SkyText>;
    const team = graha.team && GRAHA_TEAMS[graha.team];
    const rasiIdx = Math.floor((longitude ?? 0) / 30);
    const isMoon = graha.key === 'MOON';
    const kind = isNode ? ui.kindNode : isGraha ? ui.kindGraha : ui.kindEarth;
    const revolutionLabel = isMoon ? ui.revolutionMoon : isNode ? ui.revolutionNode : ui.revolutionSun;
    const tiltLabel = isNode ? ui.tiltNode : isMoon ? ui.tiltMoon : ui.tiltAxis;

    return (
        <>
            <Header self={graha.key} title={graha.name[lang]} tag={kind} detail={graha.sanskrit[lang]} color={graha.color} ui={ui} onClose={onClose} />
            <NameOrigin origin={GRAHA_ORIGINS[graha.key]} self={graha.key} ui={ui} lang={lang} />
            {isGraha && (
                <div className="space-y-3">
                    <Row label={ui.currentRasi}>
                        <Links items={[{ target: `RASI_${rasiIdx}`, label: rashiName(rasiIdx, lang), note: formatDegInRasi(longitude) }]} onSelect={onSelect} />
                    </Row>
                    <Row label={ui.lordOf}>
                        {graha.lordOf.length > 0
                            ? <Links items={graha.lordOf.map((i) => ({ target: `RASI_${i}`, label: rashiName(i, lang) }))} onSelect={onSelect} />
                            : <span className="font-normal text-muted-foreground">{text(graha.lordNote?.[lang] ?? '')}</span>}
                    </Row>
                    <Row label={ui.traditionalGroup}>
                        <span className="flex items-center gap-1.5">
                            {team.label[lang]}
                            {team.head === graha.key && (
                                <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                                    <Crown className="h-3 w-3 text-solar" />{team.headTitle[lang]}
                                </span>
                            )}
                        </span>
                        <span className="mt-1 block text-[13px]">
                            <Links items={team.members.filter((k) => k !== graha.key).map((k) => ({ target: k, label: grahaName(k, lang) }))} onSelect={onSelect} />
                        </span>
                    </Row>
                </div>
            )}

            <div className={isGraha ? 'border-t pt-3' : ''}>
                <h3 className="section-title">{ui.measuredFacts}</h3>
                <div className="mt-2 grid grid-cols-2 gap-3">
                    <Row label={ui.rotation}>
                        {science.rotation[lang].split(' • ').map((part) => <div key={part}>{text(part)}</div>)}
                        <div className="mt-0.5 text-xs font-normal text-muted-foreground">{text(science.rotationDir[lang])}</div>
                    </Row>
                    <Row label={text(revolutionLabel)}>
                        {text(science.revolution[lang])}
                        <div className="mt-0.5 text-xs font-normal text-muted-foreground">{tiltLabel}: {text(science.tilt[lang])}</div>
                    </Row>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">{text(science.fact[lang])}</p>
            </div>

            {distance && <DistanceFacts bodyKey={graha.key} au={distance} ui={ui} lang={lang} />}

            {graha.eclipseUse && (
                <div className="border-t pt-3">
                    <h3 className="section-title">{ui.eclipseUse}</h3>
                    <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground/85">{text(graha.eclipseUse[lang])}</p>
                    <p className="field-label mt-2">{ui.eclipseSource}</p>
                </div>
            )}

            {graha.simPlanetId && (
                <Button onClick={() => onOpenDayAnimation(graha.simPlanetId)} className="w-full gap-2">
                    <Orbit className="h-4 w-4" />{ui.dayAnimation}
                </Button>
            )}
            {graha.key === 'PLANET_5' && (
                <Button onClick={onOpenJupiterAnimation} className="w-full gap-2">
                    <Orbit className="h-4 w-4" />{ui.jupiterAnimation}
                </Button>
            )}
            {isMoon && (
                <Button onClick={onOpenMoonAnimation} className="w-full gap-2">
                    <Orbit className="h-4 w-4" />{ui.moonAnimation}
                </Button>
            )}
        </>
    );
}

function RasiDetails({ index, ui, lang, grahaLongs, onSelect, onClose, onZoom }) {
    const lord = RASI_LORDS[index];
    const occupants = NAVAGRAHA_KEYS
        .filter((key) => Math.floor(grahaLongs[key] / 30) === index)
        .map((key) => ({ target: key, label: grahaName(key, lang), note: formatDegInRasi(grahaLongs[key]) }));
    return (
        <>
            <Header
                self={`RASI_${index}`}
                title={rashiName(index, lang)}
                tag={`${ui.rasiKind} ${index + 1}/12`}
                detail={`${formatArcminDMS(index * 1800)} – ${formatArcminDMS((index + 1) * 1800)}`}
                ui={ui}
                onClose={onClose}
            />
            <NameOrigin origin={RASI_ORIGINS[index]} self={`RASI_${index}`} ui={ui} lang={lang} />
            <Row label={ui.symbol}>{SYMBOLS[`RASI_${index}`].name[lang]}<SymbolNote target={`RASI_${index}`} ui={ui} lang={lang} /></Row>
            <Row label={ui.rasiLord}>
                <Links items={[{ target: lord, label: grahaName(lord, lang) }]} onSelect={onSelect} />
            </Row>
            <Row label={ui.padasHere}>
                <Links
                    items={nakshatrasInRasi(index).map(({ nakshatra, from, to }) => ({
                        target: `NAK_${nakshatra}`,
                        label: NAKSHATRAS[lang][nakshatra],
                        note: from === to ? `P${from}` : `P${from}–${to}`,
                    }))}
                    onSelect={onSelect}
                />
            </Row>
            <Row label={ui.grahasHere}>
                {occupants.length > 0 ? <Links items={occupants} onSelect={onSelect} /> : <span className="font-normal text-muted-foreground">{ui.none}</span>}
            </Row>
            <Button variant="outline" onClick={() => onZoom(`RASI_${index}`)} className="w-full gap-2">
                <Crosshair className="h-4 w-4" />{ui.zoomHere}
            </Button>
        </>
    );
}

function NakshatraDetails({ index, ui, lang, moonNakIdx, moonPada, onSelect, onClose, onZoom }) {
    const info = getNakshatraPadas(index);
    const note = starNote(index, lang);
    return (
        <>
            <Header self={`NAK_${index}`} title={NAKSHATRAS[lang][index]} tag={`${ui.nakshatra} ${index + 1}/27`} detail={`${info.absStart} – ${info.absEnd}`} ui={ui} onClose={onClose} />
            <NameOrigin origin={NAKSHATRA_ORIGINS[index]} self={`NAK_${index}`} ui={ui} lang={lang} />
            <Row label={ui.symbol}>{SYMBOLS[`NAK_${index}`].name[lang]}<SymbolNote target={`NAK_${index}`} ui={ui} lang={lang} /></Row>
            <table className="data-table text-[13px]">
                <thead>
                    <tr>
                        <th><SkyText>{ui.pada}</SkyText></th>
                        <th><SkyText>{ui.rasiKind}</SkyText></th>
                        <th><SkyText>{ui.degreesInRasi}</SkyText></th>
                    </tr>
                </thead>
                <tbody>
                    {info.padas.map((p) => {
                        const isMoonHere = moonNakIdx === index && moonPada === p.pada;
                        return (
                            <tr key={p.pada} className={isMoonHere ? 'bg-accent' : ''}>
                                <td>
                                    {p.pada}{isMoonHere && <span className="ml-1.5 text-xs text-lunar"><SkyText>{ui.moon}</SkyText></span>}
                                </td>
                                <td>
                                    <button type="button" onClick={() => onSelect(`RASI_${p.rasiIdx}`)} className="link">{rashiName(p.rasiIdx, lang)}</button>
                                </td>
                                <td className="whitespace-nowrap">{p.rasiStart} – {p.rasiEnd}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <p className="text-xs leading-relaxed text-muted-foreground"><SkyText>{ui.padaNote}</SkyText></p>
            {note && (
                <div className="border-t pt-3">
                    <h3 className="section-title">{ui.starsAndRasi}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-foreground/85"><SkyText self={`NAK_${index}`}>{note}</SkyText></p>
                </div>
            )}
            <Button variant="outline" onClick={() => onZoom(`NAK_${index}`)} className="w-full gap-2">
                <Crosshair className="h-4 w-4" />{ui.zoomHere}
            </Button>
        </>
    );
}

/** Details of whatever was last selected in the 3D view: a body, a Rashi or a Nakshatra. */
export default function EntityInfoPopup({ target, ui, lang, data, isPanelOpen, onSelect, onClose, onZoom, onOpenDayAnimation, onOpenMoonAnimation, onOpenJupiterAnimation }) {
    useEffect(() => {
        if (!target) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [target, onClose]);

    if (!target) return null;

    const [kind, number] = target.split('_');
    const shared = { ui, lang, onSelect, onClose };
    let body = null;
    if (kind === 'RASI') {
        body = <RasiDetails index={Number(number)} grahaLongs={data.grahaLongs} onZoom={onZoom} {...shared} />;
    } else if (kind === 'NAK') {
        body = <NakshatraDetails index={Number(number)} moonNakIdx={data.nakIdx} moonPada={data.pada} onZoom={onZoom} {...shared} />;
    } else if (GRAHA_INFO[target]) {
        body = <GrahaDetails graha={GRAHA_INFO[target]} longitude={data.grahaLongs[target]} distance={data.distances[target]} onOpenDayAnimation={onOpenDayAnimation} onOpenMoonAnimation={onOpenMoonAnimation} onOpenJupiterAnimation={onOpenJupiterAnimation} {...shared} />;
    }
    if (!body) return null;

    return (
        <div
            role="dialog"
            aria-label={ui.detailsLabel}
            // On an upright phone it is a sheet over the lower half, so what was tapped stays in sight above it.
            className={`panel-scroll absolute right-4 z-[300] w-[min(330px,calc(100%-2rem))] phone:fixed phone:inset-x-0 phone:bottom-0 phone:top-auto phone:h-[46dvh] phone:max-h-none phone:w-full phone:rounded-b-none phone:pt-0 animate-panel-enter space-y-3.5 overflow-y-auto rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg ${isPanelOpen ? 'top-4 max-h-[calc(100%-6rem)]' : 'top-16 max-h-[calc(100%-9rem)]'}`}
        >
            {body}
        </div>
    );
}
