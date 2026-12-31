import { useCallback, useMemo } from 'react';
import { Html } from '@react-three/drei';

export default function Constellation({ points, edges, label, active, scale = 40, yogataras = [] }) {
    const toVec = useCallback((p) => [0, p[1] * scale - scale / 2, (p[0] - 0.5) * scale], [scale]);

    const linePositions = useMemo(() => {
        if (edges && edges.length > 0) {
            return new Float32Array(
                edges.flatMap(([a, b]) => [...toVec(points[a]), ...toVec(points[b])])
            );
        }
        const pairs = [];
        for (let i = 0; i < points.length - 1; i++) {
            pairs.push(...toVec(points[i]), ...toVec(points[i + 1]));
        }
        return new Float32Array(pairs);
    }, [points, edges, toVec]);

    return (
        <group>
            {/* Stars (fast emissive spheres + soft halo on Yogataras, no heavy pointLights) */}
            {points.map((p, i) => {
                const isYogatara = yogataras.includes(i) || points.length === 1;
                const pos = toVec(p);
                const r = isYogatara ? 1.35 : 0.65;

                return (
                    <group key={i} position={pos}>
                        <mesh>
                            <sphereGeometry args={[r, 12, 12]} />
                            <meshBasicMaterial
                                color={isYogatara ? (active ? "#fef08a" : "#ffffff") : (active ? "#bae6fd" : "#cbd5e1")}
                                transparent
                                opacity={active ? 1 : (isYogatara ? 0.9 : 0.55)}
                            />
                        </mesh>
                        {isYogatara && (
                            <mesh>
                                <sphereGeometry args={[r * (active ? 2.6 : 1.9), 12, 12]} />
                                <meshBasicMaterial
                                    color={active ? "#fbbf24" : "#93c5fd"}
                                    transparent
                                    opacity={active ? 0.28 : 0.14}
                                    depthWrite={false}
                                />
                            </mesh>
                        )}
                    </group>
                );
            })}

            {/* Clean constellation stroke lines using explicit edge pairs */}
            {linePositions.length > 0 && (
                <lineSegments>
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            count={linePositions.length / 3}
                            array={linePositions}
                            itemSize={3}
                        />
                    </bufferGeometry>
                    <lineBasicMaterial
                        color={active ? "#7dd3fc" : "#94a3b8"}
                        transparent
                        opacity={active ? 0.92 : 0.35}
                    />
                </lineSegments>
            )}

            {/* Subtle label on active constellation */}
            {active && label && (
                <Html position={[0, -scale * 0.62, 0]} center distanceFactor={140} zIndexRange={[80, 0]} style={{ pointerEvents: 'none' }}>
                    <div className="sky-label !px-2 text-[10px] text-lunar">
                        {label}
                    </div>
                </Html>
            )}
        </group>
    );
}
