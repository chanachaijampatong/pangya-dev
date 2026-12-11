import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getTerrainHeight,
  getTerrainNormal,
  GREEN_RADIUS,
  HOLE_XZ,
} from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function GreenGrid() {
  const showGreenGrid = useGameStore((s) => s.showGreenGrid);
  const dotsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const gridLines = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const step = 1.6;
    const range = GREEN_RADIUS - 1;

    for (let x = -range; x <= range; x += step) {
      for (let z = -range; z < range; z += 0.6) {
        const wx1 = HOLE_XZ[0] + x;
        const wz1 = HOLE_XZ[1] + z;
        const wx2 = HOLE_XZ[0] + x;
        const wz2 = HOLE_XZ[1] + z + 0.6;
        if (Math.hypot(x, z) <= GREEN_RADIUS && Math.hypot(x, z + 0.6) <= GREEN_RADIUS) {
          points.push(
            new THREE.Vector3(wx1, getTerrainHeight(wx1, wz1) + 0.025, wz1),
            new THREE.Vector3(wx2, getTerrainHeight(wx2, wz2) + 0.025, wz2)
          );
        }
      }
    }

    for (let z = -range; z <= range; z += step) {
      for (let x = -range; x < range; x += 0.6) {
        const wx1 = HOLE_XZ[0] + x;
        const wz1 = HOLE_XZ[1] + z;
        const wx2 = HOLE_XZ[0] + x + 0.6;
        const wz2 = HOLE_XZ[1] + z;
        if (Math.hypot(x, z) <= GREEN_RADIUS && Math.hypot(x + 0.6, z) <= GREEN_RADIUS) {
          points.push(
            new THREE.Vector3(wx1, getTerrainHeight(wx1, wz1) + 0.025, wz1),
            new THREE.Vector3(wx2, getTerrainHeight(wx2, wz2) + 0.025, wz2)
          );
        }
      }
    }

    const geo = new THREE.BufferGeometry().setFromPoints(points);
    return geo;
  }, []);

  const slopeNodes = useMemo(() => {
    const nodes: { x: number; z: number; nx: number; nz: number }[] = [];
    const step = 1.6;
    const range = GREEN_RADIUS - 1.5;
    for (let x = -range; x <= range; x += step) {
      for (let z = -range; z <= range; z += step) {
        if (Math.hypot(x, z) <= GREEN_RADIUS - 0.8) {
          const wx = HOLE_XZ[0] + x;
          const wz = HOLE_XZ[1] + z;
          const [nx, , nz] = getTerrainNormal(wx, wz);
          nodes.push({ x: wx, z: wz, nx, nz });
        }
      }
    }
    return nodes;
  }, []);

  useFrame(({ clock }) => {
    if (!showGreenGrid || !dotsRef.current) return;
    const t = (clock.elapsedTime * 0.9) % 1;
    for (let i = 0; i < slopeNodes.length; i++) {
      const n = slopeNodes[i];
      const offsetX = n.nx * 14 * (t - 0.5);
      const offsetZ = n.nz * 14 * (t - 0.5);
      const px = n.x + offsetX;
      const pz = n.z + offsetZ;
      dummy.position.set(px, getTerrainHeight(px, pz) + 0.035, pz);
      dummy.scale.setScalar(0.055);
      dummy.updateMatrix();
      dotsRef.current.setMatrixAt(i, dummy.matrix);
    }
    dotsRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!showGreenGrid) return null;

  return (
    <group>
      <lineSegments geometry={gridLines}>
        <lineBasicMaterial color="#a3ff7a" transparent opacity={0.45} />
      </lineSegments>
      <instancedMesh ref={dotsRef} args={[undefined, undefined, slopeNodes.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
    </group>
  );
}
