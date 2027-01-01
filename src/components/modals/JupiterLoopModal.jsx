import { useEffect, useMemo, useRef } from 'react';
import SkyText from '@/components/SkyText';
import { RASIS } from '@/data/calendarNames';
import { GRAHA_INFO, formatDegInRasi } from '@/data/astrologyData';
import usePlayback from '@/hooks/usePlayback';
import { jupiterPath, overtakings, pathAt, rasiCrossings } from '@/lib/jupiterPath';
import { rashiName } from '@/lib/names';
import { fromJD, localMidnightToJD } from '@/lib/time';
import { Segmented, SpeedRange, Stage, Stats } from './AnimationUi';
import { drawJupiterLoop } from './drawJupiterLoop';
import Modal from './Modal';

const ZONE = 'Asia/Kolkata';
const LEO = 4;
const DAYS = 365;
const TICK_DAYS = [15, 106, 196, 288];
const MARKER_TOLERANCE = 4;
const JUST_AFTER = 0.02; // days, so that a jump to a crossing lands in the new Rashi

const COPY = {
    en: {
        title: 'Why Jupiter seems to move backward',
        scale: 'Distances from the Sun to scale',
        view: 'Seen from Earth',
        tiltUp: 'Line tilts up: Leo',
        tiltDown: 'Line tilts down: Cancer',
        start: 'Start of Leo',
        date: 'Date',
        place: 'Jupiter is in',
        seen: 'Seen from Earth',
        orbit: 'Around the Sun',
        forward: 'forward',
        backward: 'backward',
        perDay: '/day',
        speed: 'Animation speed',
        jump: 'Jump to',
        markers: { enters: '1. Enters Leo', leaves: '2. Back to Cancer', overtakes: 'Earth overtakes', returns: '3. Leo again' },
        note: (first, back, last) => `The dashed line from Earth shows where Jupiter appears among the Rāśis. The Rāśis do not move. They are so far away that the start of Leo is in the same direction from every part of Earth's orbit, as the thin parallel lines show. Jupiter always moves forward around the Sun, but while Earth overtakes it, the dashed line swings back. So Jupiter crosses the start of Leo three times: forward on ${first}, backward on ${back}, and forward again on ${last}, this time to stay. The Godavari Pushkaralu of 2027 are announced to begin on the day of the third crossing.`,
    },
    te: {
        title: 'గురుడు వెనుకకు కదులుతున్నట్లు ఎందుకు కనిపిస్తాడు?',
        scale: 'సూర్యుని నుండి దూరాలు నిజ నిష్పత్తిలో',
        view: 'భూమి నుండి చూస్తే',
        tiltUp: 'గీత పైకి: సింహ',
        tiltDown: 'గీత కిందికి: కర్కాటక',
        start: 'సింహ ప్రారంభం',
        date: 'తేదీ',
        place: 'గురుడు ఉన్న రాశి',
        seen: 'భూమి నుండి చూస్తే',
        orbit: 'సూర్యుని చుట్టూ',
        forward: 'ముందుకు',
        backward: 'వెనుకకు',
        perDay: '/రోజు',
        speed: 'యానిమేషన్ వేగం',
        jump: 'ఇక్కడికి వెళ్లండి',
        markers: { enters: '1. సింహ ప్రవేశం', leaves: '2. తిరిగి కర్కాటకం', overtakes: 'భూమి దాటడం', returns: '3. మళ్లీ సింహం' },
        note: (first, back, last) => `భూమి నుండి గీసిన చుక్కల గీత గురుడు ఏ రాశిలో కనిపిస్తాడో చూపుతుంది. రాశులు కదలవు. అవి ఎంతో దూరంలో ఉన్నాయి కాబట్టి, భూమి తన కక్ష్యలో ఎక్కడ ఉన్నా సింహ రాశి ప్రారంభం ఒకే దిశలో ఉంటుంది; సన్నని సమాంతర గీతలు ఆ దిశను చూపుతాయి. గురుడు సూర్యుని చుట్టూ ఎప్పుడూ ముందుకే కదులుతాడు; కానీ భూమి గురుడిని దాటే సమయంలో చుక్కల గీత వెనుకకు జరుగుతుంది. అందువల్ల గురుడు సింహ రాశి ప్రారంభాన్ని మూడు సార్లు దాటుతాడు: ${first}న ముందుకు, ${back}న వెనుకకు, ${last}న మళ్లీ ముందుకు. ఈసారి ఆ రాశిలోనే ఉంటాడు. 2027 గోదావరి పుష్కరాలు మూడవసారి దాటే రోజున మొదలవుతాయని ప్రకటించారు.`,
    },
};

