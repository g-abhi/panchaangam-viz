import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const worldPosition = new THREE.Vector3();

/**
 * Name tag that keeps a constant, readable size on screen. Past `maxDistance` it is hidden, so
 * that the Earth–Moon group does not become a pile of labels when seen from far away.
 */
export default function BodyLabel({ position, maxDistance = Infinity, selected = false, onClick, className = 'text-[13px]', children }) {
    const anchorRef = useRef();
    const labelRef = useRef();

    useFrame(({ camera }) => {
        if (!anchorRef.current || !labelRef.current || maxDistance === Infinity) return;
        const distance = anchorRef.current.getWorldPosition(worldPosition).distanceTo(camera.position);
        labelRef.current.style.display = distance > maxDistance ? 'none' : '';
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
