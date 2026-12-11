import { ClubSpec } from './clubs';
import {
  getSurfaceType,
  getTerrainHeight,
  getTerrainNormal,
  HOLE_RADIUS,
  HOLE_XZ,
} from './terrain';

export type SkillType = 'none' | 'power' | 'tomahawk' | 'cobra';

export interface ShotInput {
  club: ClubSpec;
  powerRatio: number; // 0..1
  accuracyOffset: number; // -1..1 (0 = Pangya!)
  isPangya: boolean;
  aimYaw: number; // radians, 0 = -Z
  windSpeed: number; // m/s
  windAngleDeg: number; // 0 = -Z, 90 = +X
  spinX: number; // -1..1 (curve)
  spinY: number; // -1..1 (backspin..topspin)
  skill: SkillType;
  startPos: [number, number, number];
}

export interface BallSimState {
  pos: [number, number, number];
  vel: [number, number, number];
  isMoving: boolean;
  inHole: boolean;
  outOfBounds: boolean;
  bounced: boolean;
  trail: [number, number, number][];
}

const GRAVITY = 9.81;

export function createInitialVelocity(input: ShotInput): [number, number, number] {
  const { club, powerRatio, accuracyOffset, isPangya, aimYaw, skill, startPos } = input;
  const surface = getSurfaceType(startPos[0], startPos[2]);

  // Surface power penalty
  let surfacePenalty = 1.0;
  if (surface === 'rough') surfacePenalty = 0.85;
  if (surface === 'bunker') surfacePenalty = 0.62;

  const pangyaBonus = isPangya ? 1.04 : 1.0;
  const powerSkillBonus = skill === 'power' ? 1.18 : 1.0;

  // Hook/slice from missing Pangya sweet spot
  const missYaw = accuracyOffset * (club.id === 'PT' ? 0.08 : 0.16);
  const yaw = aimYaw + missYaw;

  const dirX = -Math.sin(yaw);
  const dirZ = -Math.cos(yaw);

  if (club.id === 'PT') {
    // Putter rolls directly on ground: v^2 / (2 * mu * g) ~ distance
    const targetDist = club.maxDistance * Math.max(0.05, powerRatio);
    const speed = Math.sqrt(2 * 0.92 * targetDist * 1.18);
    return [dirX * speed, 0, dirZ * speed];
  }

  let loftDeg = club.loftDeg;
  if (skill === 'tomahawk') loftDeg = Math.min(62, loftDeg + 18);
  if (skill === 'cobra') loftDeg = Math.max(8, loftDeg - 10);

  const loftRad = (loftDeg * Math.PI) / 180;
  const targetDist =
    club.maxDistance * Math.max(0.08, powerRatio) * surfacePenalty * pangyaBonus * powerSkillBonus;

  // Approximate launch speed for projectile range R = v^2 * sin(2*theta) / g
  const sin2Theta = Math.max(0.25, Math.sin(2 * loftRad));
  const speed = Math.sqrt((targetDist * GRAVITY) / sin2Theta) * 0.96;

  const vHoriz = speed * Math.cos(loftRad);
  const vVert = speed * Math.sin(loftRad);

  return [dirX * vHoriz, vVert, dirZ * vHoriz];
}

