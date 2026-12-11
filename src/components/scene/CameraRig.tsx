import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getHolePosition } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function CameraRig() {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0, -10));
  const ballPos = useGameStore((s) => s.ballPos);
  const aimYaw = useGameStore((s) => s.aimYaw);
  const cameraMode = useGameStore((s) => s.cameraMode);

  useFrame((_, delta) => {
    const hole = getHolePosition();
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();

    if (cameraMode === 'drone') {
      desiredPos.set(ballPos[0] + 6, ballPos[1] + 14, ballPos[2] + 8);
      desiredLook.set(hole[0], hole[1], hole[2]);
    } else if (cameraMode === 'follow') {
      desiredPos.set(ballPos[0] + 1.2, ballPos[1] + 2.4, ballPos[2] + 5.2);
      desiredLook.set(ballPos[0], ballPos[1] + 0.3, ballPos[2] - 2);
    } else {
      // 'aim' behind golfer looking along aimYaw
      const backDist = 4.2;
      const sideOffset = 0.25;
      const sinY = Math.sin(aimYaw);
      const cosY = Math.cos(aimYaw);
      desiredPos.set(
        ballPos[0] + sinY * backDist + cosY * sideOffset,
        ballPos[1] + 1.85,
        ballPos[2] + cosY * backDist - sinY * sideOffset
      );
      desiredLook.set(
        ballPos[0] - sinY * 14,
        ballPos[1] + 0.5,
        ballPos[2] - cosY * 14
      );
    }

    const lerpAlpha = Math.min(1, delta * 5.5);
    camera.position.lerp(desiredPos, lerpAlpha);
    targetLook.current.lerp(desiredLook, lerpAlpha);
    camera.lookAt(targetLook.current);
  });

  return null;
}
