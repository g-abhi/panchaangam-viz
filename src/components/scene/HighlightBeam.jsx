import * as THREE from 'three';

export default function HighlightBeam({ sourcePos, angle, radius, color, active, beamMeshRef, offset = 0, beamWidth = 2.5 }) {
    if (!active) return null;
    const height = radius - offset;
    return (
        <group rotation={[0, angle, 0]} position={sourcePos || [0, 0, 0]}>
            <mesh ref={beamMeshRef} rotation={[0, 0, Math.PI / 2]} position={[offset + height / 2, 0, 0]}>
                <cylinderGeometry args={[0.01, beamWidth, height, 32, 1, true]} />
                <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
        </group>
    );
}
