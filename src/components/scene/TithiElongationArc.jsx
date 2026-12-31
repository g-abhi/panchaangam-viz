import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { R_EARTH, R_MOON_ORBIT } from './sceneScale.js';
import BodyLabel from './BodyLabel.jsx';

export default function TithiElongationArc({ sunLong, moonLong, radius = R_MOON_ORBIT * 1.48, tithiLabel, lang = 'en', active = false, onFocus = null, focusTarget = null, targetsRef = null }) {
    const startAngle = THREE.MathUtils.degToRad(sunLong || 0);
    const elong = ((((moonLong || 0) - (sunLong || 0)) % 360) + 360) % 360;
    const sweepRad = THREE.MathUtils.degToRad(Math.max(2, elong));
    const midAngle = startAngle + sweepRad / 2;
    const isFocused = active || focusTarget === 'TITHI';

    const arcGeo = useMemo(() => {
        const pts = [];
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
            const a = startAngle + (i / steps) * sweepRad;
            pts.push(new THREE.Vector3(radius * Math.cos(a), 0.25, -radius * Math.sin(a)));
        }
        return new THREE.BufferGeometry().setFromPoints(pts);
    }, [startAngle, sweepRad, radius]);

    const arcLine = useMemo(() => {
        const mat = new THREE.LineBasicMaterial({
            color: active ? '#fde047' : '#facc15',
            transparent: true,
            opacity: active ? 1.0 : 0.72,
            depthWrite: false,
        });
        return new THREE.Line(arcGeo, mat);
    }, [arcGeo, active]);

    useEffect(() => {
        return () => {
            arcGeo.dispose();
            arcLine.material.dispose();
        };
    }, [arcGeo, arcLine]);

    return (
        <group>
            {/* Subtle translucent wedge for the current elongation angle */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                <ringGeometry args={[R_EARTH * 1.08, radius, 48, 1, startAngle, sweepRad]} />
                <meshBasicMaterial
                    color={active ? '#fde047' : '#eab308'}
                    opacity={active ? 0.28 : 0.11}
                    transparent
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            <primitive object={arcLine} />
            <object3D
                position={[radius * 1.2 * Math.cos(midAngle), 2.2, -radius * 1.2 * Math.sin(midAngle)]}
                ref={(el) => { if (targetsRef?.current) targetsRef.current.tithi = el; }}
            />
            <BodyLabel
                position={[radius * 1.2 * Math.cos(midAngle), 2.2, -radius * 1.2 * Math.sin(midAngle)]}
                maxDistance={700}
                className={`px-3 py-1 text-center ${isFocused ? '!border-primary' : ''}`}
                onClick={() => onFocus('TITHI')}
            >
                <div className="text-[13px] font-semibold tabular-nums text-solar">
                    {Math.round(elong)}°{tithiLabel ? ` · ${tithiLabel}` : ''}
                </div>
                <div className="text-[11px] font-normal text-muted-foreground">
                    {lang === 'te' ? 'సూర్య–చంద్ర కోణం' : 'Sun–Moon angle'}
                </div>
            </BodyLabel>
        </group>
    );
}
