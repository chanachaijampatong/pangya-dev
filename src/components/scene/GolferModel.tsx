import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function GolferModel() {
  const swingPivotRef = useRef<THREE.Group>(null);
  const sparkleRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null, null]);
  const ballPos = useGameStore((s) => s.ballPos);
  const lastSafePos = useGameStore((s) => s.lastSafePos);
  const aimYaw = useGameStore((s) => s.aimYaw);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const gaugePos = useGameStore((s) => s.gaugePos);

  useFrame(({ clock }) => {
    if (!swingPivotRef.current) return;
    if (swingPhase === 'power') {
      swingPivotRef.current.rotation.z = -gaugePos * 1.45;
    } else if (swingPhase === 'impact') {
      swingPivotRef.current.rotation.z = -gaugePos * 1.15;
    } else if (swingPhase === 'flying') {
      swingPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        swingPivotRef.current.rotation.z,
        1.25,
        0.2
      );
    } else if (swingPhase === 'holed') {
      // Celebratory arms-up pose
      swingPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        swingPivotRef.current.rotation.z,
        -1.55,
        0.15
      );
    } else {
      swingPivotRef.current.rotation.z = Math.sin(clock.elapsedTime * 2) * 0.025;
    }

    // Idle floating golden-green sparkle particles around the golfer
    if (swingPhase === 'idle') {
      sparkleRefs.current.forEach((ref, i) => {
        if (!ref) return;
        const offset = i * 2.1;
        ref.position.y = 0.9 + Math.sin(clock.elapsedTime * 2 + offset) * 0.18;
        ref.position.z = Math.cos(clock.elapsedTime * 1.6 + offset) * 0.22;
        ref.position.x = Math.sin(clock.elapsedTime * 1.3 + offset) * 0.16;
        ref.rotation.z = clock.elapsedTime * 3 + offset;
        ;(ref.material as THREE.MeshBasicMaterial).opacity =
          0.55 + Math.sin(clock.elapsedTime * 4 + offset) * 0.25;
      });
    }
  });

  // Stay anchored at the shot origin while the ball is in flight so the golfer never floats
  const anchorPos =
    swingPhase === 'flying' || swingPhase === 'holed' ? lastSafePos : ballPos;

  const sideDist = 0.54;
  const backDist = 0.06;
  const sinY = Math.sin(aimYaw);
  const cosY = Math.cos(aimYaw);

  const gx = anchorPos[0] - cosY * sideDist + sinY * backDist;
  const gz = anchorPos[2] + sinY * sideDist + cosY * backDist;
  const gy = getTerrainHeight(gx, gz);

  return (
    <group position={[gx, gy, gz]} rotation={[0, aimYaw + Math.PI / 2, 0]}>
      {/* Ground Contact Shadow */}
      <mesh position={[0.04, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 24]} />
        <meshBasicMaterial color="#14532d" transparent opacity={0.35} />
      </mesh>

      {/* Left & Right Legs */}
      {[-0.095, 0.095].map((zOff, i) => (
        <group key={i} position={[0, 0, zOff]}>
          {/* Sneaker */}
          <mesh position={[0.03, 0.05, 0]} castShadow>
            <boxGeometry args={[0.19, 0.09, 0.1]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.5} />
          </mesh>
          <mesh position={[0.03, 0.015, 0]}>
            <boxGeometry args={[0.2, 0.03, 0.105]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          {/* White Sock */}
          <mesh position={[0, 0.13, 0]} castShadow>
            <cylinderGeometry args={[0.046, 0.044, 0.1, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Lower Leg (Calf) */}
          <mesh position={[0, 0.29, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.042, 0.24, 12]} />
            <meshStandardMaterial color="#fde0c8" roughness={0.7} />
          </mesh>
          {/* Upper Leg (Thigh) */}
          <mesh position={[-0.01, 0.51, 0]} rotation={[0, 0, -0.05]} castShadow>
            <cylinderGeometry args={[0.068, 0.052, 0.24, 12]} />
            <meshStandardMaterial color="#fde0c8" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Hips / White Pleated Skirt-Shorts */}
      <mesh position={[-0.01, 0.67, 0]} castShadow>
        <cylinderGeometry args={[0.145, 0.19, 0.22, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>

      {/* Upper Body (leaning slightly toward the ball) */}
      <group position={[0.03, 0.77, 0]} rotation={[0, 0, -0.22]}>
        {/* Waist & Torso */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.115, 0.36, 16]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.55} />
        </mesh>
        {/* White Jacket Collar & Front Trim */}
        <mesh position={[0.05, 0.33, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.1, 0.07, 14]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0.125, 0.18, 0]}>
          <boxGeometry args={[0.025, 0.32, 0.04]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {/* Shoulders */}
        <mesh position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.065, 0.24, 8, 12]} />
          <meshStandardMaterial color="#22d3ee" roughness={0.55} />
        </mesh>

        {/* Neck */}
        <mesh position={[0.01, 0.41, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.048, 0.1, 12]} />
          <meshStandardMaterial color="#fde0c8" />
        </mesh>

        {/* Head & Anime Face */}
        <group position={[0.02, 0.56, 0]} rotation={[0, 0, 0.18]}>
          {/* Face Sphere */}
          <mesh castShadow>
            <sphereGeometry args={[0.145, 22, 22]} />
            <meshStandardMaterial color="#ffe4cc" roughness={0.65} />
          </mesh>

          {/* Left & Right Eyes (facing +X toward ball/target) */}
          {[-0.052, 0.052].map((zEye, idx) => (
            <group key={idx} position={[0.128, 0.0, zEye]} rotation={[0, Math.PI / 2, 0]}>
              {/* Sclera */}
              <mesh>
                <planeGeometry args={[0.042, 0.05]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Blue Iris */}
              <mesh position={[0, -0.002, 0.002]}>
                <circleGeometry args={[0.016, 12]} />
                <meshBasicMaterial color="#1d4ed8" />
              </mesh>
              {/* Pupil */}
              <mesh position={[0, -0.004, 0.003]}>
                <circleGeometry args={[0.008, 10]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              {/* Catchlight */}
              <mesh position={[0.006, 0.007, 0.004]}>
                <circleGeometry args={[0.004, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Subtle Blush */}
          {[-0.075, 0.075].map((zBlush, idx) => (
            <mesh key={idx} position={[0.122, -0.032, zBlush]} rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[0.018, 10]} />
              <meshBasicMaterial color="#fda4af" transparent opacity={0.55} />
            </mesh>
          ))}

          {/* Small Smile */}
          <mesh position={[0.135, -0.055, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.032, 0.008]} />
            <meshBasicMaterial color="#be123c" />
          </mesh>

          {/* Hair Crown & Front Bangs */}
          <mesh position={[-0.015, 0.035, 0]} castShadow>
            <sphereGeometry args={[0.154, 20, 20]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.45} />
          </mesh>
          <mesh position={[0.075, 0.095, 0]} rotation={[0, 0, -0.35]} castShadow>
            <boxGeometry args={[0.14, 0.07, 0.24]} />
            <meshStandardMaterial color="#2563eb" roughness={0.45} />
          </mesh>
          {/* Side Hair Locks */}
          {[-0.125, 0.125].map((zLock, idx) => (
            <mesh key={idx} position={[0.04, -0.06, zLock]} rotation={[0, 0, 0.1]} castShadow>
              <capsuleGeometry args={[0.032, 0.18, 6, 10]} />
              <meshStandardMaterial color="#2563eb" roughness={0.45} />
            </mesh>
          ))}
          {/* Long Flowing Back Hair */}
          <mesh position={[-0.12, -0.14, 0]} rotation={[0, 0, -0.22]} castShadow>
            <capsuleGeometry args={[0.105, 0.34, 8, 14]} />
            <meshStandardMaterial color="#1e40af" roughness={0.5} />
          </mesh>
        </group>

        {/* Two-Handed Golf Swing Pivot (Arms + Hands + Club) */}
        <group ref={swingPivotRef} position={[0.03, 0.32, 0]}>
          {/* Left & Right Arms meeting at the club grip */}
          {[-0.14, 0.14].map((zShoulder, idx) => (
            <group key={idx} position={[0, 0, zShoulder]}>
              {/* Upper Arm */}
              <mesh
                position={[0.06, -0.11, -zShoulder * 0.35]}
                rotation={[zShoulder > 0 ? 0.32 : -0.32, 0, 0.38]}
                castShadow
              >
                <capsuleGeometry args={[0.036, 0.18, 6, 10]} />
                <meshStandardMaterial color="#67e8f9" roughness={0.55} />
              </mesh>
              {/* Forearm */}
              <mesh
                position={[0.15, -0.27, -zShoulder * 0.78]}
                rotation={[zShoulder > 0 ? 0.25 : -0.25, 0, 0.28]}
                castShadow
              >
                <capsuleGeometry args={[0.03, 0.17, 6, 10]} />
                <meshStandardMaterial color="#fde0c8" roughness={0.7} />
              </mesh>
            </group>
          ))}

          {/* Hands Gripping Club */}
          <mesh position={[0.2, -0.37, 0]} castShadow>
            <sphereGeometry args={[0.046, 12, 12]} />
            <meshStandardMaterial color="#fde0c8" />
          </mesh>

          {/* Club Grip */}
          <mesh position={[0.21, -0.4, 0]} rotation={[0, 0, 0.32]} castShadow>
            <cylinderGeometry args={[0.018, 0.016, 0.22, 10]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>

          {/* Club Shaft */}
          <mesh position={[0.35, -0.74, 0]} rotation={[0, 0, 0.32]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.78, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.25} />
          </mesh>

          {/* Club Head */}
          <mesh position={[0.48, -1.07, 0]} castShadow>
            <boxGeometry args={[0.13, 0.055, 0.075]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Floating golden-green sparkle particles when idle */}
      {swingPhase === 'idle' && (
        <group position={[0, 0.85, 0]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              ref={(el) => (sparkleRefs.current[i] = el)}
              position={[(i % 2 === 0 ? -0.35 : 0.35), 0.4, (i - 2) * 0.25]}
            >
              <circleGeometry args={[0.05, 8]} />
              <meshBasicMaterial
                color="#fde047"
                transparent
                opacity={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
