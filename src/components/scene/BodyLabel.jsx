import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const worldPosition = new THREE.Vector3();
const centerPosition = new THREE.Vector3();

/**
 * Name tag that keeps a constant, readable size on screen. Past `maxDistance` it is hidden, so
 * that the Earth–Moon group does not become a pile of labels when seen from far away.
 * With `outwardFrom` (a ref to the group it circles), the label sits on the far side of its body
 * from that centre, clear of the centre's own label.
 */
export default function BodyLabel({ position, maxDistance = Infinity, outwardFrom = null, selected = false, onClick, className = 'text-[13px]', children }) {
    const anchorRef = useRef();
    const labelRef = useRef();

    useFrame(({ camera, size }) => {
        if (!anchorRef.current || !labelRef.current || (maxDistance === Infinity && !outwardFrom)) return;
        const distance = anchorRef.current.getWorldPosition(worldPosition).distanceTo(camera.position);
        labelRef.current.style.display = distance > maxDistance ? 'none' : '';
        if (outwardFrom?.current) {
            worldPosition.project(camera);
            outwardFrom.current.getWorldPosition(centerPosition).project(camera);
            const dx = (worldPosition.x - centerPosition.x) * size.width;
            const dy = (worldPosition.y - centerPosition.y) * size.height;
            const length = Math.hypot(dx, dy) || 1;
            labelRef.current.style.transform = `translate(calc(${(dx / length) * 50}% + ${(dx / length) * 14}px), calc(${(-dy / length) * 50}% + ${(-dy / length) * 14}px))`;
        }
    });

    return (
        <group ref={anchorRef} position={position}>
            <Html center zIndexRange={selected ? [130, 121] : [120, 0]}>
                <div ref={labelRef} onClick={onClick} data-selected={selected} className={`sky-label -translate-y-1/2 ${className}`}>
                    {children}
                </div>
            </Html>
        </group>
    );
}
