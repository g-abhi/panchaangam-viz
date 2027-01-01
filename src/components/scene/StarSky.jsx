import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { NAKSHATRAS } from '../../data/calendarNames.js';
import { CONSTELLATION_NAMES, figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '../../data/constellations.js';
import { OTHER_STARS, OTHER_STARS_OF, STARS } from '../../data/stars.js';
import { bodyOfTarget, sizeOfMagnitude, skyPosition, starPosition, starSize, starsOfFigure, starsOfTarget, symbolLines } from '../../lib/sky.js';
import { rashiName } from '../../lib/names.js';
import BodyLabel from './BodyLabel.jsx';
import { R_VIS_CONSTELLATION } from './sceneScale.js';
import SymbolBody from './SymbolBody.jsx';

const STAR_IDS = Object.keys(STARS);
const NAKSHATRA_STARS = new Set(Object.values(NAKSHATRA_FIGURES).flatMap(({ stars }) => stars));
const STAR_COLORS = {
    plain: new THREE.Color('#aeb9c9'),
    nakshatra: new THREE.Color('#cfe8fb'),
    lit: new THREE.Color('#ffe9a8'),
};
const SKY_FIGURE_CHAINS = SKY_FIGURES.map((figure) => ({ ...figure, chains: figureLines(figure) }));
const BODY_CHAINS = Object.fromEntries(NAKSHATRAS.en.map((_, i) => [`NAK_${i}`, [bodyOfTarget(`NAK_${i}`)]]));
const NO_RAYCAST = () => null;
const LABEL_GAP = 45;
const BELOW_RING = -120; // figures centered lower than this are named underneath
const LABEL_MAX_DISTANCE = 3800;
const CHOSEN_LABEL_MAX_DISTANCE = 6400; // the camera stands back for large figures

/** Lines along chains of stars. `lit` ones are thicker. */
const Lines = ({ chains, color, opacity, lit }) => {
    const points = useMemo(() => chains.flatMap((chain) => chain.slice(1).flatMap((id, i) => [
        starPosition(chain[i], R_VIS_CONSTELLATION), starPosition(id, R_VIS_CONSTELLATION),
    ])), [chains]);
    if (points.length === 0) return null;
    return <Line segments points={points} color={color} transparent opacity={opacity} depthWrite={false} lineWidth={lit ? 2.2 : 1} raycast={NO_RAYCAST} />;
};

const FIRST_FAINT = OTHER_STARS.findIndex(([, , magnitude]) => magnitude > 4.5);
const otherPosition = ([longitude, latitude]) => skyPosition([longitude, latitude], R_VIS_CONSTELLATION);

/** Some of OTHER_STARS as small spheres. */
const SmallStars = ({ stars, scale, color }) => {
    const ref = useRef();
    useLayoutEffect(() => {
        const matrix = new THREE.Matrix4();
        const tint = new THREE.Color();
        stars.forEach((star, i) => {
            const size = sizeOfMagnitude(star[2]) * scale;
            ref.current.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(...otherPosition(star)));
            ref.current.setColorAt(i, color ? tint.set(color) : tint.set('#aeb9c9').multiplyScalar(Math.min(0.75, 0.95 - 0.13 * star[2])));
        });
        ref.current.instanceMatrix.needsUpdate = true;
        ref.current.instanceColor.needsUpdate = true;
    }, [stars, scale, color]);
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, stars.length]} frustumCulled={false} raycast={NO_RAYCAST}>
            <icosahedronGeometry args={[1, 1]} />
            <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
    );
};

const BRIGHTER = OTHER_STARS.slice(0, FIRST_FAINT);
const FAINT_POSITIONS = new Float32Array(OTHER_STARS.slice(FIRST_FAINT).flatMap(otherPosition));
const FAINT_COLORS = new Float32Array(OTHER_STARS.slice(FIRST_FAINT).flatMap(([, , magnitude]) => Array(3).fill(0.42 - 0.14 * (magnitude - 4.5))));

/** The real stars outside the figures, kept small and dim so that the figures stand out. */
const OtherStars = () => (
    <>
        <SmallStars stars={BRIGHTER} scale={0.62} />
        <points frustumCulled={false} raycast={NO_RAYCAST}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[FAINT_POSITIONS, 3]} count={FAINT_POSITIONS.length / 3} array={FAINT_POSITIONS} itemSize={3} />
                <bufferAttribute attach="attributes-color" args={[FAINT_COLORS, 3]} count={FAINT_COLORS.length / 3} array={FAINT_COLORS} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={1.5} sizeAttenuation={false} vertexColors depthWrite={false} toneMapped={false} />
        </points>
    </>
);

/** The fainter stars that belong to a selected Rashi or Nakshatra. */
const MemberStars = ({ target }) => {
    const stars = useMemo(() => (OTHER_STARS_OF[target] ?? []).map((i) => OTHER_STARS[i]), [target]);
    return stars.length > 0 ? <SmallStars stars={stars} scale={0.85} color="#d8bd7c" /> : null;
};

/** The traditional symbol drawn over its stars. */
const SymbolOutline = ({ target }) => {
    const points = useMemo(() => symbolLines(target, R_VIS_CONSTELLATION).flatMap((line) =>
        line.slice(1).flatMap((point, i) => [line[i], point])), [target]);
    return <Line segments points={points} color={target.startsWith('NAK') ? '#d9eefc' : '#f6dfb0'} transparent opacity={0.75} depthWrite={false} lineWidth={1.5} raycast={NO_RAYCAST} />;
};

