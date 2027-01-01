import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export default function OrbitalTrail({ radius, radiusAt = null, angleDeg, arcDeg = 42, color = '#fbbf24', opacity = 0.7, y = 0 }) {
    const geometry = useMemo(() => {
        const segments = 32;
        const positions = new Float32Array((segments + 1) * 3);
        const colors = new Float32Array((segments + 1) * 3);
        const baseColor = new THREE.Color(color);
        const endRad = THREE.MathUtils.degToRad(angleDeg);
        const spanRad = THREE.MathUtils.degToRad(arcDeg);

        for (let i = 0; i <= segments; i++) {
            const t = i / segments; // 0 = tail, 1 = head (planet)
            const a = endRad - (1 - t) * spanRad;
            const r = radiusAt ? radiusAt(THREE.MathUtils.radToDeg(a)) : radius;
            positions[i * 3] = r * Math.cos(a);
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = -r * Math.sin(a);
            const fade = Math.pow(t, 1.8);
            colors[i * 3] = baseColor.r * fade;
            colors[i * 3 + 1] = baseColor.g * fade;
            colors[i * 3 + 2] = baseColor.b * fade;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geo;
    }, [radius, radiusAt, angleDeg, arcDeg, color, y]);

    const lineObj = useMemo(() => {
        const mat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        return new THREE.Line(geometry, mat);
    }, [geometry, opacity]);

    useEffect(() => {
        return () => {
            geometry.dispose();
            lineObj.material.dispose();
        };
    }, [geometry, lineObj]);

    return <primitive object={lineObj} />;
}
