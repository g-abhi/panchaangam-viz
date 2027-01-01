import { useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { distanceAt, orbitAround } from '../../lib/orbits.js';
import { auToVisual } from './sceneScale.js';
import OrbitalTrail from './OrbitalTrail.jsx';

const REFRESH_DAYS = 3 * 365; // orbits change very slowly
const NO_RAYCAST = () => null;

/** The true, slightly oval orbit of a planet, and a fading trail behind it if `trailDeg` is given. */
export default function OrbitPath({ body, periodDays, simJDRef, color, opacity = 0.55, long, trailDeg = 0 }) {
    const [jd, setJd] = useState(() => simJDRef.current);
    const orbit = useMemo(() => orbitAround(jd, body, periodDays), [jd, body, periodDays]);
    const points = useMemo(() => orbit.map(({ long: angle, dist }) => {
        const radians = (angle * Math.PI) / 180;
        return [auToVisual(dist) * Math.cos(radians), 0, -auToVisual(dist) * Math.sin(radians)];
    }), [orbit]);
    const radiusAt = useMemo(() => (angle) => auToVisual(distanceAt(orbit, angle)), [orbit]);

    useFrame(() => {
        if (Math.abs(simJDRef.current - jd) > REFRESH_DAYS) setJd(simJDRef.current);
    });

    return (
        <>
            <Line points={points} color={color} lineWidth={1.1} transparent opacity={opacity} depthWrite={false} raycast={NO_RAYCAST} />
            {trailDeg > 0 && long !== undefined && <OrbitalTrail radiusAt={radiusAt} angleDeg={long} arcDeg={trailDeg} color={color} opacity={0.75} />}
        </>
    );
}
