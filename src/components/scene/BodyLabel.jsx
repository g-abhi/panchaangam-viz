import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { placeLabel } from './labelPlacement.js';

const UP = -Math.PI / 2;
const RING_CLEARANCE = { x: 60, y: 16 }; // pixels; names are wider than they are tall
const worldPosition = new THREE.Vector3();
const centerPosition = new THREE.Vector3();

// What each visible tag takes up on screen (the tag, and its body if it is a movable one), so that
// movable tags can avoid the rest.
const occupied = new Map();

const toScreen = (vector, camera, size) => {
    vector.project(camera);
    vector.x = (vector.x * size.width) / 2;
    vector.y = (-vector.y * size.height) / 2;
    return vector;
};

/**
 * Name tag that keeps a constant, readable size on screen. Past `maxDistance` it is hidden.
 *
 * With `clearRing` the tag moves towards the centre of the scene as the camera backs away, so that
 * it does not cover the names on the zodiac ring.
 *
 * With `bodyRadius` the tag is movable: `position` is the centre of the body, and the tag goes to
 * a free place around it. It prefers the top, or with `outwardFrom` (a ref to the group the body
 * circles) the side facing away from that centre.
 */
export default function BodyLabel({ position, bodyRadius = null, outwardFrom = null, maxDistance = Infinity, clearRing = false, selected = false, onClick, className = 'text-[13px]', children }) {
    const anchorRef = useRef();
    const labelRef = useRef();
    const placeRef = useRef(0);

    useEffect(() => () => { occupied.delete(anchorRef); }, []);

    useFrame(({ camera, size }) => {
        const label = labelRef.current;
        if (!anchorRef.current || !label) return;
        const distance = anchorRef.current.getWorldPosition(worldPosition).distanceTo(camera.position);
        label.style.display = distance > maxDistance ? 'none' : '';
        const { x, y, z } = toScreen(worldPosition, camera, size);
        if (distance > maxDistance || z > 1) {
            occupied.delete(anchorRef);
            return;
        }

        const tagSize = { width: label.offsetWidth, height: label.offsetHeight };
        if (bodyRadius === null) {
            const shift = { x: 0, y: 0 };
            if (clearRing) {
                const center = toScreen(centerPosition.set(0, 0, 0), camera, size);
                const length = Math.hypot(center.x - x, center.y - y) || 1;
                const amount = THREE.MathUtils.smoothstep(distance, 1100, 2400);
                shift.x = (amount * RING_CLEARANCE.x * (center.x - x)) / length;
                shift.y = (amount * RING_CLEARANCE.y * (center.y - y)) / length;
                label.style.transform = `translate(${shift.x}px, calc(-50% + ${shift.y}px))`;
            }
            occupied.set(anchorRef, [{ x: x + shift.x, y: y + shift.y - tagSize.height / 2, ...tagSize }]);
            return;
        }

        let angle = UP;
        if (outwardFrom?.current) {
            const center = toScreen(outwardFrom.current.getWorldPosition(centerPosition), camera, size);
            angle = Math.atan2(y - center.y, x - center.x);
        }
        const radius = (bodyRadius * size.height) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance);
        const others = [...occupied].flatMap(([key, boxes]) => (key === anchorRef ? [] : boxes));
        const place = placeLabel({ x, y, radius }, tagSize, angle, others, placeRef.current);
        placeRef.current = place.index;
        occupied.set(anchorRef, [place, { x, y, width: radius * 2, height: radius * 2 }]);
        label.style.transform = `translate(${place.x - x}px, ${place.y - y}px)`;
    });

    return (
        <group ref={anchorRef} position={position}>
            <Html center zIndexRange={selected ? [130, 121] : [120, 0]}>
                <div ref={labelRef} onClick={onClick} data-selected={selected} className={`sky-label ${bodyRadius === null ? '-translate-y-1/2' : ''} ${className}`}>
                    {children}
                </div>
            </Html>
        </group>
    );
}
