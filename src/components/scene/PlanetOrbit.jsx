import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import BodyLabel from './BodyLabel.jsx';
import * as THREE from 'three';
import OrbitalTrail from './OrbitalTrail.jsx';
import { auToVisual, R_EARTH } from './sceneScale.js';

export default function PlanetOrbit({ data, ephemeris, ephemerisRef, lang, map, simJDRef, onFocus, targetsRef, focusTarget }) {
    const meshRef = useRef();
    const { au, color, relRadius, visRadius, ring, name, rotationPeriod, id, brightness = 1, nightGlow } = data;
    const distance = auToVisual(au);
    const targetKey = `planet_${id}`;

    // Register mesh ref for camera tracking & deterministic 60Hz orbit + rotation sync to simJD
    useFrame(() => {
        if (meshRef.current) {
            if (targetsRef?.current) targetsRef.current[targetKey] = meshRef.current;
            const liveEphemeris = ephemerisRef?.current?.[id] || ephemeris;
            if (liveEphemeris) {
                const angle = THREE.MathUtils.degToRad(liveEphemeris.long);
                const x = distance * Math.cos(angle);
                const z = -distance * Math.sin(angle);
                meshRef.current.position.set(x, 0, z);

                // Deterministic sidereal axial rotation synchronized to simulation JD (J2000 epoch)
                if (simJDRef && rotationPeriod) {
                    meshRef.current.rotation.y = ((simJDRef.current - 2451545.0) / rotationPeriod) * (Math.PI * 2);
                }
            }
        }
    });

    const displayRadius = visRadius ?? R_EARTH * relRadius;
    const handleClick = (e) => { if (e?.stopPropagation) e.stopPropagation(); onFocus?.(`PLANET_${id}`); };
    const isActive3D = focusTarget === `PLANET_${id}`;

    return (
        <group>
            {/* Orbit Path */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[distance - 0.45, distance + 0.45, 128]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} opacity={0.52} transparent side={THREE.DoubleSide} />
            </mesh>

            {/* Fading motion trail for fast inner planets */}
            {id <= 4 && ephemeris && (
                <OrbitalTrail
                    radius={distance}
                    angleDeg={ephemeris.long}
                    arcDeg={id === 2 ? 52 : id === 3 ? 38 : 28}
                    color={color}
                    opacity={0.75}
                />
            )}

            {/* Planet Mesh */}
            <mesh ref={meshRef} onClick={handleClick}>
                <sphereGeometry args={[displayRadius, 32, 32]} />
                <meshStandardMaterial
                    map={map}
                    color={map ? new THREE.Color().setScalar(brightness) : color}
                    roughness={1.0}
                    metalness={0.0}
                    emissiveMap={nightGlow ? map : null}
                    emissive={nightGlow ? '#ffffff' : color}
                    emissiveIntensity={nightGlow ?? 0.05}
                />

                {ring && (
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[displayRadius * 1.24, displayRadius * 2.27, 64]} />
                        <meshStandardMaterial color={color} opacity={0.6} transparent side={THREE.DoubleSide} />
                    </mesh>
                )}

                <BodyLabel position={[0, displayRadius + 1.5, 0]} selected={isActive3D} onClick={handleClick}>
                    {name[lang]}
                </BodyLabel>
            </mesh>
        </group>
    );
}
