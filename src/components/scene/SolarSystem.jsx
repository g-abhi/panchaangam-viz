import { memo, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NAKSHATRAS, RASIS } from '../../data/calendarNames.js';
import { NAKSHATRA_CONSTELLATIONS } from '../../data/constellations.js';
import { PLANET_DATA } from '../../data/planets.js';
import { UI_STRINGS } from '../../data/uiStrings.js';
import { norm } from '../../lib/angles.js';
import { siderealFlags, swe } from '../../lib/ephemeris.js';
import { computePanchanga } from '../../lib/panchanga.js';
import { REAL_TIME_SPEED } from '../../lib/speed.js';
import BodyLabel from './BodyLabel.jsx';
import Constellation from './Constellation.jsx';
import EclipseShadowCone from './EclipseShadowCone.jsx';
import HighlightBeam from './HighlightBeam.jsx';
import LunarNodes from './LunarNodes.jsx';
import OrbitalTrail from './OrbitalTrail.jsx';
import PlanetOrbit from './PlanetOrbit.jsx';
import SunCorona from './SunCorona.jsx';
import { useBodyTextures } from './textures.js';
import TithiElongationArc from './TithiElongationArc.jsx';
import ZodiacWheel from './ZodiacWheel.jsx';
import {
    auToVisual, R_EARTH, R_MOON, R_MOON_ORBIT, R_SUN_VIS, R_VIS_CONSTELLATION, R_VIS_NAK, R_VIS_RASI,
} from './sceneScale.js';

const SOLAR_COLOR = '#e3a857';
const LUNAR_COLOR = '#86b9d6';
// Brightens the dark texture so the Moon stands out from the black sky; the night side stays darker.
const MOON_TINT = new THREE.Color().setScalar(2);
const MOON_MEAN_DISTANCE_AU = 0.002569;
const PANEL_UPDATE_SECONDS = 0.15;

/**
 * The 3D model and the simulation clock.
 *
 * Body positions are recomputed every frame; the calendar values shown in the panel are heavier
 * (root-finding, eclipse search) and are sent through `onUpdate` about six times a second.
 *
 * `eclipseType` is 'SOLAR' or 'LUNAR' only while the shadow is actually falling.
 */
