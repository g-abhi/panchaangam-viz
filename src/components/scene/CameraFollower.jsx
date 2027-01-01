import { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { starPosition, starsOfFigure, starsOfTarget, symbolLines } from '../../lib/sky.js';
import { DEFAULT_FOCUS } from '../../lib/viewState.js';
import { R_SUN_VIS, R_VIS_CONSTELLATION, SKY_SCALE } from './sceneScale.js';

// How close the camera may get to each kind of target, in scene units.
const MIN_DISTANCE = { SUN: 40, EARTH: 28, MOON: 12, RAHU: 8, KETU: 8, TITHI: 24, PLANET: 18 };

// How close the camera comes by itself when a far-away body is selected.
const APPROACH_DISTANCE = { SUN: 420, EARTH: 150, MOON: 80, RAHU: 80, KETU: 80, TITHI: 150, PLANET: 170 };

// Selecting a sign or Nakshatra shows it with its stars behind, from inside the ring and a little above.
const SKY_VIEW_PITCH = THREE.MathUtils.degToRad(24);
// A graha with a line to its Rashi is seen from Earth's side, a little above, with the Rashi to its left, clear of the card.
const SIGHT_VIEW_PITCH = THREE.MathUtils.degToRad(16);
const SIGHT_VIEW_PITCH_OVER_SUN = THREE.MathUtils.degToRad(50); // when the Sun would stand in the way
const SIGHT_VIEW_TURN = THREE.MathUtils.degToRad(-14);
/** Whether the Sun, at the origin, would hide `target` from a camera at `distance` in `direction` from it. */
const sunHides = (target, direction, distance) => {
    const along = THREE.MathUtils.clamp(-target.dot(direction), 0, distance);
    return target.clone().addScaledVector(direction, along).length() < R_SUN_VIS * 1.6;
};
const UP = new THREE.Vector3(0, 1, 0);
const R_STARS = R_VIS_CONSTELLATION * SKY_SCALE;
const MAX_DISTANCE = 9000;
const CARD_BESIDE_FIGURE_PX = 700;

/**
 * Moves the camera to the selected body, sign or ready-made view, and keeps following it. `cameraRef` gets a function that
 * tells where the camera is, for a link: { position, target }, both from Earth.
 */
export default function CameraFollower({ target, sky, targetsRef, viewPreset, cameraRef }) {
    const { controls, camera, size } = useThree();
    const framing = sky?.startsWith('FIGURE_') ? `${target} ${sky}` : target; // a whole constellation needs more room
    const targetPosRef = useRef(new THREE.Vector3());
    const radialRef = useRef(new THREE.Vector3());
    const presetActiveRef = useRef(false);
    const presetGoalPosRef = useRef(new THREE.Vector3());
    const presetGoalTargetRef = useRef(new THREE.Vector3());
    const lastPresetStampRef = useRef(0);
    const lastFramedTargetRef = useRef(null);
    const zodiacReleasedRef = useRef(false);
    const approachRef = useRef(null);
    const earthPosRef = useRef(new THREE.Vector3());
    const earthMoveRef = useRef(new THREE.Vector3());
    const markerPosRef = useRef(new THREE.Vector3());
    const sightRef = useRef(new THREE.Vector3());

    useImperativeHandle(cameraRef, () => () => {
        const earth = targetsRef.current?.earth?.getWorldPosition(new THREE.Vector3());
        if (!controls || !earth?.lengthSq()) return null; // Earth is at the origin only until its place is known
        // In the middle of a glide, where it is going.
        const [position, lookedAt] = presetActiveRef.current
            ? [presetGoalPosRef.current, presetGoalTargetRef.current]
            : [camera.position, controls.target];
        return { position: position.clone().sub(earth).toArray(), target: lookedAt.clone().sub(earth).toArray() };
    }, [camera, controls, targetsRef]);

    const frameZodiacTarget = useCallback((tKey, tight = false) => {
        const obj = targetsRef.current?.[tKey.toLowerCase()];
        const earthObj = targetsRef.current?.earth;
        if (!obj || !earthObj) return false;
        const earth = earthObj.getWorldPosition(new THREE.Vector3());
        obj.updateWorldMatrix(true, false);
        const pos = targetPosRef.current;
        obj.getWorldPosition(pos);
        const radial = radialRef.current.copy(pos).sub(earth).setY(0);
        if (radial.lengthSq() > 0.001) {
            radial.normalize();
        } else {
            radial.set(1, 0, 0);
        }

        const isPada = tKey.startsWith('PADA_');
        const isNak = tKey.startsWith('NAK_');
        const aspect = Math.max(0.4, size.width / Math.max(1, size.height));
        const halfVFovRad = THREE.MathUtils.degToRad((camera.fov || 45) / 2);

        if (!tight && !isPada) {
            const box = new THREE.Box3().setFromPoints([
                pos,
                ...[...starsOfTarget(tKey), ...starsOfFigure(sky)].map((id) => new THREE.Vector3(...starPosition(id, R_STARS)).add(earth)),
                ...symbolLines(tKey, R_STARS).flat().map((point) => new THREE.Vector3(...point).add(earth)),
            ]);
            const sphere = box.getBoundingSphere(new THREE.Sphere());
            const halfFov = Math.atan(Math.tan(halfVFovRad) * Math.min(1, aspect));
            const viewDistance = Math.max(isNak ? 1520 : 1800, (sphere.radius * 1.15) / Math.sin(halfFov));
            // On wide screens the figure sits left of center, clear of the details card.
            const shift = size.width > CARD_BESIDE_FIGURE_PX ? 0.26 * viewDistance * Math.tan(halfVFovRad) * aspect : 0;
            sphere.center.add(new THREE.Vector3(-radial.z, 0, radial.x).multiplyScalar(shift));
            presetGoalTargetRef.current.copy(sphere.center);
            presetGoalPosRef.current.copy(sphere.center)
                .addScaledVector(radial, -viewDistance * Math.cos(SKY_VIEW_PITCH))
                .setY(sphere.center.y + viewDistance * Math.sin(SKY_VIEW_PITCH));
            presetActiveRef.current = true;
            zodiacReleasedRef.current = false;
            return true;
        }

        const desiredWidth = isPada
            ? (tight ? 360 : 500)
            : isNak ? 520 : 940;
        const idealDist = desiredWidth / (2 * aspect * Math.tan(halfVFovRad));
        const dist = THREE.MathUtils.clamp(idealDist, 360, 1800);

        // Elevated ~70° pitch slightly inward toward the Sun so the arc sits upright
        const camY = dist * 0.935;
        const inward = dist * 0.355;

        presetGoalTargetRef.current.copy(pos);
        presetGoalPosRef.current.set(
            pos.x - radial.x * inward,
            pos.y + camY,
            pos.z - radial.z * inward
        );
        presetActiveRef.current = true;
        zodiacReleasedRef.current = false;
        return true;
    }, [targetsRef, camera, size.width, size.height, sky]);

    useEffect(() => {
        if (!controls) return;
        const cancelPreset = () => {
            presetActiveRef.current = false;
            zodiacReleasedRef.current = true;
            approachRef.current = null;
        };
        controls.addEventListener('start', cancelPreset);
        return () => controls.removeEventListener('start', cancelPreset);
    }, [controls]);

    // Starts the glide to a requested view. Returns false while its target is still loading.
    const startPreset = () => {
        if (viewPreset.zodiacTarget) {
            if (!frameZodiacTarget(viewPreset.zodiacTarget, true)) return false;
        } else {
            const goal = presetGoalTargetRef.current.set(...(viewPreset.target ?? [0, 0, 0]));
            if (viewPreset.followTarget) {
                const followed = targetsRef.current[viewPreset.followTarget.toLowerCase()];
                if (!followed) return false;
                goal.add(followed.getWorldPosition(radialRef.current));
                presetGoalPosRef.current.copy(radialRef.current);
            } else presetGoalPosRef.current.set(0, 0, 0);
            presetGoalPosRef.current.add(new THREE.Vector3(...viewPreset.position));
            presetActiveRef.current = true;
            zodiacReleasedRef.current = false;
        }
        lastFramedTargetRef.current = framing;
        approachRef.current = null;
        return true;
    };

    useFrame(() => {
        if (!controls || !targetsRef.current) return;

        if (viewPreset && viewPreset.stamp !== lastPresetStampRef.current && startPreset()) {
            lastPresetStampRef.current = viewPreset.stamp;
        }

        const isZodiacTarget =
            target?.startsWith('RASI_') ||
            target?.startsWith('NAK_') ||
            target?.startsWith('PADA_');

        // The rings move with Earth, so the view of a Rashi or Nakshatra moves along.
        const earth = targetsRef.current.earth;
        if (earth) {
            const moved = earthMoveRef.current.copy(earthPosRef.current).negate();
            moved.add(earth.getWorldPosition(earthPosRef.current));
            const goals = [presetGoalPosRef.current, presetGoalTargetRef.current];
            if (isZodiacTarget && lastFramedTargetRef.current === framing) {
                for (const point of [camera.position, controls.target, ...goals]) point.add(moved);
            } else if (presetActiveRef.current && viewPreset?.followTarget === 'EARTH') {
                // Also when the app opens, where Earth gets its place only after the first frame.
                for (const point of goals) point.add(moved);
            }
        }

        // One-shot smooth camera glide whenever a new Rashi/Nakshatra/Pada is selected
        if (isZodiacTarget && lastFramedTargetRef.current !== framing) {
            if (frameZodiacTarget(target)) {
                lastFramedTargetRef.current = framing;
            }
        } else if (!isZodiacTarget && lastFramedTargetRef.current !== framing) {
            // The opening view stays wide unless a link asked for something in particular.
            if (lastFramedTargetRef.current || target !== DEFAULT_FOCUS) approachRef.current = APPROACH_DISTANCE[target.split('_')[0]];
            lastFramedTargetRef.current = framing;
            zodiacReleasedRef.current = false;
        }

        if (presetActiveRef.current) {
            camera.position.lerp(presetGoalPosRef.current, 0.12);
            controls.target.lerp(presetGoalTargetRef.current, 0.12);
            controls.minDistance = isZodiacTarget ? 110 : 12;
            controls.maxDistance = MAX_DISTANCE;
            controls.update();
            if (
                camera.position.distanceTo(presetGoalPosRef.current) < 2.0 &&
                controls.target.distanceTo(presetGoalTargetRef.current) < 2.0
            ) {
                presetActiveRef.current = false;
                if (isZodiacTarget) zodiacReleasedRef.current = true;
            }
            return;
        }

        // Let user freely pan/pinch-zoom around a stationary Rashi/Nakshatra once framed
        if (isZodiacTarget && zodiacReleasedRef.current) {
            controls.minDistance = target.startsWith('PADA_') ? 80 : 110;
            controls.maxDistance = MAX_DISTANCE;
            controls.update();
            return;
        }

        const targetPos = targetPosRef.current.set(0, 0, 0); // the Sun
        targetsRef.current[target?.toLowerCase()]?.getWorldPosition(targetPos);
        const kind = target?.split('_')[0];

        controls.target.lerp(targetPos, 0.1);
        if (approachRef.current && (target === 'SUN' || targetsRef.current[target.toLowerCase()])) {
            const offset = radialRef.current.copy(camera.position).sub(controls.target);
            const distance = offset.length();
            const marker = /^(PLANET|RAHU|KETU)/.test(target) && targetsRef.current.sight;
            if (marker) {
                const wanted = sightRef.current.copy(targetPos).sub(marker.getWorldPosition(markerPosRef.current)).setY(0).normalize()
                    .applyAxisAngle(UP, SIGHT_VIEW_TURN);
                const tilt = (pitch) => wanted.setY(0).setLength(Math.cos(pitch)).setY(Math.sin(pitch));
                if (sunHides(targetPos, tilt(SIGHT_VIEW_PITCH), approachRef.current)) tilt(SIGHT_VIEW_PITCH_OVER_SUN);
                const direction = offset.divideScalar(distance);
                const isThere = direction.distanceTo(wanted) < 0.02 && Math.abs(distance / approachRef.current - 1) < 0.03;
                direction.lerp(wanted, 0.08).normalize();
                camera.position.copy(controls.target).addScaledVector(direction, THREE.MathUtils.lerp(distance, approachRef.current, 0.08));
                if (isThere && controls.target.distanceTo(targetPos) < 2) approachRef.current = null;
            } else if (distance > approachRef.current * 1.03) {
                offset.setLength(THREE.MathUtils.lerp(distance, approachRef.current, 0.08));
                camera.position.copy(controls.target).add(offset);
            } else if (controls.target.distanceTo(targetPos) < 2) {
                approachRef.current = null;
            }
        }
        controls.minDistance = MIN_DISTANCE[kind] ?? MIN_DISTANCE.SUN;
        controls.maxDistance = MAX_DISTANCE;
        controls.update();
    });
    return null;
}
