import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { toDMS } from '../../lib/angles.js';
import { padasOfTarget } from '../../lib/padas.js';
import BodyLabel from './BodyLabel.jsx';

export default function ZodiacWheel({ radius, labelRadius = radius, segments, labels, dataKeys, color, activeIndex, activePada = null, labelSize = 12, showPadas = false, bandWidth = 10, focused = false, dimmed = false, targetPrefix = '', targetsRef = null, onFocus = null, focusTarget = null, occupantLabel = '', onHover = null, padaTargets = [], hoverTarget = null, markedPada = null }) {
    const angleStep = (Math.PI * 2) / segments;
    const innerR = radius - bandWidth / 2;
    const outerR = radius + bandWidth / 2;
    const dimFactor = dimmed ? 0.35 : 1.0;
    // The Moon's Nakshatra always shows its Padas; `padaTargets` lists the Nakshatras and Rashis selected or named in the panel, `hoverTarget` the one under the mouse.
    const requestedPadas = [...new Set([...padaTargets, hoverTarget].flatMap(padasOfTarget))];
    const inspectedPadas = requestedPadas.filter((pada) => Math.floor(pada / 4) !== activeIndex);

    return (
        <group>
            {/* Subtle translucent band base */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[innerR, outerR, 160]} />
                <meshBasicMaterial
                    color={color}
                    opacity={focused ? 0.2 : 0.13 * dimFactor}
                    transparent
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>

            {/* Bold inner & outer rims */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[innerR - 1.4, innerR + 1.4, 160]} />
                <meshBasicMaterial color={color} opacity={focused ? 1.0 : 0.85 * dimFactor} transparent side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[outerR - 1.6, outerR + 1.6, 160]} />
                <meshBasicMaterial color={color} opacity={focused ? 1.0 : 0.95 * dimFactor} transparent side={THREE.DoubleSide} depthWrite={false} />
            </mesh>

            {/* Main segment dividers */}
            {labels.map((_, i) => {
                const angle = i * angleStep;
                const isRasiAlignment = showPadas && (i * 4) % 9 === 0;

                return (
                    <group key={`div-${i}`} rotation={[0, angle, 0]}>
                        <mesh position={[radius, 0.1, 0]}>
                            <boxGeometry args={[bandWidth, 0.35, isRasiAlignment ? 2.6 : 1.2]} />
                            <meshBasicMaterial
                                color={isRasiAlignment ? "#fbbf24" : color}
                                opacity={isRasiAlignment ? 1.0 : 0.85}
                                transparent
                            />
                        </mesh>
                    </group>
                );
            })}

            {/* Pada sub-dividers (only for Nakshatras) */}
            {showPadas && labels.map((_, i) => {
                return [1, 2, 3].map(p => {
                    const subAngle = (i * angleStep) + (p * (angleStep / 4));
                    const globalPadaIdx = i * 4 + p;
                    const isShown = i === activeIndex || inspectedPadas.includes(globalPadaIdx) || inspectedPadas.includes(globalPadaIdx - 1);
                    const isRasiBound = globalPadaIdx % 9 === 0;
                    const tickLen = isRasiBound ? bandWidth : (isShown ? bandWidth * 0.65 : bandWidth * 0.45);
                    const tickPos = isRasiBound ? radius : (outerR - tickLen / 2);

                    return (
                        <group key={`pada-${i}-${p}`} rotation={[0, subAngle, 0]}>
                            <mesh position={[tickPos, 0.14, 0]}>
                                <boxGeometry args={[tickLen, 0.3, isRasiBound ? 2.4 : (isShown ? 1.35 : 0.55)]} />
                                <meshBasicMaterial
                                    color={isRasiBound ? "#fbbf24" : (isShown ? "#fef08a" : color)}
                                    opacity={isRasiBound ? 1.0 : (isShown ? 0.98 : 0.65)}
                                    transparent
                                />
                            </mesh>
                        </group>
                    );
                });
            })}

            {/* Active Nakshatra Pada highlight wedge & number badges (1, 2, 3, 4) */}
            {showPadas && [0, 1, 2, 3].map(pIdx => {
                const padaStep = angleStep / 4;
                const pAngle = (activeIndex * angleStep) + ((pIdx + 0.5) * padaStep);
                const isCurrentPada = activePada === pIdx;
                return (
                    <group key={`active-pada-${pIdx}`} rotation={[0, pAngle, 0]}>
                        {isCurrentPada && (
                            <>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.22, 0]}>
                                    <ringGeometry args={[innerR + 1.5, outerR - 1.5, 24, 1, -padaStep / 2, padaStep]} />
                                    <meshBasicMaterial
                                        color="#fbbf24"
                                        opacity={0.72}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.28, 0]}>
                                    <ringGeometry args={[outerR - 2.6, outerR + 3.2, 24, 1, -padaStep / 2, padaStep]} />
                                    <meshBasicMaterial
                                        color="#fef08a"
                                        opacity={1.0}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                            </>
                        )}
                        <object3D
                            position={[innerR - bandWidth * 0.25, 1.8, 0]}
                            ref={(el) => { if (targetsRef?.current) targetsRef.current[`pada_${pIdx + 1}`] = el; }}
                        />
                        <BodyLabel
                            position={[innerR - bandWidth * 0.25, 1.8, 0]}
                            maxDistance={requestedPadas.includes(activeIndex * 4 + pIdx) ? Infinity : 2200}
                            bodyRadius={2} // moves aside for the names on the ring
                            // Not clickable during a hover, or it could take the mouse from the name that shows it.
                            className={`!px-1 !py-0 text-[11px] tabular-nums ${hoverTarget ? 'pointer-events-none' : ''}`}
                            selected={isCurrentPada || focusTarget === `PADA_${pIdx + 1}`}
                            onClick={() => onFocus(`PADA_${pIdx + 1}`)}
                        >
                            P{pIdx + 1}
                        </BodyLabel>
                    </group>
                );
            })}

            {inspectedPadas.map((pada) => (
                <group key={`inspected-pada-${pada}`} rotation={[0, (pada + 0.5) * (angleStep / 4), 0]}>
                    <BodyLabel
                        position={[innerR - bandWidth * 0.25, 1.8, 0]}
                        bodyRadius={2}
                        className="pointer-events-none !px-1 !py-0 text-[11px] tabular-nums"
                        selected={pada === markedPada}
                    >
                        P{(pada % 4) + 1}
                    </BodyLabel>
                </group>
            ))}

            {/* Labels and Highlights (Centered in segments) */}
            {labels.map((label, i) => {
                const angle = (i + 0.5) * angleStep; // CCW (Prograde) distribution
                const isSelected = i === activeIndex;
                const isFocused = Boolean(targetPrefix) && focusTarget === `${targetPrefix.toUpperCase()}_${i}`;
                const degStart = i * (360 / segments);
                const degEnd = (i + 1) * (360 / segments);
                const enName = dataKeys && dataKeys[i] ? dataKeys[i] : label;

                return (
                    <group key={`label-${i}`} rotation={[0, angle, 0]}>
                        {/* Active Segment Highlight Wedge + Glowing Rim Arcs */}
                        {isSelected && (
                            <>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                                    <ringGeometry args={[innerR, outerR, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial
                                        color={color}
                                        opacity={focused ? 0.68 : 0.48 * (dimmed ? 0.65 : 1)}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
                                    <ringGeometry args={[innerR - 3.6, innerR + 2.2, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial color={color} opacity={1.0} transparent side={THREE.DoubleSide} depthWrite={false} />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
                                    <ringGeometry args={[outerR - 2.2, outerR + 3.8, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial color={color} opacity={1.0} transparent side={THREE.DoubleSide} depthWrite={false} />
                                </mesh>
                            </>
                        )}

                        {/* Focus anchor for URL ?focus=<rasi|nakshatra> */}
                        {targetPrefix && (
                            <object3D
                                position={[radius, 1.0, 0]}
                                ref={(el) => { if (targetsRef?.current) targetsRef.current[`${targetPrefix}_${i}`] = el; }}
                            />
                        )}

                        {/* Label */}
                        <Html
                            position={[labelRadius, 1.0, 0]}
                            center
                            zIndexRange={[isSelected || isFocused ? 112 : 100, 0]}
                            style={{ pointerEvents: 'none' }}
                        >
                            <div className="relative flex flex-col items-center group pointer-events-auto">
                                {/* The Label Pill */}
                                <div
                                    title={`${enName}: ${toDMS(degStart)} – ${toDMS(degEnd)}`}
                                    onPointerEnter={() => onHover?.(`${targetPrefix.toUpperCase()}_${i}`)}
                                    onPointerLeave={() => onHover?.(null)}
                                    onClick={(e) => {
                                        if (!targetPrefix) return;
                                        e.stopPropagation();
                                        onFocus?.(`${targetPrefix.toUpperCase()}_${i}`);
                                    }}
                                    className={`touch-manipulation cursor-pointer whitespace-nowrap rounded border px-1.5 py-px font-sans transition-opacity ${isSelected || isFocused ? 'font-bold' : 'font-medium'} ${isSelected || isFocused ? '' : dimmed ? 'opacity-25 group-hover:opacity-100' : 'opacity-80 group-hover:opacity-100'}`}
                                    style={{
                                        backgroundColor: isSelected ? color : 'rgba(0,0,0,0.72)',
                                        color: isSelected ? '#1a1511' : color,
                                        borderColor: isFocused ? '#f3ead8' : color,
                                        fontSize: `${labelSize}px`,
                                    }}
                                >
                                    {label}
                                    {isSelected && occupantLabel && <span className="font-normal"> · {occupantLabel}</span>}
                                </div>
                            </div>
                        </Html>
                    </group>
                );
            })}
        </group>
    );
}
