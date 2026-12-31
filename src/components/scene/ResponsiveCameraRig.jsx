import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function ResponsiveCameraRig({ baseFov = 45, referenceAspect = 1.25, maxFov = 96 }) {
    const { camera, size } = useThree();

    useEffect(() => {
        if (!camera || !camera.isPerspectiveCamera || !size.width || !size.height) return;
        const aspect = size.width / size.height;
        if (aspect < referenceAspect) {
            const baseHalfVRad = THREE.MathUtils.degToRad(baseFov / 2);
            const targetHalfVRad = Math.atan(Math.tan(baseHalfVRad) * (referenceAspect / aspect));
            camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(targetHalfVRad * 2), baseFov, maxFov);
        } else {
            camera.fov = baseFov;
        }
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
    }, [camera, size.width, size.height, baseFov, referenceAspect, maxFov]);

    return null;
}