export function stepBallPhysics(
  state: BallSimState,
  dt: number,
  input: ShotInput
): BallSimState {
  if (!state.isMoving || state.inHole) return state;

  const clampedDt = Math.min(dt, 0.04);
  let [x, y, z] = state.pos;
  let [vx, vy, vz] = state.vel;
  let bounced = state.bounced;

  const groundY = getTerrainHeight(x, z);
  const isAirborne = y > groundY + 0.035 || vy > 0.25;

  if (isAirborne) {
    // Gravity
    vy -= GRAVITY * clampedDt;

    // Wind effect
    const windRad = (input.windAngleDeg * Math.PI) / 180;
    const windX = Math.sin(windRad) * input.windSpeed * 0.28 * input.club.windFactor;
    const windZ = -Math.cos(windRad) * input.windSpeed * 0.28 * input.club.windFactor;
    vx += windX * clampedDt;
    vz += windZ * clampedDt;

    // Magnus curve from spinX
    const horizSpeed = Math.hypot(vx, vz);
    if (horizSpeed > 1) {
      const rightX = -vz / horizSpeed;
      const rightZ = vx / horizSpeed;
      const curveAccel = input.spinX * input.club.spinFactor * 2.4;
      vx += rightX * curveAccel * clampedDt;
      vz += rightZ * curveAccel * clampedDt;
    }

    // Air drag
    const drag = 1 - 0.08 * clampedDt;
    vx *= drag;
    vz *= drag;
  } else {
    // Rolling on ground
    y = groundY + 0.021;
    vy = 0;

    const surface = getSurfaceType(x, z);
    const normal = getTerrainNormal(x, z);

    // Slope gravity along ground
    const slopeAccel = 4.6;
    vx += normal[0] * slopeAccel * clampedDt;
    vz += normal[2] * slopeAccel * clampedDt;

    // Surface friction
    let friction = 1.65;
    if (surface === 'green') friction = 0.88;
    else if (surface === 'fairway' || surface === 'tee') friction = 1.55;
    else if (surface === 'rough') friction = 3.2;
    else if (surface === 'bunker') friction = 5.5;

    const speed = Math.hypot(vx, vz);
    if (speed > 0.001) {
      const decel = friction * clampedDt;
      const newSpeed = Math.max(0, speed - decel);
      const ratio = newSpeed / speed;
      vx *= ratio;
      vz *= ratio;
    }
  }

  x += vx * clampedDt;
  y += vy * clampedDt;
  z += vz * clampedDt;

  // Ground impact & bounce
  const nextGroundY = getTerrainHeight(x, z);
  if (y <= nextGroundY + 0.021) {
    y = nextGroundY + 0.021;
    if (vy < -0.6) {
      const surface = getSurfaceType(x, z);
      let restitution = 0.42;
      let horizDamp = 0.72;

      if (surface === 'bunker') {
        restitution = 0.12;
        horizDamp = 0.35;
      } else if (surface === 'rough') {
        restitution = 0.25;
        horizDamp = 0.55;
      } else if (surface === 'green') {
        restitution = 0.36;
        horizDamp = 0.78;
      }

      if (input.skill === 'tomahawk' && !bounced) {
        restitution = 0.08;
        horizDamp = 0.25;
      }

      // Apply backspin/topspin on first bounce
      if (!bounced) {
        const spinMult = 1 + input.spinY * 0.35 * input.club.spinFactor;
        vx *= Math.max(0.15, horizDamp * spinMult);
        vz *= Math.max(0.15, horizDamp * spinMult);
        bounced = true;
      } else {
        vx *= horizDamp;
        vz *= horizDamp;
      }
      vy = -vy * restitution;
    } else {
      vy = 0;
    }
  }

  // Hole capture check
  const distToHole = Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
  const totalSpeed = Math.hypot(vx, vy, vz);
  if (distToHole <= HOLE_RADIUS && y <= nextGroundY + 0.15 && totalSpeed < 4.2) {
    return {
      pos: [HOLE_XZ[0], nextGroundY - 0.04, HOLE_XZ[1]],
      vel: [0, 0, 0],
      isMoving: false,
      inHole: true,
      outOfBounds: false,
      bounced,
      trail: [...state.trail, [HOLE_XZ[0], nextGroundY, HOLE_XZ[1]]],
    };
  }

  // OB check
  const surfaceNow = getSurfaceType(x, z);
  if (surfaceNow === 'ob') {
    return {
      ...state,
      isMoving: false,
      outOfBounds: true,
    };
  }

  // Stop threshold when rolling slowly on relatively flat ground
  const horizSpeedNow = Math.hypot(vx, vz);
  if (y <= nextGroundY + 0.03 && Math.abs(vy) < 0.05 && horizSpeedNow < 0.08) {
    return {
      pos: [x, nextGroundY + 0.021, z],
      vel: [0, 0, 0],
      isMoving: false,
      inHole: false,
      outOfBounds: false,
      bounced,
      trail: state.trail,
    };
  }

  const lastTrail = state.trail[state.trail.length - 1];
  const shouldAddTrail =
    !lastTrail ||
    Math.hypot(x - lastTrail[0], y - lastTrail[1], z - lastTrail[2]) > 0.35;

  return {
    pos: [x, y, z],
    vel: [vx, vy, vz],
    isMoving: true,
    inHole: false,
    outOfBounds: false,
    bounced,
    trail: shouldAddTrail ? [...state.trail.slice(-120), [x, y, z]] : state.trail,
  };
}
