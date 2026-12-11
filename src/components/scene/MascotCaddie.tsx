import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function MascotCaddie() {
  const bagRef = useRef<THREE.Group>(null);
  const ballPos = useGameStore((s) => s.ballPos);
  const lastSafePos = useGameStore((s) => s.lastSafePos);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const aimYaw = useGameStore((s) => s.aimYaw);

  useFrame(({ clock }) => {
    if (bagRef.current) {
      bagRef.current.position.y = 0.85 + Math.sin(clock.elapsedTime * 2.6) * 0.12;
      bagRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.8) * 0.08;
    }
  });

  // Stay anchored at the shot origin while the ball is in flight
  const anchorPos =
    swingPhase === 'flying' || swingPhase === 'holed' ? lastSafePos : ballPos;

  const sinY = Math.sin(aimYaw);
  const cosY = Math.cos(aimYaw);
  const mx = anchorPos[0] + cosY * 1.15 - sinY * 0.6;
  const mz = anchorPos[2] - sinY * 1.15 - cosY * 0.6;
  const my = getTerrainHeight(mx, mz);

  return (
    <group position={[mx, my, mz]} rotation={[0, aimYaw, 0]}>
      {/* Ground shadow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.28, 16]} />
        <meshBasicMaterial color="#166534" transparent opacity={0.32} />
      </mesh>

      {/* Floating Paper Bag Mascot (Papel style) */}
      <group ref={bagRef} position={[0, 0.85, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.52, 0.28]} />
          <meshStandardMaterial color="#f5d0b5" roughness={0.85} />
        </mesh>
        {/* Top fold */}
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.38, 0.06, 0.16]} />
          <meshStandardMaterial color="#e8b896" />
        </mesh>
        {/* Cute eyes */}
        <mesh position={[-0.09, 0.06, 0.145]}>
          <sphereGeometry args={[0.024, 8, 8]} />
          <meshBasicMaterial color="#3f2a1d" />
        </mesh>
        <mesh position={[0.09, 0.06, 0.145]}>
          <sphereGeometry args={[0.024, 8, 8]} />
          <meshBasicMaterial color="#3f2a1d" />
        </mesh>
        {/* Cute mouth */}
        <mesh position={[0, 0.01, 0.145]}>
          <boxGeometry args={[0.06, 0.018, 0.01]} />
          <meshBasicMaterial color="#3f2a1d" />
        </mesh>
      </group>
    </group>
  );
}
