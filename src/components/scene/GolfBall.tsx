import { useMemo } from 'react';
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
  const advanceGauge = useGameStore((s) => s.advanceGauge);
  const updateSimState = useGameStore((s) => s.updateSimState);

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

  const trailColor = lastPangya ? '#38bdf8' : '#fef08a';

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
    </group>
  );
}
