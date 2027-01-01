import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import BodyLabel from './BodyLabel.jsx';
import * as THREE from 'three';
import { R_NODE_ORBIT } from './sceneScale.js';

export default function LunarNodes({ nodePos, nodePosRef, lang, onFocus, focusTarget, targetsRef }) {
    const rahuGroupRef = useRef();
    const ketuGroupRef = useRef();
    const rahuLabel = lang === 'te' ? "రాహువు" : "Rahu";
    const ketuLabel = lang === 'te' ? "కేతువు" : "Ketu";

    useFrame(() => {
        const live = nodePosRef?.current || nodePos;
        if (rahuGroupRef.current && live) {
            rahuGroupRef.current.rotation.y = THREE.MathUtils.degToRad(live.rahu);
        }
        if (ketuGroupRef.current && live) {
            ketuGroupRef.current.rotation.y = THREE.MathUtils.degToRad(live.ketu);
        }
    });

    return (
        <group>
            {/* Rahu */}
            <group ref={rahuGroupRef} rotation={[0, THREE.MathUtils.degToRad(nodePos.rahu), 0]}>
                <group position={[R_NODE_ORBIT, 0, 0]}>
                    <mesh ref={(el) => { if (targetsRef?.current) targetsRef.current.rahu = el; }} rotation={[Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('RAHU'); }}>
                        <torusGeometry args={[1.7, 0.45, 12, 24]} />
                        <meshStandardMaterial color="#4ade80" emissive="#4ade80" emissiveIntensity={2} />
                    </mesh>
                    <BodyLabel position={[0, 0, 0]} bodyRadius={2} maxDistance={1600} outwardFrom={rahuGroupRef} className="!px-2 text-[11px]" selected={focusTarget === 'RAHU'} onClick={() => onFocus('RAHU')}>{rahuLabel}</BodyLabel>
                </group>
            </group>
            {/* Ketu */}
            <group ref={ketuGroupRef} rotation={[0, THREE.MathUtils.degToRad(nodePos.ketu), 0]}>
                <group position={[R_NODE_ORBIT, 0, 0]}>
                    <mesh ref={(el) => { if (targetsRef?.current) targetsRef.current.ketu = el; }} rotation={[Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('KETU'); }}>
                        <torusGeometry args={[1.7, 0.45, 12, 24]} />
                        <meshStandardMaterial color="#f87171" emissive="#f87171" emissiveIntensity={2} />
                    </mesh>
                    <BodyLabel position={[0, 0, 0]} bodyRadius={2} maxDistance={1600} outwardFrom={ketuGroupRef} className="!px-2 text-[11px]" selected={focusTarget === 'KETU'} onClick={() => onFocus('KETU')}>{ketuLabel}</BodyLabel>
                </group>
            </group>
        </group>
    );
}
