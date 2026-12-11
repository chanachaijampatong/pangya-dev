import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { stepBallPhysics } from '../../engine/physics';
import { getClubById } from '../../engine/clubs';
import { getTerrainHeight } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function GolfBall() {
  const ballPos = useGameStore((s) => s.ballPos);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const simState = useGameStore((s) => s.simState);
  const activeShotInput = useGameStore((s) => s.activeShotInput);
  const aimYaw = useGameStore((s) => s.aimYaw);
  const clubId = useGameStore((s) => s.clubId);
  const lastPangya = useGameStore((s) => s.lastPangya);
  const lastSkillUsed = useGameStore((s) => s.lastSkillUsed);
  const advanceGauge = useGameStore((s) => s.advanceGauge);
  const updateSimState = useGameStore((s) => s.updateSimState);

  const pangyaBurstRef = useRef<THREE.Mesh>(null);

  // Trigger expanding burst animation when lastPangya becomes true
  useFrame((_, delta) => {
    if (lastPangya && pangyaBurstRef.current) {
      const mesh = pangyaBurstRef.current;
      const scale = (mesh.userData.scale ?? 0) + delta * 6;
      mesh.scale.setScalar(scale);
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.5 - scale * 0.35);
      mesh.userData.scale = scale;
      if (scale > 2.6) mesh.scale.setScalar(0);
    }
  });

  useFrame((_, delta) => {
    if (swingPhase === 'power' || swingPhase === 'impact') {
      advanceGauge(delta);
    } else if (swingPhase === 'flying' && activeShotInput) {
      const next = stepBallPhysics(simState, delta, activeShotInput);
      updateSimState(next);
    }
  });

  const aimPoints = useMemo(() => {
    const club = getClubById(clubId);
    const previewDist = Math.min(club.maxDistance * 0.65, 22);
    const dirX = -Math.sin(aimYaw);
    const dirZ = -Math.cos(aimYaw);
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const t = (i / 14) * previewDist;
      const x = ballPos[0] + dirX * t;
      const z = ballPos[2] + dirZ * t;
      pts.push([x, getTerrainHeight(x, z) + 0.04, z]);
    }
    return pts;
  }, [ballPos, aimYaw, clubId]);

  const trailColor =
    lastSkillUsed === 'tomahawk'
      ? '#f97316'
      : lastSkillUsed === 'cobra'
        ? '#a855f7'
        : lastSkillUsed === 'power' || lastPangya
          ? '#38bdf8'
          : '#fef08a';

  return (
    <group>
      {/* Golf ball */}
      <mesh position={ballPos} castShadow>
        <sphereGeometry args={[0.045, 20, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Subtle flame/aura above ball when ready to hit */}
      {swingPhase === 'idle' && (
        <mesh position={[ballPos[0], ballPos[1] + 0.09, ballPos[2]]}>
          <coneGeometry args={[0.055, 0.18, 12]} />
          <meshBasicMaterial
            color={lastPangya ? '#38bdf8' : '#4ade80'}
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Aiming line */}
      {swingPhase !== 'flying' && swingPhase !== 'holed' && (
        <Line
          points={aimPoints}
          color="#ffffff"
          lineWidth={1.6}
          dashed
          dashScale={2}
          dashSize={0.5}
          gapSize={0.35}
          transparent
          opacity={0.75}
        />
      )}

      {/* Landing Zone Preview ring at club target distance along aimYaw */}
      {swingPhase === 'idle' && (
        <mesh
          position={[aimPoints[aimPoints.length - 1][0], 0.021, aimPoints[aimPoints.length - 1][2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0, 0.55, 32]} />
          <meshBasicMaterial
            transparent
            opacity={0.5}
            color={lastSkillUsed === 'tomahawk' ? '#f97316' : '#38bdf8'}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Flight trail */}
      {simState.trail.length >= 2 && (
        <Line
          points={simState.trail}
          color={trailColor}
          lineWidth={lastPangya ? 4 : 2.5}
          transparent
          opacity={0.85}
        />
      )}

      {/* Expanding Pangya impact ring burst */}
      {lastPangya && (
        <mesh ref={pangyaBurstRef} position={ballPos} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0, 0.6, 32]} />
          <meshBasicMaterial
            transparent
            opacity={0.5}
            color="#38bdf8"
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
