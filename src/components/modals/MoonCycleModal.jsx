import { useEffect, useRef, useState } from 'react';
import SkyText from '@/components/SkyText';
import usePlayback from '@/hooks/usePlayback';
import { Segmented, SpeedRange, Stage, Stats } from './AnimationUi';
import Modal from './Modal';
import {
    EARTH_SIDEREAL_YEAR_DAYS, SIDEREAL_MONTH_DAYS, SYNODIC_MONTH_DAYS, drawMoonCycle, getPhaseInfo,
} from './drawMoonCycle';

const MAX_DAYS = SYNODIC_MONTH_DAYS * 1.04;
const MARKERS = { start: 0, sidereal: SIDEREAL_MONTH_DAYS, synodic: SYNODIC_MONTH_DAYS };
const MARKER_TOLERANCE = MAX_DAYS * 0.025;

const COPY = {
    en: {
        title: 'Sidereal month, synodic month and tidal locking',
        earthMoved: 'Earth has moved',
        angularScale: 'Angles to scale',
        elapsed: 'Elapsed',
        sidereal: 'Sidereal month',
        synodic: 'Synodic month',
        angle: 'Orbit angle',
        day: 'd',
        spin: 'Moon’s spin',
        locked: 'Tidally locked (real)',
        unlocked: 'No spin (imaginary)',
        speed: 'Animation speed',
        jump: 'Jump to',
        markers: { start: 'New Moon', sidereal: '27.32 d: same star', synodic: '29.53 d: next New Moon' },
        lockedNote: 'The red arrow marks the near side. It always points at Earth because the Moon turns once on its axis, relative to the stars, in one 27.32-day orbit. Meanwhile Earth moves about 27° around the Sun, so the Moon needs about 2.21 more days to line up with the Sun again. That is why the lunar month (Maasa) is 29.53 days.',
        unlockedNote: 'If the Moon did not spin, the purple arrow would keep pointing at the same star, and by Full Moon we would see the far side. The real Moon turns once per orbit, so we never do.',
    },
    te: {
        title: 'నక్షత్ర మాసం, చాంద్రమాసం, టైడల్ లాకింగ్',
        earthMoved: 'భూమి కదిలిన కోణం',
        angularScale: 'కోణాలు నిజ నిష్పత్తిలో',
        elapsed: 'గడిచిన రోజులు',
        sidereal: 'నక్షత్ర మాసం',
        synodic: 'చాంద్రమాసం (synodic)',
        angle: 'కక్ష్యా కోణం',
        day: 'రో.',
        spin: 'చంద్రుని భ్రమణం',
        locked: 'టైడల్ లాక్ (వాస్తవం)',
        unlocked: 'భ్రమణం లేకుండా (ఊహ)',
        speed: 'యానిమేషన్ వేగం',
        jump: 'ఇక్కడికి వెళ్లండి',
        markers: { start: 'అమావాస్య', sidereal: '27.32 రో.: అదే నక్షత్రం', synodic: '29.53 రో.: తదుపరి అమావాస్య' },
        lockedNote: 'ఎరుపు బాణం చంద్రుని సమీప వైపును చూపుతుంది. చంద్రుడు 27.32 రోజుల ఒక ప్రదక్షిణలో తన చుట్టూ తాను ఒక్కసారి తిరుగుతాడు కాబట్టి అది ఎప్పుడూ భూమి వైపే ఉంటుంది. ఆ సమయంలో భూమి సూర్యుని చుట్టూ సుమారు 27° కదులుతుంది; అందుకే చంద్రుడు మళ్లీ సూర్యునితో ఒకే వరుసలోకి రావడానికి మరో 2.21 రోజులు పడుతుంది. అందువల్ల చాంద్రమాసం 29.53 రోజులు.',
        unlockedNote: 'చంద్రుడు తన చుట్టూ తాను తిరగకపోతే ఊదా బాణం ఎప్పుడూ ఒకే నక్షత్రం వైపు ఉంటుంది; పూర్ణిమ నాటికి చంద్రుని అవతలి వైపు మనకు కనిపించేది. నిజానికి చంద్రుడు ఒక ప్రదక్షిణకు ఒకసారి తిరుగుతాడు కాబట్టి అలా జరగదు.',
    },
};

export default function MoonCycleModal({ ui, lang, onClose }) {
    const t = COPY[lang];
    const canvasRef = useRef(null);
    const [tidallyLocked, setTidallyLocked] = useState(true);
    const { days, playing, speed, setSpeed, toggle, restart, jumpTo } = usePlayback(MAX_DAYS);

    useEffect(() => {
        drawMoonCycle(canvasRef.current, { progressDays: days, tidallyLocked, lang });
    }, [days, tidallyLocked, lang]);

    const phase = getPhaseInfo((days / SYNODIC_MONTH_DAYS) * 360, lang);
    const activeMarker = Object.keys(MARKERS).find((id) => Math.abs(days - MARKERS[id]) < MARKER_TOLERANCE);

    return (
        <Modal label={t.title} onClose={onClose} className="max-w-2xl">
            <Stage
                ui={ui}
                canvasRef={canvasRef}
                playing={playing}
                onTogglePlay={toggle}
                onRestart={restart}
                onClose={onClose}
                badges={[`${t.earthMoved}: ${((days / EARTH_SIDEREAL_YEAR_DAYS) * 360).toFixed(1)}°`, t.angularScale]}
            />
            <div className="panel-scroll space-y-4 overflow-y-auto border-t p-4 sm:p-5">
                <h2 className="text-base font-bold leading-snug">{t.title}</h2>
                <Stats
                    items={[
                        { label: t.elapsed, value: `${days.toFixed(2)} ${t.day}` },
                        { label: t.sidereal, value: `27.32 ${t.day}`, tone: 'text-lunar' },
                        { label: t.synodic, value: `29.53 ${t.day}`, tone: 'text-solar' },
                        { label: `${t.angle} · ${ui.tithi}`, value: `${Math.round((days / SIDEREAL_MONTH_DAYS) * 360)}° · ${phase.pakshaLabel}` },
                    ]}
                />
                <div className="grid items-end gap-4 sm:grid-cols-2">
                    <div>
                        <div className="field-label mb-1.5">{t.spin}</div>
                        <Segmented
                            value={tidallyLocked ? 'locked' : 'unlocked'}
                            onChange={(id) => setTidallyLocked(id === 'locked')}
                            options={[{ id: 'locked', label: t.locked }, { id: 'unlocked', label: t.unlocked }]}
                        />
                    </div>
                    <SpeedRange id="moon-speed" label={t.speed} value={speed} onChange={setSpeed} />
                </div>
                <div>
                    <div className="field-label mb-1.5">{t.jump}</div>
                    <Segmented
                        value={activeMarker}
                        onChange={(id) => jumpTo(MARKERS[id])}
                        options={Object.keys(MARKERS).map((id) => ({ id, label: t.markers[id] }))}
                    />
                </div>
                <p className="border-t pt-3 text-[13px] leading-relaxed text-foreground/85"><SkyText>{tidallyLocked ? t.lockedNote : t.unlockedNote}</SkyText></p>
            </div>
        </Modal>
    );
}