/** Name on the side of a figure away from the zodiac ring, or for a whole constellation (`sky`) on the other side. */
const FigureLabel = ({ target, sky, tone, maxDistance, children }) => {
    const position = useMemo(() => {
        const box = new THREE.Box3().setFromPoints([
            ...starsOfTarget(target).map((id) => starPosition(id, R_VIS_CONSTELLATION)),
            ...symbolLines(target, R_VIS_CONSTELLATION).flat(),
        ].map((point) => new THREE.Vector3(...point)));
        let isAbove = box.getCenter(new THREE.Vector3()).y > BELOW_RING;
        if (sky) {
            isAbove = !isAbove;
            for (const id of starsOfFigure(sky)) box.expandByPoint(new THREE.Vector3(...starPosition(id, R_VIS_CONSTELLATION)));
        }
        const center = box.getCenter(new THREE.Vector3());
        return [center.x, isAbove ? box.max.y + LABEL_GAP : box.min.y - LABEL_GAP, center.z];
    }, [target, sky]);
    return (
        <BodyLabel position={position} maxDistance={maxDistance} className={`pointer-events-none whitespace-nowrap text-[12px] ${tone}`}>
            {children}
        </BodyLabel>
    );
};

/**
 * The real stars behind the zodiac ring, in their true directions and drawn by true brightness.
 * The stars of each Nakshatra stand out; those of the Moon's Nakshatra and of every Nakshatra or
 * Rashi in `targets` are lit. The ones in `targets` also show
 * their symbol and name; without any, the Moon's Nakshatra is named. A constellation in `sky` is lit
 * and named too.
 */
function StarSky({ ui, lang, activeNak, sky, targets }) {
    const figureName = sky?.startsWith('FIGURE_') ? sky.slice(7) : null;
    const starsRef = useRef();
    const chosen = [...new Set(targets.filter((t) => /^(NAK|RASI)_/.test(t ?? '')))];
    const shown = [...new Set([`NAK_${activeNak}`, ...chosen])];
    const shownKey = shown.join();

    useLayoutEffect(() => {
        const lit = new Set(shownKey.split(',').flatMap(starsOfTarget));
        const body = new Set([...shownKey.split(',').flatMap(bodyOfTarget), ...starsOfFigure(sky)]);
        const matrix = new THREE.Matrix4();
        STAR_IDS.forEach((id, i) => {
            const size = starSize(id) * (lit.has(id) || body.has(id) ? 1.35 : 1);
            matrix.makeScale(size, size, size).setPosition(...starPosition(id, R_VIS_CONSTELLATION));
            starsRef.current.setMatrixAt(i, matrix);
            starsRef.current.setColorAt(i, lit.has(id) ? STAR_COLORS.lit : NAKSHATRA_STARS.has(id) || body.has(id) ? STAR_COLORS.nakshatra : STAR_COLORS.plain);
        });
        starsRef.current.instanceMatrix.needsUpdate = true;
        starsRef.current.instanceColor.needsUpdate = true;
    }, [shownKey, sky]);

    return (
        <group>
            <OtherStars />
            <instancedMesh ref={starsRef} args={[undefined, undefined, STAR_IDS.length]} frustumCulled={false} raycast={NO_RAYCAST}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshBasicMaterial toneMapped={false} />
            </instancedMesh>

            {SKY_FIGURE_CHAINS.map(({ name, rasi, chains }) => {
                const isShown = rasi !== undefined && shown.includes(`RASI_${rasi}`);
                const isPicked = name === figureName;
                return <Lines key={name} chains={chains} color={isShown ? '#e3a857' : isPicked ? '#d5dfec' : '#8494aa'} opacity={isShown || isPicked ? 0.9 : 0.35} lit={isShown || isPicked} />;
            })}
            {NAKSHATRAS.en.map((name, i) => {
                const isShown = shown.includes(`NAK_${i}`);
                return <Lines key={name} chains={NAKSHATRA_FIGURES[name].lines} color={isShown ? '#a5dcff' : '#86b9d6'} opacity={isShown ? 1 : 0.6} lit={isShown} />;
            })}

            {shown.filter((target) => bodyOfTarget(target).length > 0).map((target) => (
                <Lines key={target} chains={BODY_CHAINS[target]} color="#86b9d6" opacity={0.8} />
            ))}
            {chosen.map((target) => <MemberStars key={target} target={target} />)}
            {chosen.map((target) => <SymbolBody key={target} target={target} />)}
            {chosen.map((target) => <SymbolOutline key={target} target={target} />)}
            {figureName && (
                <FigureLabel target={targets[0]} sky={sky} maxDistance={CHOSEN_LABEL_MAX_DISTANCE} tone="text-foreground">
                    {ui.constellationOf.replace('{name}', CONSTELLATION_NAMES[figureName]?.[lang] ?? figureName)}
                </FigureLabel>
            )}
            {(chosen.length > 0 ? chosen : shown).map((target) => {
                const [kind, index] = target.split('_');
                const isNakshatra = kind === 'NAK';
                return (
                    <FigureLabel key={target} target={target} maxDistance={chosen.length > 0 ? CHOSEN_LABEL_MAX_DISTANCE : LABEL_MAX_DISTANCE} tone={isNakshatra ? 'text-lunar' : 'text-solar'}>
                        {isNakshatra
                            ? `${NAKSHATRAS[lang][index]} · ${NAKSHATRA_FIGURES[NAKSHATRAS.en[index]].label[lang]}`
                            : ui.starsOf.replace('{name}', rashiName(index, lang))}
                    </FigureLabel>
                );
            })}
        </group>
    );
}

export default memo(StarSky, (a, b) => a.lang === b.lang && a.activeNak === b.activeNak && a.sky === b.sky && a.targets.join() === b.targets.join());
