import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NAKSHATRAS, RASIS } from '../../data/calendarNames.js';
import { STARS } from '../../data/stars.js';
import { belongsToTarget, figureSegments, nextTarget, starPosition, targetsOfStar } from '../../lib/sky.js';
import { starName } from '../../lib/starNames.js';
import BodyLabel from './BodyLabel.jsx';
import { R_VIS_CONSTELLATION, SKY_SCALE } from './sceneScale.js';

const isTouch = window.matchMedia('(pointer: coarse)').matches;
const STAR_RADIUS = isTouch ? 36 : 20;
const LINE_RADIUS = isTouch ? 18 : 9;
const MAX_CLICK_MOVE_PX = 6; // more than this is a drag that turns the view
const MAX_TAP_MOVE_PX = 14; // a finger is less steady than a mouse

const STAR_AREAS = Object.keys(STARS).map((id) => ({
    id,
    position: new THREE.Vector3(...starPosition(id, R_VIS_CONSTELLATION)),
    targets: targetsOfStar(id),
}));
const LINE_AREAS = figureSegments().map(({ start, end, targets }) => ({
    start: new THREE.Vector3(...starPosition(start, R_VIS_CONSTELLATION)),
    end: new THREE.Vector3(...starPosition(end, R_VIS_CONSTELLATION)),
    targets,
}));

/** What a star is, in a few words: its Nakshatra or Rasi, or the Nakshatra whose constellation it shares. */
const describe = (id, ui, lang) => {
    const [kind, index] = targetsOfStar(id)[0].split('_');
    const name = (kind === 'NAK' ? NAKSHATRAS : RASIS)[lang][index];
    if (!belongsToTarget(id)) return ui.starNear.replace('{name}', name);
    return (kind === 'NAK' ? ui.starInNakshatra : ui.starInRasi).replace('{name}', name);
};

/** Invisible shapes, larger than the stars and lines, that make the constellations easy to point at and click. The star under the pointer, or last tapped, is named. */
export default function StarHitAreas({ ui, lang, focusTarget, onFocus, onHover }) {
    const starsRef = useRef();
    const linesRef = useRef();
    const [named, setNamed] = useState(null);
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

    // A tapped star keeps its name until something else is selected elsewhere.
    useEffect(() => { setNamed((area) => (area?.targets.includes(focusTarget) ? area : null)); }, [focusTarget]);

    /** What the pointer is on: the star closest to it, or else a line. Planets and other bodies go first. */
    const areaAt = ({ intersections, ray }) => {
        const own = [starsRef.current, linesRef.current];
        if (intersections.some(({ eventObject }) => !own.includes(eventObject))) return null;
        const indices = (mesh) => intersections.filter(({ eventObject }) => eventObject === mesh).map(({ instanceId }) => instanceId);
        const localRay = ray.clone().applyMatrix4(starsRef.current.matrixWorld.clone().invert());
        const stars = indices(starsRef.current)
            .sort((a, b) => localRay.distanceSqToPoint(STAR_AREAS[a].position) - localRay.distanceSqToPoint(STAR_AREAS[b].position));
        return stars.length > 0 ? STAR_AREAS[stars[0]] : LINE_AREAS[Math.min(...indices(linesRef.current))];
    };

    const leave = (event) => {
        canvas.style.cursor = '';
        if (event?.pointerType !== 'touch') setNamed(null);
        onHover(null);
    };
    const move = (event) => {
        if (event.pointerType === 'touch' || event.buttons > 0) return;
        const area = areaAt(event);
        if (!area) return leave();
        event.stopPropagation();
        const target = nextTarget(area.targets, focusTarget);
        canvas.style.cursor = target === focusTarget ? '' : 'pointer';
        setNamed(area.id ? area : null);
        onHover(target);
    };
    const click = (event) => {
        if (event.delta > (event.pointerType === 'mouse' ? MAX_CLICK_MOVE_PX : MAX_TAP_MOVE_PX)) return;
        const area = areaAt(event);
        if (!area) return;
        event.stopPropagation();
        leave();
        setNamed(area.id ? area : null);
        onFocus(nextTarget(area.targets, focusTarget));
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
            {named && (
                <BodyLabel key={named.id} position={named.position} bodyRadius={(STAR_RADIUS / 2) * SKY_SCALE} selected={false} className="pointer-events-none text-center text-[12px] leading-snug">
                    <span className="block font-semibold">{starName(named.id)}</span>
                    <span className="block text-[11px] text-muted-foreground">{describe(named.id, ui, lang)}</span>
                </BodyLabel>
            )}
        </group>
    );
}
