import { useMemo } from 'react';
import * as THREE from 'three';
import {
  getSurfaceType,
  getTerrainHeight,
  HOLE_XZ,
  TEE_POS,
} from '../../engine/terrain';

function StripedCourseMesh() {
  const geometry = useMemo(() => {
    const width = 62;
    const depth = 82;
    const segX = 110;
    const segZ = 140;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 6; // shift center toward -Z
      pos.setZ(i, z);

      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      const surface = getSurfaceType(x, z);
      const stripe = Math.floor((z + 60) / 1.8) % 2 === 0;

      if (surface === 'green') {
        c.set(stripe ? '#3cd65c' : '#31c450');
      } else if (surface === 'tee') {
        c.set('#2eb84a');
      } else if (surface === 'fairway') {
        c.set(stripe ? '#44cc58' : '#39ba4c');
      } else if (surface === 'bunker') {
        c.set('#e8d29d');
      } else if (surface === 'ob') {
        c.set('#226b32');
      } else {
        c.set(stripe ? '#2b9440' : '#258538');
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.85} metalness={0.02} />
    </mesh>
  );
}

function WoodenFence({ position, rotationY = 0, count = 5 }: { position: [number, number, number]; rotationY?: number; count?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {Array.from({ length: count }).map((_, idx) => (
        <mesh key={idx} position={[idx * 1.4, 0.45, 0]} castShadow>
          <boxGeometry args={[0.14, 0.9, 0.14]} />
          <meshStandardMaterial color="#b07d4f" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[((count - 1) * 1.4) / 2, 0.65, 0]} castShadow>
        <boxGeometry args={[count * 1.4, 0.1, 0.08]} />
        <meshStandardMaterial color="#c48f5e" roughness={0.9} />
      </mesh>
      <mesh position={[((count - 1) * 1.4) / 2, 0.3, 0]} castShadow>
        <boxGeometry args={[count * 1.4, 0.1, 0.08]} />
        <meshStandardMaterial color="#c48f5e" roughness={0.9} />
      </mesh>
    </group>
  );
}

function SakuraBush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#ff9ec4" roughness={0.8} />
      </mesh>
      <mesh position={[0.65, 0.45, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial color="#ffb7d5" roughness={0.8} />
      </mesh>
      <mesh position={[-0.6, 0.4, -0.15]} castShadow>
        <dodecahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#f472b6" roughness={0.8} />
      </mesh>
    </group>
  );
}

function WoodenCart({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.45, 0]}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[1.6, 0.5, 1.0]} />
        <meshStandardMaterial color="#9c6638" roughness={0.85} />
      </mesh>
      {[-0.6, 0.6].map((zOff, i) => (
        <mesh key={i} position={[0, 0.35, zOff]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.1, 16]} />
          <meshStandardMaterial color="#6b4423" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[1.1, 0.5, 0]} rotation={[0, 0, -0.2]} castShadow>
        <boxGeometry args={[0.9, 0.08, 0.1]} />
        <meshStandardMaterial color="#85522a" />
      </mesh>
    </group>
  );
}

function FantasyCottage({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -0.2, 0]}>
      {/* Main walls */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[4.4, 3.2, 3.6]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.85} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 4.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.6, 2.2, 4]} />
        <meshStandardMaterial color="#8b4513" roughness={0.8} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.9, 1.82]}>
        <boxGeometry args={[0.9, 1.8, 0.08]} />
        <meshStandardMaterial color="#5c3a21" />
      </mesh>
      {/* Windows */}
      {[-1.2, 1.2].map((xOff, i) => (
        <mesh key={i} position={[xOff, 1.8, 1.82]}>
          <boxGeometry args={[0.7, 0.7, 0.08]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

export function CourseScene() {
  const holeY = getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]);
  const teeY = getTerrainHeight(TEE_POS[0], TEE_POS[1]);

  return (
    <group>
      <StripedCourseMesh />

      {/* Tee markers */}
      <mesh position={[-1.4, teeY + 0.08, TEE_POS[1]]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[1.4, teeY + 0.08, TEE_POS[1]]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Background props inspired by reference */}
      <WoodenFence position={[-12, holeY, -39]} rotationY={0.18} count={6} />
      <WoodenFence position={[5, holeY, -39]} rotationY={-0.15} count={5} />
      <WoodenCart position={[3.2, getTerrainHeight(3.2, -38.5), -38.5]} />
      <FantasyCottage position={[11, getTerrainHeight(11, -43), -43]} />

      {/* Pink sakura bushes around perimeter */}
      <SakuraBush position={[-16, getTerrainHeight(-16, -36), -36]} scale={1.3} />
      <SakuraBush position={[-13, getTerrainHeight(-13, -40), -40]} scale={1.0} />
      <SakuraBush position={[-6, getTerrainHeight(-6, -42), -42]} scale={1.2} />
      <SakuraBush position={[16, getTerrainHeight(16, -36), -36]} scale={1.4} />
      <SakuraBush position={[18, getTerrainHeight(18, -22), -22]} scale={1.1} />
      <SakuraBush position={[-18, getTerrainHeight(-18, -12), -12]} scale={1.2} />
      <SakuraBush position={[-17, getTerrainHeight(-17, 6), 6]} scale={1.1} />
      <SakuraBush position={[17, getTerrainHeight(17, 8), 8]} scale={1.2} />

      {/* Wooden Billboard on top-right */}
      <group position={[12, getTerrainHeight(12, -36), -36]} rotation={[0, -0.3, 0]}>
        <mesh position={[-0.9, 1.0, 0]} castShadow>
          <boxGeometry args={[0.16, 2.0, 0.16]} />
          <meshStandardMaterial color="#7c4d25" />
        </mesh>
        <mesh position={[0.9, 1.0, 0]} castShadow>
          <boxGeometry args={[0.16, 2.0, 0.16]} />
          <meshStandardMaterial color="#7c4d25" />
        </mesh>
        <mesh position={[0, 1.7, 0]} castShadow>
          <boxGeometry args={[2.3, 1.3, 0.14]} />
          <meshStandardMaterial color="#fef08a" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}
