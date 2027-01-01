import { useEffect, useRef, useState } from 'react';
import SkyText from '@/components/SkyText';
import { Select } from '@/components/ui/select';
import { SIDEREAL_SOLAR_PLANETS, computeSolarDayDays, formatDayDuration } from '@/data/astrologyData';
import usePlayback from '@/hooks/usePlayback';
import { Segmented, SpeedRange, Stage, Stats } from './AnimationUi';
import Modal from './Modal';
import { drawSiderealDay, getLocalPhaseLabel } from './drawSiderealDay';

const COPY = {
    en: {
        title: 'Sidereal day and solar day',
        orbit: 'orbit',
        tilt: 'Axial tilt',
        magnified: 'Orbit exaggerated for clarity',
        spinAngle: 'Spin angle',
        sidereal: 'Sidereal day',
        solar: 'Solar day',
        revolution: 'One orbit of the Sun',
        planet: 'Planet',
        speed: 'Animation speed',
        jump: 'Jump to',
        trueScale: 'Show true orbital scale',
        magnify: 'Exaggerate the orbit',
        years: 'Earth years',
        days: 'Earth days',
        markers: { start: 'Noon at the start', star: '360°: same star', sun: 'Sun overhead again' },
        trueScaleNote: (planet, degrees) => `At true scale, ${planet} moves only ${degrees}° along its orbit in one rotation, so it seems to stay at the start. Exaggerate the orbit to see the difference between the two days.`,
    },
    te: {
        title: 'నక్షత్ర దినం, సౌర దినం',
        orbit: 'కక్ష్య',
        tilt: 'అక్ష వంపు',
        magnified: 'స్పష్టత కోసం కక్ష్యా చలనం పెంచి చూపబడింది',
        spinAngle: 'భ్రమణ కోణం',
        sidereal: 'నక్షత్ర దినం',
        solar: 'సౌర దినం',
        revolution: 'ఒక సూర్య ప్రదక్షిణ',
        planet: 'గ్రహం',
        speed: 'యానిమేషన్ వేగం',
        jump: 'ఇక్కడికి వెళ్లండి',
        trueScale: 'నిజ నిష్పత్తిలో చూపు',
        magnify: 'కక్ష్యా చలనాన్ని పెంచి చూపు',
        years: 'భూమి సం.',
        days: 'భూమి రో.',
        markers: { start: 'ప్రారంభ మధ్యాహ్నం', star: '360°: అదే నక్షత్రం', sun: 'మళ్లీ నడినెత్తిన సూర్యుడు' },
        trueScaleNote: (planet, degrees) => `నిజ నిష్పత్తిలో, ఒక భ్రమణంలో ${planet} కక్ష్యలో ${degrees}° మాత్రమే కదులుతుంది; అందుకే ప్రారంభ స్థానంలోనే ఉన్నట్లు కనిపిస్తుంది. రెండు దినాల మధ్య తేడా చూడటానికి కక్ష్యా చలనాన్ని పెంచి చూపండి.`,
    },
};

