import { useEffect, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { STARS } from '../../data/stars.js';
import { figureSegments, nextTarget, starPosition, targetsOfStar } from '../../lib/sky.js';
import { R_VIS_CONSTELLATION } from './sceneScale.js';

const isTouch = window.matchMedia('(pointer: coarse)').matches;
const STAR_RADIUS = isTouch ? 36 : 20;
const LINE_RADIUS = isTouch ? 18 : 9;
const MAX_CLICK_MOVE_PX = 6; // more than this is a drag that turns the view
const MAX_TAP_MOVE_PX = 14; // a finger is less steady than a mouse

const STAR_AREAS = Object.keys(STARS).map((id) => ({
    position: new THREE.Vector3(...starPosition(id, R_VIS_CONSTELLATION)),
    targets: targetsOfStar(id),
}));
const LINE_AREAS = figureSegments().map(({ start, end, targets }) => ({
    start: new THREE.Vector3(...starPosition(start, R_VIS_CONSTELLATION)),
    end: new THREE.Vector3(...starPosition(end, R_VIS_CONSTELLATION)),
    targets,
}));

/** Invisible shapes, larger than the stars and lines, that make the constellations easy to point at and click. */
export default function StarHitAreas({ focusTarget, onFocus, onHover }) {
    const starsRef = useRef();
    const linesRef = useRef();
    const canvas = useThree(({ gl }) => gl.domElement);

    useLayoutEffect(() => {
        const matrix = new THREE.Matrix4();
        STAR_AREAS.forEach(({ position }, i) => {
            starsRef.current.setMatrixAt(i, matrix.makeScale(STAR_RADIUS, STAR_RADIUS, STAR_RADIUS).setPosition(position));
        });
        const up = new THREE.Vector3(0, 1, 0);
        LINE_AREAS.forEach(({ start, end }, i) => {
            const along = end.clone().sub(start);
            const length = along.length();
            matrix.compose(
                start.clone().add(end).multiplyScalar(0.5),
                new THREE.Quaternion().setFromUnitVectors(up, along.divideScalar(length)),
                new THREE.Vector3(LINE_RADIUS, length, LINE_RADIUS),
            );
            linesRef.current.setMatrixAt(i, matrix);
        });
        starsRef.current.computeBoundingSphere();
        linesRef.current.computeBoundingSphere();
    }, []);

    useEffect(() => () => { canvas.style.cursor = ''; }, [canvas]);

    /** What the pointer is on: the star closest to it, or else a line. Planets and other bodies go first. */
    const targetAt = ({ intersections, ray }) => {
        const own = [starsRef.current, linesRef.current];
        if (intersections.some(({ eventObject }) => !own.includes(eventObject))) return null;
        const indices = (mesh) => intersections.filter(({ eventObject }) => eventObject === mesh).map(({ instanceId }) => instanceId);
        const stars = indices(starsRef.current)
            .sort((a, b) => ray.distanceSqToPoint(STAR_AREAS[a].position) - ray.distanceSqToPoint(STAR_AREAS[b].position));
        const area = stars.length > 0 ? STAR_AREAS[stars[0]] : LINE_AREAS[Math.min(...indices(linesRef.current))];
        return nextTarget(area.targets, focusTarget);
    };

    const leave = () => {
        canvas.style.cursor = '';
        onHover(null);
    };
    const move = (event) => {
        if (event.pointerType === 'touch' || event.buttons > 0) return;
        const target = targetAt(event);
        if (!target) return leave();
        event.stopPropagation();
        canvas.style.cursor = 'pointer';
        onHover(target);
    };
    const click = (event) => {
        if (event.delta > (event.pointerType === 'mouse' ? MAX_CLICK_MOVE_PX : MAX_TAP_MOVE_PX)) return;
        const target = targetAt(event);
        if (!target) return;
        event.stopPropagation();
        leave();
        onFocus(target);
    };
    const handlers = { onClick: click, onPointerMove: move, onPointerOut: leave };

    return (
        <group>
            <instancedMesh ref={starsRef} args={[undefined, undefined, STAR_AREAS.length]} visible={false} {...handlers}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshBasicMaterial />
            </instancedMesh>
            <instancedMesh ref={linesRef} args={[undefined, undefined, LINE_AREAS.length]} visible={false} {...handlers}>
                <cylinderGeometry args={[1, 1, 1, 6]} />
                <meshBasicMaterial />
            </instancedMesh>
        </group>
    );
}