function SolarSystem({ speed, paused, anchor, location, lang, onUpdate, targetsRef, onFocus, focusTarget, eclipseType, highlightedLimb }) {
    const sunMesh = useRef();
    const earthOrbit = useRef();
    const earthTiltRef = useRef();
    const earthMesh = useRef();
    const moonOrbit = useRef();
    const moonMesh = useRef();
    const sunBeamRef = useRef();
    const sunBeamMeshRef = useRef();
    const moonBeamRef = useRef();
    const moonBeamMeshRef = useRef();
    const nodeGroupRef = useRef();
    const simJDRef = useRef(anchor.jd);
    const lastUiUpdateRef = useRef(0);
    const elapsed = useRef(0);
    const last = useRef(null);
    const earthPosVecRef = useRef(new THREE.Vector3());
    const dayCacheRef = useRef({});

    const ui = UI_STRINGS[lang];

    const [activeRasi, setActiveRasi] = useState(0);
    const [activeNak, setActiveNak] = useState(0);
    const [hoverTarget, setHoverTarget] = useState(null);
    const [activePada, setActivePada] = useState(0);
    const [liveSky, setLiveSky] = useState({ sun: 0, moon: 0, tithi: '' });

    // Refs drive smooth per-frame motion; the state copies feed trails and labels.
    const [planetPos, setPlanetPos] = useState({});
    const [nodePos, setNodePos] = useState({ rahu: 0, ketu: 0 });
    const planetPosRef = useRef({});
    const nodePosRef = useRef({ rahu: 0, ketu: 0 });

    const [earthMap, sunMap, moonMap, mercuryMap, venusMap, marsMap, jupiterMap, saturnMap] = useBodyTextures();

    const planetTextures = {
        2: mercuryMap,
        3: venusMap,
        4: marsMap,
        5: jupiterMap,
        6: saturnMap
    };

    // A new anchor restarts the clock from that instant.
    useEffect(() => {
        elapsed.current = 0;
        lastUiUpdateRef.current = 0;
    }, [anchor]);

    // A new place or language keeps the simulated time and only refreshes the panel.
    useEffect(() => {
        lastUiUpdateRef.current = 0;
    }, [location, lang]);

    useFrame(() => {
        const now = performance.now() / 1000;
        if (!last.current) { last.current = now; return; }
        // Fast simulations must not leap after a stall or a hidden tab, but at real-time speed
        // the clock has to catch up or "Live" would drift behind the actual time.
        const isRealTime = Math.abs(speed - REAL_TIME_SPEED) < REAL_TIME_SPEED * 0.01;
        const delta = isRealTime ? now - last.current : Math.min(now - last.current, 0.1);
        last.current = now;

        if (!paused) {
            elapsed.current += delta * speed;
        }

        const simJD = anchor.jd + elapsed.current;
        simJDRef.current = simJD;

        const flags = siderealFlags();
        const helioFlags = flags | swe.SEFLG_HELCTR;

        const sunPos = swe.calc_ut(simJD, swe.SE_SUN, flags);
        const moonPos = swe.calc_ut(simJD, swe.SE_MOON, flags);

        for (const { id } of PLANET_DATA) {
            const res = swe.calc_ut(simJD, id, helioFlags);
            planetPosRef.current[id] = { long: norm(res[0]), dist: res[2] };
        }
        const rahu = norm(swe.calc_ut(simJD, swe.SE_MEAN_NODE, flags)[0]);
        nodePosRef.current.rahu = rahu;
        nodePosRef.current.ketu = norm(rahu + 180);

        const sun = norm(sunPos[0]);
        const moon = norm(moonPos[0]);

        // Update active indices and precise degrees
        const rIdx = Math.floor(sun / 30);
        if (rIdx !== activeRasi) setActiveRasi(rIdx);
        const nIdx = Math.floor(moon / (360 / 27));
        if (nIdx !== activeNak) setActiveNak(nIdx);
        const pIdx = Math.floor((moon % (360 / 27)) / (360 / 108));
        if (pIdx !== activePada) setActivePada(pIdx);

        // Update Sun & Moon beams to account for parallax
        const R_BEAM = R_VIS_CONSTELLATION;

        if (targetsRef.current?.earth) {
            const earthPos = earthPosVecRef.current;
            targetsRef.current.earth.getWorldPosition(earthPos);

            // 1. Sun Beam (Geocentric Rashi)
            if (sunBeamRef.current) {
                sunBeamRef.current.position.copy(earthPos);
                const sunRad = THREE.MathUtils.degToRad(sun);
                const targetSunX = R_BEAM * Math.cos(sunRad);
                const targetSunZ = -R_BEAM * Math.sin(sunRad);
                const dSunX = targetSunX - earthPos.x;
                const dSunZ = targetSunZ - earthPos.z;
                const distSun = Math.sqrt(dSunX * dSunX + dSunZ * dSunZ);
                sunBeamRef.current.rotation.y = Math.atan2(-dSunZ, dSunX);

                if (sunBeamMeshRef.current) {
                    const offset = R_EARTH; // Earth radius offset
                    const height = distSun - offset;
                    sunBeamMeshRef.current.scale.y = height / (R_BEAM - offset);
                    sunBeamMeshRef.current.position.x = offset + height / 2;
                }
            }

            // 2. Moon Beam (Geocentric Nakshatra)
            // Aim directly at R_VIS_NAK so the beam crosses the Nakshatra wheel at the exact
            // geocentric Moon longitude (avoiding parallax shift from aiming at R_VIS_CONSTELLATION).
            if (moonBeamRef.current) {
                moonBeamRef.current.position.copy(earthPos);
                const moonRad = THREE.MathUtils.degToRad(moon);
                const targetMoonX = R_VIS_NAK * Math.cos(moonRad);
                const targetMoonZ = -R_VIS_NAK * Math.sin(moonRad);
                const dMoonX = targetMoonX - earthPos.x;
                const dMoonZ = targetMoonZ - earthPos.z;
                const distMoon = Math.sqrt(dMoonX * dMoonX + dMoonZ * dMoonZ);
                const beamRot = Math.atan2(-dMoonZ, dMoonX);
                moonBeamRef.current.rotation.y = beamRot;

                if (moonBeamMeshRef.current) {
                    const offset = R_EARTH; // Earth radius offset
                    const height = distMoon - offset;
                    moonBeamMeshRef.current.scale.y = height / (R_BEAM - offset);
                    moonBeamMeshRef.current.position.x = offset + height / 2;
                }

                // Sync Moon Orbit mesh to follow this beam exactly (eliminates parallax drift)
                if (moonOrbit.current && earthOrbit.current) {
                    moonOrbit.current.rotation.y = beamRot - earthOrbit.current.rotation.y;
                }
            }
        }

        if (now - lastUiUpdateRef.current >= PANEL_UPDATE_SECONDS) {
            lastUiUpdateRef.current = now;
            const panchanga = computePanchanga(simJD, location, lang, dayCacheRef.current);
            setPlanetPos({ ...planetPosRef.current });
            setNodePos({ ...nodePosRef.current });
            setLiveSky({ sun, moon, tithi: panchanga.tithi });
            onUpdate(panchanga);
        }

        // Move the 3D bodies
        // 1. Earth Orbit (Prograde CCW)
        if (earthOrbit.current) {
            // Earth is at longitude sun+180 relative to Sun
            earthOrbit.current.rotation.y = THREE.MathUtils.degToRad(sun + 180);

            // Dynamic distance (Ellipticity) - sqrt-compressed AU scaling
            const r = auToVisual(sunPos[2]);
            // The Earth Unit is the first child group
            const earthUnit = earthOrbit.current.children[0];
            if (earthUnit) earthUnit.position.set(r, 0, 0);
        }

        // 2. Earth Axial Tilt (fixed in inertial space pointing toward Polaris) & Sidereal Rotation
        const ayanamsaDeg = swe.get_ayanamsa_ut(simJD);
        if (earthTiltRef.current) {
            // Cancel earthOrbit rotation and align to tropical vernal equinox frame so
            // the 23.439° tilt points consistently toward Polaris year-round (exact seasons).
            earthTiltRef.current.rotation.y = THREE.MathUtils.degToRad(-(sun + 180) - ayanamsaDeg);
        }
        if (earthMesh.current) {
            const gst = swe.sidtime(simJD); // Hours GMST
            // Inside the tropical inertial frame, Earth rotates by exact GMST:
            // prograde CCW (increasing Y), 23h 56m 4.091s sidereal day, 24h solar day.
            earthMesh.current.rotation.y = THREE.MathUtils.degToRad(gst * 15);
        }

        // 3. Moon distance (its direction was set together with the beam above)
        if (moonOrbit.current) {
            const mR = R_MOON_ORBIT * (moonPos[2] / MOON_MEAN_DISTANCE_AU);
            const moonMeshGroup = moonOrbit.current.children[0];
            if (moonMeshGroup) moonMeshGroup.position.set(mR, 0, 0);
        }

        // 4. Moon Axial Rotation (Synchronous)
        if (moonMesh.current) {
            // Face always towards Earth - with 180 flip to align with position logic
            moonMesh.current.rotation.y = Math.PI;
        }

        // 5. Sun Axial Rotation (Deterministic sidereal equatorial period = 25.05 days)
        if (sunMesh.current) {
            sunMesh.current.rotation.y = ((simJD - 2451545.0) / 25.05) * (Math.PI * 2);
        }

        // 6. Node Group Rotation (Stabilize frame to Ecliptic)
        if (nodeGroupRef.current) {
            nodeGroupRef.current.rotation.y = -THREE.MathUtils.degToRad(sun + 180);
        }

    });

    // Pointing at a value in the panel shows the Padas of the Nakshatra or Rasi it names.
    const panelTarget = { nakshatra: `NAK_${activeNak}`, rasi: `RASI_${activeRasi}`, moonRasi: `RASI_${Math.floor(liveSky.moon / 30)}` }[highlightedLimb] ?? null;

    return (
        <group>
            {/* Sun + Corona */}
            <group>
                <SunCorona radius={R_SUN_VIS} />
                <mesh ref={sunMesh} onClick={(e) => { e.stopPropagation(); onFocus?.('SUN'); }}>
                    <sphereGeometry args={[R_SUN_VIS, 64, 64]} />
                    <meshStandardMaterial
                        map={sunMap}
                        emissiveMap={sunMap}
                        emissive="#FF8C00"
                        emissiveIntensity={1}
                        toneMapped={true}
                    />
                    <BodyLabel position={[0, R_SUN_VIS + 3, 0]} selected={focusTarget === 'SUN'} onClick={() => onFocus('SUN')}>{ui.sun}</BodyLabel>
                </mesh>
            </group>
            <pointLight intensity={0.8} distance={0} decay={0} color="#fffaed" />
            <hemisphereLight intensity={0.25} groundColor="#111111" color="#ffffff" />
            {/* Rasi Wheel (Around Sun) - Outer Ring */}
            <ZodiacWheel
                radius={R_VIS_RASI}
                segments={12}
                labels={RASIS[lang]}
                dataKeys={RASIS.en}
                color={SOLAR_COLOR}
                occupantLabel={ui.sun}
                activeIndex={activeRasi}
                labelSize={12.5}
                bandWidth={44}
                focused={highlightedLimb === 'rasi'}
                dimmed={highlightedLimb === 'nakshatra' || highlightedLimb === 'tithi'}
                targetPrefix="rasi"
                onHover={setHoverTarget}
                targetsRef={targetsRef}
                onFocus={onFocus}
                focusTarget={focusTarget}
            />

            {/* Sun Position Beam (Geocentric - from Earth) */}
            <group ref={sunBeamRef}>
                <HighlightBeam
                    angle={0}
                    radius={R_VIS_CONSTELLATION}
                    color={SOLAR_COLOR}
                    active={true}
                    beamMeshRef={sunBeamMeshRef}
                    offset={R_EARTH}
                    beamWidth={highlightedLimb === 'rasi' || highlightedLimb === 'tithi' ? 8.5 : 5.5}
                />
            </group>

            {/* Nakshatra Wheel (Around Sun) - Inner Ring */}
            <ZodiacWheel
                radius={R_VIS_NAK}
                segments={27}
                labels={NAKSHATRAS[lang]}
                dataKeys={NAKSHATRAS.en}
                color={LUNAR_COLOR}
                occupantLabel={ui.moon}
                activeIndex={activeNak}
                activePada={activePada}
                labelSize={11.5}
                showPadas={true}
                bandWidth={44}
                focused={highlightedLimb === 'nakshatra' || highlightedLimb === 'moonRasi'}
                dimmed={highlightedLimb === 'rasi'}
                targetPrefix="nak"
                onHover={setHoverTarget}
                padaTargets={[focusTarget, panelTarget]}
                hoverTarget={hoverTarget}
                markedPada={Math.floor(liveSky.sun / (10 / 3))}
                targetsRef={targetsRef}
                onFocus={onFocus}
                focusTarget={focusTarget}
            />

            {/* Dynamic Moon Beam projection from Earth */}
            <group ref={moonBeamRef}>
                <HighlightBeam
                    angle={0}
                    radius={R_VIS_CONSTELLATION}
                    color={LUNAR_COLOR}
                    active={true}
                    beamMeshRef={moonBeamMeshRef}
                    offset={R_EARTH} // Earth radius
                    beamWidth={highlightedLimb === 'nakshatra' || highlightedLimb === 'moonRasi' || highlightedLimb === 'tithi' ? 6.5 : 3.5}
                />
            </group>

            {/* Other Planets (Heliocentric) */}
            {PLANET_DATA.map(p => (
                <PlanetOrbit
                    key={p.id}
                    data={p}
                    map={planetTextures[p.id]}
                    ephemeris={planetPos[p.id]}
                    ephemerisRef={planetPosRef}
                    lang={lang}
                    simJDRef={simJDRef}
                    onFocus={onFocus}
                    targetsRef={targetsRef}
                    focusTarget={focusTarget}
                />
            ))}

            {/* Earth Unit */}
            <group ref={earthOrbit}>
                <group> {/* Earth Unit Container moved by distance */}
                    {/* Earth Axis tilt (23.439° fixed toward Polaris in tropical inertial frame) */}
                    <group ref={earthTiltRef}>
                        <group rotation={[-0.40909, 0, 0]}>
                            <mesh ref={(el) => { earthMesh.current = el; if (targetsRef) targetsRef.current.earth = el; }} onClick={(e) => { e.stopPropagation(); onFocus?.('EARTH'); }}>
                                <sphereGeometry args={[R_EARTH, 64, 64]} />
                                <meshPhysicalMaterial
                                    map={earthMap}
                                    roughness={0.4}
                                    metalness={0.1}
                                    clearcoat={0.3}
                                    clearcoatRoughness={0.1}
                                />
                                <BodyLabel position={[0, R_EARTH + 2, 0]} selected={focusTarget === 'EARTH'} onClick={() => onFocus('EARTH')}>{ui.earth}</BodyLabel>
                            </mesh>
                        </group>
                    </group>

                    {/* Rahu / Ketu + Live Tithi Elongation Arc + Moon Trail (Geocentric - orbiting Earth) */}
                    <group ref={nodeGroupRef}>
                        <LunarNodes nodePos={nodePos} nodePosRef={nodePosRef} lang={lang} onFocus={onFocus} focusTarget={focusTarget} targetsRef={targetsRef} />
                        <TithiElongationArc
                            sunLong={liveSky.sun}
                            moonLong={liveSky.moon}
                            tithiLabel={liveSky.tithi}
                            lang={lang}
                            active={highlightedLimb === 'tithi'}
                            onFocus={onFocus}
                            focusTarget={focusTarget}
                            targetsRef={targetsRef}
                        />
                        <OrbitalTrail
                            radius={R_MOON_ORBIT}
                            angleDeg={liveSky.moon}
                            arcDeg={65}
                            color={eclipseType === 'LUNAR' ? '#f87171' : '#e2e8f0'}
                            opacity={0.75}
                        />
                    </group>

                    {/* Lunar Eclipse Shadow Cone extending from Earth away from Sun */}
                    {eclipseType === 'LUNAR' && <EclipseShadowCone type="LUNAR" />}

                    <group ref={moonOrbit}>
                        <mesh ref={(el) => { moonMesh.current = el; if (targetsRef) targetsRef.current.moon = el; }} position={[R_MOON_ORBIT, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('MOON'); }}>
                            <sphereGeometry args={[R_MOON, 32, 32]} />
                            <meshStandardMaterial
                                map={moonMap}
                                color={eclipseType === 'LUNAR' ? '#ef4444' : MOON_TINT}
                                roughness={0.9}
                                metalness={0.1}
                                emissiveMap={eclipseType === 'LUNAR' ? null : moonMap}
                                emissive={eclipseType === 'LUNAR' ? '#991b1b' : '#ffffff'}
                                emissiveIntensity={eclipseType === 'LUNAR' ? 0.5 : 0.12}
                            />
                            <BodyLabel position={[0, 0, 0]} bodyRadius={R_MOON} outwardFrom={moonOrbit} selected={focusTarget === 'MOON'} onClick={() => onFocus('MOON')}>{ui.moon}</BodyLabel>
                        </mesh>
                        {eclipseType === 'SOLAR' && (
                            <group position={[R_MOON_ORBIT, 0, 0]}>
                                <EclipseShadowCone type="SOLAR" />
                            </group>
                        )}
                    </group>

                    {/* Moon Orbit Trajectory (Relative to Earth) */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[R_MOON_ORBIT - 0.08, R_MOON_ORBIT + 0.08, 64]} />
                        <meshStandardMaterial
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={0.5}
                            opacity={0.5}
                            transparent
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                </group>
            </group>

            {/* Earth Orbit Trajectory (Avg radius) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[auToVisual(1.0) - 0.45, auToVisual(1.0) + 0.45, 128]} />
                <meshStandardMaterial
                    color="#60a5fa"
                    emissive="#60a5fa"
                    emissiveIntensity={0.6}
                    opacity={0.6}
                    transparent
                    side={THREE.DoubleSide}
                />
            </mesh>

            <ambientLight intensity={0.25} />

            {/* Master Celestial Sky (Uniform Stars) */}
            {/* 1. Nakshatra Layer (High Res) */}
            {NAKSHATRAS.en.map((key, i) => {
                const angleStep = (Math.PI * 2) / 27;
                const angle = (i + 0.5) * angleStep;
                const isSelected = i === activeNak;
                const data = NAKSHATRA_CONSTELLATIONS[key];
                const points = data?.points || [[0.5, 0.5]];
                const yogataras = data?.yogataras || [];

                return (
                    <group key={`sky-nak-${i}`} rotation={[0, angle, 0]}>
                        <group position={[R_VIS_CONSTELLATION, 0, 0]}>
                            <Constellation
                                points={points}
                                edges={data?.edges}
                                label={data?.label}
                                active={isSelected}
                                scale={44}
                                yogataras={yogataras}
                            />
                        </group>
                    </group>
                );
            })}
        </group>
    );
}

// The panel re-renders several times a second; the scene only needs to when its props change.
export default memo(SolarSystem);