export default function SiderealSolarModal({ ui, lang, initialPlanetId, onClose }) {
    const t = COPY[lang];
    const canvasRef = useRef(null);
    const [planetId, setPlanetId] = useState(initialPlanetId);
    const [exaggerate, setExaggerate] = useState(true);

    const planet = SIDEREAL_SOLAR_PLANETS.find((p) => p.id === planetId) ?? SIDEREAL_SOLAR_PLANETS[1];
    const siderealDays = Math.abs(planet.siderealDays);
    const solarDays = computeSolarDayDays(planet.siderealDays, planet.orbitalDays);
    const spinDir = planet.siderealDays < 0 ? -1 : 1; // −1: retrograde (clockwise)
    const canExaggerate = planet.orbitVisualFactor > 1;
    const effectiveOrbitalDays = canExaggerate && exaggerate
        ? planet.orbitalDays / planet.orbitVisualFactor
        : planet.orbitalDays;
    // When the Sun returns overhead in the drawing (differs from the real value if exaggerated).
    const drawnSolarDays = 1 / Math.abs(1 / planet.siderealDays - 1 / effectiveOrbitalDays);

    const maxDays = Math.max(siderealDays, drawnSolarDays) * 1.08;
    const { days, playing, speed, setSpeed, toggle, restart, jumpTo } = usePlayback(maxDays);

    useEffect(() => {
        drawSiderealDay(canvasRef.current, { planet, progressDays: days, effectiveOrbitalDays, spinDir, lang });
    }, [planet, days, effectiveOrbitalDays, spinDir, lang]);

    const markers = { start: 0, star: siderealDays, sun: drawnSolarDays };
    const activeMarker = Object.keys(markers).find((id) => Math.abs(days - markers[id]) < maxDays * 0.03);
    const hourAngle = (days / planet.siderealDays - days / effectiveOrbitalDays) * spinDir * 360;
    const orbitLength = planet.orbitalDays >= 1000
        ? `${(planet.orbitalDays / 365.256).toFixed(2)} ${t.years}`
        : `${planet.orbitalDays.toFixed(2)} ${t.days}`;

    return (
        <Modal label={t.title} onClose={onClose} className="max-w-2xl">
            <Stage
                ui={ui}
                canvasRef={canvasRef}
                playing={playing}
                onTogglePlay={toggle}
                onRestart={restart}
                onClose={onClose}
                badges={[
                    `${planet.name[lang]} · ${t.tilt} ${planet.axialTilt}°`,
                    canExaggerate && exaggerate && t.magnified,
                ]}
            />
            <div className="panel-scroll space-y-4 overflow-y-auto border-t p-4 sm:p-5">
                <h2 className="text-base font-bold leading-snug">{t.title}</h2>
                <Stats
                    items={[
                        { label: t.spinAngle, value: `${Math.round((days / siderealDays) * 360)}° · ${getLocalPhaseLabel(hourAngle, lang)}` },
                        { label: t.sidereal, value: formatDayDuration(siderealDays), tone: 'text-lunar' },
                        { label: t.solar, value: formatDayDuration(solarDays), tone: 'text-solar' },
                        { label: <SkyText key="orbit">{t.revolution}</SkyText>, value: orbitLength },
                    ]}
                />
                <div className="grid items-end gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="day-planet" className="field-label">{t.planet}</label>
                        <Select
                            id="day-planet"
                            value={planetId}
                            onChange={(e) => { setPlanetId(e.target.value); restart(); }}
                            wrapperClassName="mt-1.5 flex"
                            className="h-9 bg-background leading-[34px]"
                        >
                            {SIDEREAL_SOLAR_PLANETS.map((p) => <option key={p.id} value={p.id}>{p.label[lang]}</option>)}
                        </Select>
                    </div>
                    <SpeedRange id="day-speed" label={t.speed} value={speed} onChange={setSpeed} />
                </div>
                <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                        <span className="field-label">{t.jump}</span>
                        {canExaggerate && (
                            <button type="button" onClick={() => { setExaggerate(!exaggerate); restart(); }} className="text-xs font-medium text-primary hover:underline">
                                {exaggerate ? t.trueScale : t.magnify}
                            </button>
                        )}
                    </div>
                    <Segmented
                        value={activeMarker}
                        onChange={(id) => jumpTo(markers[id])}
                        options={Object.keys(markers).map((id) => ({ id, label: t.markers[id] }))}
                    />
                </div>
                <p className="border-t pt-3 text-[13px] leading-relaxed text-foreground/85">
                    <SkyText>
                        {canExaggerate && !exaggerate
                            ? t.trueScaleNote(planet.name[lang], ((360 * siderealDays) / planet.orbitalDays).toFixed(2))
                            : planet.note[lang]}
                    </SkyText>
                </p>
            </div>
        </Modal>
    );
}
