import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { GRAHA_INFO, formatDegInRasi } from '../../data/astrologyData.js';
import { RASIS } from '../../data/calendarNames.js';
import { norm } from '../../lib/angles.js';
import { siderealFlags, swe } from '../../lib/ephemeris.js';
import BodyLabel from './BodyLabel.jsx';
import { R_EARTH, R_VIS_RASI } from './sceneScale.js';

const RASI_BAND = 44;
const LABEL_UPDATE_SECONDS = 0.15;
const NO_RAYCAST = () => null;

/** Sidereal longitude seen from Earth, which decides the Rasi. */
const longitudeOf = (key, jd) => {
    if (key === 'KETU') return norm(longitudeOf('RAHU', jd) + 180);
    const body = { SUN: swe.SE_SUN, MOON: swe.SE_MOON, RAHU: swe.SE_MEAN_NODE }[key] ?? Number(key.split('_')[1]);
    return norm(swe.calc_ut(jd, body, siderealFlags())[0]);
};

/**
 * For the selected graha: a line from Earth through it to its place on the Rasi ring, a marker with the exact position,
 * and its Rasi lit up. The Sun and the Moon already have their beams, so they get no second line.
 *
 * The line ends at the calculated longitude. Distances are compressed in the scene, so a straight line through a planet
 * would often end in the wrong Rasi. It turns slightly inside the planet instead: a few degrees for the outer planets,
 * up to about 30° for Mercury and Venus.
 */
export default function GrahaSightLine({ grahaKey, lang, simJDRef, targetsRef, onFocus }) {
    const lineRef = useRef();
    const markerRef = useRef();
    const earthRef = useRef(new THREE.Vector3());
    const throughRef = useRef(new THREE.Vector3());
    const startRef = useRef(new THREE.Vector3());
    const lastLabelRef = useRef(0);
    const [longitude, setLongitude] = useState(() => longitudeOf(grahaKey, simJDRef.current));
    const { color, name } = GRAHA_INFO[grahaKey];
    const hasBeam = grahaKey === 'SUN' || grahaKey === 'MOON';
    const rasi = Math.floor(longitude / 30);

    useFrame(({ clock }) => {
        const earth = targetsRef.current?.earth;
        const graha = targetsRef.current?.[grahaKey.toLowerCase()];
        if (!earth) return;
        const now = longitudeOf(grahaKey, simJDRef.current);
        const angle = THREE.MathUtils.degToRad(now);
        const end = markerRef.current.position.set(R_VIS_RASI * Math.cos(angle), 0, -R_VIS_RASI * Math.sin(angle));
        if (lineRef.current && graha) {
            earth.getWorldPosition(earthRef.current);
            const through = graha.getWorldPosition(throughRef.current);
            const start = startRef.current.copy(through).sub(earthRef.current).setLength(R_EARTH).add(earthRef.current);
            lineRef.current.geometry.setPositions([...start, ...through, ...end]);
        }
        if (clock.elapsedTime - lastLabelRef.current > LABEL_UPDATE_SECONDS) {
            lastLabelRef.current = clock.elapsedTime;
            setLongitude(now);
        }
    });

    return (
        <group>
            {!hasBeam && (
                <Line ref={lineRef} points={[[0, 0, 0], [0, 0, 1], [0, 0, 2]]} color={color} lineWidth={2} transparent opacity={0.85} depthWrite={false} frustumCulled={false} raycast={NO_RAYCAST} />
            )}
            <group rotation={[0, THREE.MathUtils.degToRad(rasi * 30 + 15), 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.3, 0]} raycast={NO_RAYCAST}>
                    <ringGeometry args={[R_VIS_RASI - RASI_BAND / 2, R_VIS_RASI + RASI_BAND / 2, 48, 1, -Math.PI / 12, Math.PI / 6]} />
                    <meshBasicMaterial color={color} transparent opacity={0.38} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
                </mesh>
            </group>
            <group ref={(el) => { markerRef.current = el; if (targetsRef.current) targetsRef.current.sight = el; }}>
                <mesh raycast={NO_RAYCAST}>
                    <sphereGeometry args={[9, 24, 16]} />
                    <meshBasicMaterial color={color} toneMapped={false} />
                </mesh>
                <BodyLabel position={[0, 0, 0]} bodyRadius={11} className="text-[12px] tabular-nums" onClick={() => onFocus(`RASI_${rasi}`)}>
                    {name[lang]} · {RASIS[lang][rasi]} {formatDegInRasi(longitude)}
                </BodyLabel>
            </group>
        </group>
    );
}
