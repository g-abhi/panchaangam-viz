import * as THREE from 'three';
import { R_EARTH, R_MOON, R_MOON_ORBIT } from './sceneScale.js';

export default function EclipseShadowCone({ type }) {
    if (!type) return null;
    const isLunar = type === 'LUNAR';
    const length = isLunar ? R_MOON_ORBIT * 1.85 : R_MOON_ORBIT * 1.05;
    const rStart = isLunar ? R_EARTH * 0.92 : R_MOON * 0.88;
    const rEnd = isLunar ? R_EARTH * 0.28 : 0.4;
    const color = isLunar ? '#ef4444' : '#f59e0b';
    const offsetX = isLunar ? length / 2 + R_EARTH * 0.35 : -length / 2;

    return (
        <mesh position={[offsetX, 0, 0]} rotation={[0, 0, isLunar ? -Math.PI / 2 : Math.PI / 2]}>
            <cylinderGeometry args={[rEnd, rStart, length, 32, 1, true]} />
            <meshBasicMaterial
                color={color}
                opacity={isLunar ? 0.22 : 0.26}
                transparent
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </mesh>
    );
}
