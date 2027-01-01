import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { GRAHA_INFO, formatDegInRasi } from '../../data/astrologyData.js';
import { RASIS } from '../../data/calendarNames.js';
import { norm } from '../../lib/angles.js';
import { siderealFlags, swe } from '../../lib/ephemeris.js';
import BodyLabel from './BodyLabel.jsx';
import { R_EARTH, R_VIS_RASI, SKY_SCALE } from './sceneScale.js';

const RADIUS = R_VIS_RASI * SKY_SCALE;
const RASI_BAND = 44 * SKY_SCALE;
const MARKER_RADIUS = 14;
const LABEL_UPDATE_SECONDS = 0.15;
const LINE = [[R_EARTH, 0, 0], [RADIUS, 0, 0]];
const NO_RAYCAST = () => null;

/** Sidereal longitude seen from Earth, which decides the Rashi. */
const longitudeOf = (key, jd) => {
    if (key === 'KETU') return norm(longitudeOf('RAHU', jd) + 180);
    const body = { SUN: swe.SE_SUN, MOON: swe.SE_MOON, RAHU: swe.SE_MEAN_NODE }[key] ?? Number(key.split('_')[1]);
    return norm(swe.calc_ut(jd, body, siderealFlags())[0]);
};

/**
 * For the selected graha: a straight line from Earth through it to its place on the Rashi ring, a marker with the exact
 * position, and its Rashi lit up. The Sun and the Moon already have their beams, so they get no second line.
 *
 * Drawn around Earth. The line follows the calculated longitude; it meets the planet because distances are true to scale.
 */
export default function GrahaSightLine({ grahaKey, lang, simJDRef, targetsRef, onFocus }) {
    const directionRef = useRef();
    const lastLabelRef = useRef(0);
    const [longitude, setLongitude] = useState(() => longitudeOf(grahaKey, simJDRef.current));
    const { color, name } = GRAHA_INFO[grahaKey];
    const hasBeam = grahaKey === 'SUN' || grahaKey === 'MOON';
    const rasi = Math.floor(longitude / 30);

    useFrame(({ clock }) => {
        const now = longitudeOf(grahaKey, simJDRef.current);
        directionRef.current.rotation.y = THREE.MathUtils.degToRad(now);
        if (clock.elapsedTime - lastLabelRef.current > LABEL_UPDATE_SECONDS) {
            lastLabelRef.current = clock.elapsedTime;
            setLongitude(now);
        }
    });

    return (
        <group>
            <group rotation={[0, THREE.MathUtils.degToRad(rasi * 30 + 15), 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.5, 0]} raycast={NO_RAYCAST}>
                    <ringGeometry args={[RADIUS - RASI_BAND / 2, RADIUS + RASI_BAND / 2, 48, 1, -Math.PI / 12, Math.PI / 6]} />
                    <meshBasicMaterial color={color} transparent opacity={0.38} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
                </mesh>
            </group>
            <group ref={directionRef}>
                {!hasBeam && <Line points={LINE} color={color} lineWidth={2} transparent opacity={0.85} depthWrite={false} raycast={NO_RAYCAST} />}
                <group position={[RADIUS, 0, 0]} ref={(el) => { if (targetsRef.current) targetsRef.current.sight = el; }}>
                    <mesh raycast={NO_RAYCAST}>
                        <sphereGeometry args={[MARKER_RADIUS, 24, 16]} />
                        <meshBasicMaterial color={color} toneMapped={false} />
                    </mesh>
                    <BodyLabel position={[0, 0, 0]} bodyRadius={MARKER_RADIUS * 1.2} className="text-[12px] tabular-nums" onClick={() => onFocus(`RASI_${rasi}`)}>
                        {name[lang]} · {RASIS[lang][rasi]} {formatDegInRasi(longitude)}
                    </BodyLabel>
                </group>
            </group>
        </group>
    );
}