const formatSpeed = (speed, t) => `${speed < 0 ? t.backward : t.forward} ${Math.abs(speed).toFixed(2)}°${t.perDay}`;

/** Jupiter's three crossings into Leo in 2026 and 2027, from above and as seen from Earth. */
export default function JupiterLoopModal({ ui, lang, onClose }) {
    const t = COPY[lang];
    const canvasRef = useRef(null);
    const { path, crossings, markers } = useMemo(() => {
        const samples = jupiterPath(localMidnightToJD(2026, 9, 1, ZONE), DAYS);
        const [enters, leaves, returns] = rasiCrossings(samples, LEO);
        return { path: samples, crossings: [enters, leaves, returns], markers: { enters, leaves, overtakes: overtakings(samples)[0], returns } };
    }, []);
    const { days, playing, speed, setSpeed, toggle, restart, jumpTo } = usePlayback(DAYS);

    const format = useMemo(() => {
        const locale = lang === 'te' ? 'te-IN' : 'en-US';
        const date = new Intl.DateTimeFormat(locale, { timeZone: ZONE, day: 'numeric', month: 'long', year: 'numeric' });
        const month = new Intl.DateTimeFormat(locale, { timeZone: ZONE, month: 'short' });
        return { date: (day) => date.format(fromJD(path[0].jd + day)), month: (day) => month.format(fromJD(path[0].jd + day)) };
    }, [lang, path]);

    useEffect(() => {
        drawJupiterLoop(canvasRef.current, {
            path,
            days,
            boundary: LEO * 30,
            crossings,
            ticks: TICK_DAYS.map((day) => ({ day, label: format.month(day) })),
            labels: {
                before: RASIS[lang][LEO - 1], after: RASIS[lang][LEO], view: t.view,
                tiltUp: t.tiltUp, tiltDown: t.tiltDown, start: t.start,
                sun: ui.sun, earth: ui.earth, jupiter: GRAHA_INFO.PLANET_5.name[lang],
            },
        });
    }, [path, days, crossings, format, lang, t, ui]);

    const now = pathAt(path, days);
    const activeMarker = Object.keys(markers).find((id) => Math.abs(days - markers[id]) < MARKER_TOLERANCE);

    return (
        <Modal label={t.title} onClose={onClose} className="max-w-2xl">
            <Stage ui={ui} canvasRef={canvasRef} playing={playing} onTogglePlay={toggle} onRestart={restart} onClose={onClose} badges={[t.scale]} />
            <div className="panel-scroll space-y-4 overflow-y-auto border-t p-4 sm:p-5">
                <h2 className="text-base font-bold leading-snug">{t.title}</h2>
                <Stats
                    items={[
                        { label: t.date, value: format.date(days) },
                        { label: t.place, value: `${rashiName(Math.floor(now.seen / 30), lang)}\n${formatDegInRasi(now.seen)}` },
                        { label: t.seen, value: formatSpeed(now.seenSpeed, t), tone: now.seenSpeed < 0 ? 'text-eclipse' : 'text-solar' },
                        { label: t.orbit, value: formatSpeed(now.orbitSpeed, t) },
                    ]}
                />
                <div>
                    <div className="field-label mb-1.5">{t.jump}</div>
                    <Segmented
                        value={activeMarker}
                        onChange={(id) => jumpTo(markers[id] + JUST_AFTER)}
                        options={Object.keys(markers).map((id) => ({ id, label: t.markers[id] }))}
                    />
                </div>
                <SpeedRange id="jupiter-speed" label={t.speed} value={speed} onChange={setSpeed} />
                <p className="border-t pt-3 text-[13px] leading-relaxed text-foreground/85">
                    <SkyText>{t.note(...crossings.map(format.date))}</SkyText>
                </p>
            </div>
        </Modal>
    );
}
