import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getHolePosition, HOLE_RADIUS } from '../../engine/terrain';

export function HoleBeacon() {
  const beamRef = useRef<THREE.Mesh>(null);
  const holePos = getHolePosition();

  useFrame(({ clock }) => {
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.24 + Math.sin(clock.elapsedTime * 3) * 0.08;
    }
  });

  return (
    <group position={holePos}>
      {/* Dark hole cup */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HOLE_RADIUS, 24]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      {/* White cup rim */}
      <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[HOLE_RADIUS, HOLE_RADIUS + 0.025, 24]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>

      {/* Glowing green vertical beam */}
      <mesh ref={beamRef} position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.11, 0.15, 7, 16, 1, true]} />
        <meshBasicMaterial
          color="#4ade80"
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Flag pole */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 2.8, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Red flag */}
      <mesh position={[0.26, 2.55, 0]}>
        <boxGeometry args={[0.5, 0.32, 0.02]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} />
      </mesh>
    </group>
  );
}
