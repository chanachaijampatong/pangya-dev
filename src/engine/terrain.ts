export type SurfaceType = 'tee' | 'fairway' | 'rough' | 'bunker' | 'green' | 'ob';

export const TEE_POS: [number, number] = [0, 20];
export const HOLE_XZ: [number, number] = [0, -26];
export const GREEN_RADIUS = 11.5;
export const HOLE_RADIUS = 0.16;

export function getTerrainHeight(x: number, z: number): number {
  // Gentle rolling fairway + sloped green around HOLE_XZ
  const fairwayWave = Math.sin(z * 0.08) * 0.18 + Math.cos(x * 0.12) * 0.08;

  // Green undulation: subtle left-to-right and front-to-back slope for putting reads
  const dx = x - HOLE_XZ[0];
  const dz = z - HOLE_XZ[1];
  const distGreen = Math.hypot(dx, dz);
  const greenWeight = Math.max(0, 1 - distGreen / (GREEN_RADIUS + 3));

  const greenSlope =
    (dx * 0.032 + dz * 0.025 + Math.sin(dx * 0.35) * 0.08) * greenWeight;

  // Bunker depression on the left-front of green (-9.5, -18)
  const bx = x - -9.5;
  const bz = z - -18;
  const bDist = Math.hypot(bx, bz);
  const bunkerDip = bDist < 4.2 ? -0.42 * (1 - bDist / 4.2) : 0;

  return fairwayWave * (1 - greenWeight * 0.7) + greenSlope + bunkerDip;
}

export function getTerrainNormal(x: number, z: number): [number, number, number] {
  const eps = 0.15;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);

  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

export function getSurfaceType(x: number, z: number): SurfaceType {
  if (Math.abs(x) > 25 || z > 30 || z < -45) return 'ob';

  const dHole = Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
  if (dHole <= GREEN_RADIUS) return 'green';

  const dBunker = Math.hypot(x - -9.5, z - -18);
  if (dBunker <= 3.8) return 'bunker';

  const dTee = Math.hypot(x - TEE_POS[0], z - TEE_POS[1]);
  if (dTee <= 3.2) return 'tee';

  if (Math.abs(x) <= 7.5 && z <= 23 && z >= -20) return 'fairway';

  return 'rough';
}

export function getHolePosition(): [number, number, number] {
  return [HOLE_XZ[0], getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]), HOLE_XZ[1]];
}
