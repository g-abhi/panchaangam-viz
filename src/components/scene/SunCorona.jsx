import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export default function SunCorona({ radius }) {
    const texture = useMemo(() => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const c = size / 2;
        const grad = ctx.createRadialGradient(c, c, radius * 0.1, c, c, c);
        grad.addColorStop(0.0, 'rgba(255, 244, 196, 0.95)');
        grad.addColorStop(0.22, 'rgba(255, 196, 77, 0.55)');
        grad.addColorStop(0.48, 'rgba(245, 130, 32, 0.18)');
        grad.addColorStop(0.75, 'rgba(234, 88, 12, 0.05)');
        grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    }, [radius]);

    useEffect(() => () => texture.dispose(), [texture]);

    return (
        <sprite scale={[radius * 4.6, radius * 4.6, 1]} depthWrite={false}>
            <spriteMaterial
                map={texture}
                transparent
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
                opacity={0.85}
            />
        </sprite>
    );
}
