import { create } from 'zustand';
import { ClubId, getClubById, suggestClub } from '../engine/clubs';
import {
  BallSimState,
  createInitialVelocity,
  ShotInput,
  SkillType,
} from '../engine/physics';
import { getSurfaceType, getTerrainHeight, HOLE_XZ, TEE_POS } from '../engine/terrain';
import { playHitSound, playHoleInSound } from '../engine/sound';

export type SwingPhase = 'idle' | 'power' | 'impact' | 'swinging' | 'flying' | 'holed';
export type CameraMode = 'aim' | 'drone' | 'follow';

interface GameState {
  // Ball & Course
  ballPos: [number, number, number];
  lastSafePos: [number, number, number];
  simState: BallSimState;
  activeShotInput: ShotInput | null;

  // Player & Scoring
  strokes: number;
  par: number;
  ptScore: number;
  spGauge: number; // 0..100
  lastPangya: boolean;
  lastSkillUsed: SkillType;
  statusBanner: string | null;

  // Aim & Controls
  clubId: ClubId;
  aimYaw: number;
  windSpeed: number;
  windAngleDeg: number;
  spinX: number;
  spinY: number;
  selectedSkill: SkillType;
  cameraMode: CameraMode;
  showGreenGrid: boolean;

  // 3-Click Gauge
  swingPhase: SwingPhase;
  gaugePos: number; // 0..1 (1 = 100% power, 0 = impact sweet spot)
  lockedPower: number; // 0..1
  gaugeDir: 1 | -1;

  // Actions
  setClub: (id: ClubId) => void;
  rotateAim: (deltaYaw: number) => void;
  setSpin: (spinX: number, spinY: number) => void;
  toggleSkill: (skill?: SkillType) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleGreenGrid: () => void;
  advanceGauge: (dt: number) => void;
  triggerSwingClick: () => void;
  updateSimState: (next: BallSimState) => void;
  resetHole: () => void;
}

const initialBallY = getTerrainHeight(TEE_POS[0], TEE_POS[1]) + 0.021;
const INITIAL_BALL: [number, number, number] = [TEE_POS[0], initialBallY, TEE_POS[1]];

function randomWind() {
  return {
    windSpeed: Math.floor(Math.random() * 6) + 1, // 1..6 m/s
    windAngleDeg: Math.floor(Math.random() * 360),
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  ballPos: INITIAL_BALL,
  lastSafePos: INITIAL_BALL,
  simState: {
    pos: INITIAL_BALL,
    vel: [0, 0, 0],
    isMoving: false,
    inHole: false,
    outOfBounds: false,
    bounced: false,
    trail: [],
  },
  activeShotInput: null,

  strokes: 0,
  par: 3,
  ptScore: 1790,
  spGauge: 65,
  lastPangya: false,
  lastSkillUsed: 'none',
  statusBanner: null,

  clubId: '7I',
  aimYaw: 0,
  ...randomWind(),
  spinX: 0,
  spinY: 0,
  selectedSkill: 'none',
  cameraMode: 'aim',
  showGreenGrid: true,

  swingPhase: 'idle',
  gaugePos: 0.14, // 0.14 is the Pangya sweet spot!
  lockedPower: 0,
  gaugeDir: 1,

  setClub: (id) => set({ clubId: id }),

  rotateAim: (deltaYaw) => {
    if (get().swingPhase !== 'idle') return;
    set((s) => ({ aimYaw: s.aimYaw + deltaYaw }));
  },

  setSpin: (spinX, spinY) => {
    if (get().swingPhase !== 'idle') return;
    set({
      spinX: Math.max(-1, Math.min(1, spinX)),
      spinY: Math.max(-1, Math.min(1, spinY)),
    });
  },

  toggleSkill: (skill) => {
    const s = get();
    if (s.swingPhase !== 'idle') return;
    if (s.spGauge < 30 && s.selectedSkill === 'none') return;
    const nextSkill: SkillType =
      skill ?? (s.selectedSkill === 'none' ? 'power' : 'none');
    set({ selectedSkill: nextSkill });
  },

  setCameraMode: (mode) => set({ cameraMode: mode }),

  toggleGreenGrid: () => set((s) => ({ showGreenGrid: !s.showGreenGrid })),

  advanceGauge: (dt) => {
    const s = get();
    if (s.swingPhase !== 'power' && s.swingPhase !== 'impact') return;

    const speed = s.clubId === 'PT' ? 0.72 : 1.05; // slower, finer control for putter
    let next = s.gaugePos + s.gaugeDir * speed * dt;
    let dir = s.gaugeDir;

    if (s.swingPhase === 'power') {
      if (next >= 1) {
        next = 1;
        dir = -1;
      } else if (next <= 0.14) {
        // Bounced back without locking -> keep oscillating
        next = 0.14;
        dir = 1;
      }
      set({ gaugePos: next, gaugeDir: dir });
    } else if (s.swingPhase === 'impact') {
      if (next <= 0) {
        // Missed impact completely -> weak slice shot
        get().triggerSwingClick();
        return;
      }
      set({ gaugePos: next });
    }
  },

  triggerSwingClick: () => {
    const s = get();

    if (s.swingPhase === 'idle') {
      set({
        swingPhase: 'power',
        gaugePos: 0.14,
        gaugeDir: 1,
        statusBanner: null,
      });
      return;
    }

    if (s.swingPhase === 'power') {
      const power = Math.max(0.05, (s.gaugePos - 0.14) / 0.86);
      set({
        swingPhase: 'impact',
        lockedPower: power,
        gaugeDir: -1,
      });
      return;
    }

    if (s.swingPhase === 'impact') {
      // Sweet spot is 0.14!
      const diff = s.gaugePos - 0.14;
      const isPangya = Math.abs(diff) <= 0.032;
      const accuracyOffset = Math.max(-1, Math.min(1, diff / 0.14));

      const club = getClubById(s.clubId);
      const skillToUse = s.spGauge >= 30 ? s.selectedSkill : 'none';

      const shotInput: ShotInput = {
        club,
        powerRatio: s.lockedPower,
        accuracyOffset: isPangya ? 0 : accuracyOffset,
        isPangya,
        aimYaw: s.aimYaw,
        windSpeed: s.windSpeed,
        windAngleDeg: s.windAngleDeg,
        spinX: s.spinX,
        spinY: s.spinY,
        skill: skillToUse,
        startPos: s.ballPos,
      };

      const initVel = createInitialVelocity(shotInput);
      playHitSound(isPangya, club.id === 'PT');

      set({
        swingPhase: 'flying',
        lastSafePos: s.ballPos,
        strokes: s.strokes + 1,
        lastPangya: isPangya,
        lastSkillUsed: skillToUse,
        ptScore: s.ptScore + (isPangya ? 120 : 25),
        spGauge: Math.max(
          0,
          Math.min(100, s.spGauge + (isPangya ? 25 : 8) - (skillToUse !== 'none' ? 30 : 0))
        ),
        selectedSkill: 'none',
        activeShotInput: shotInput,
        cameraMode: 'follow',
        statusBanner: isPangya ? 'PANGYA!!' : null,
        simState: {
          pos: s.ballPos,
          vel: initVel,
          isMoving: true,
          inHole: false,
          outOfBounds: false,
          bounced: false,
          trail: [s.ballPos],
        },
      });
    }
  },

  updateSimState: (next) => {
    const s = get();
    if (next.inHole) {
      playHoleInSound();
      set({
        simState: next,
        ballPos: next.pos,
        swingPhase: 'holed',
        ptScore: s.ptScore + 500,
        statusBanner: s.strokes === 1 ? 'HOLE IN ONE!!' : 'NICE IN!',
      });
      return;
    }

    if (next.outOfBounds) {
      const dist = Math.hypot(
        s.lastSafePos[0] - HOLE_XZ[0],
        s.lastSafePos[2] - HOLE_XZ[1]
      );
      const surface = getSurfaceType(s.lastSafePos[0], s.lastSafePos[2]);
      const yawToHole = Math.atan2(
        s.lastSafePos[0] - HOLE_XZ[0],
        s.lastSafePos[2] - HOLE_XZ[1]
      );
      set({
        ballPos: s.lastSafePos,
        strokes: s.strokes + 1,
        swingPhase: 'idle',
        cameraMode: 'aim',
        aimYaw: yawToHole,
        clubId: suggestClub(dist, surface === 'green'),
        statusBanner: 'OUT OF BOUNDS (+1)',
        simState: {
          pos: s.lastSafePos,
          vel: [0, 0, 0],
          isMoving: false,
          inHole: false,
          outOfBounds: false,
          bounced: false,
          trail: [],
        },
      });
      return;
    }

    if (!next.isMoving && s.swingPhase === 'flying') {
      const dist = Math.hypot(next.pos[0] - HOLE_XZ[0], next.pos[2] - HOLE_XZ[1]);
      const surface = getSurfaceType(next.pos[0], next.pos[2]);
      const yawToHole = Math.atan2(next.pos[0] - HOLE_XZ[0], next.pos[2] - HOLE_XZ[1]);
      set({
        simState: next,
        ballPos: next.pos,
        swingPhase: 'idle',
        cameraMode: 'aim',
        aimYaw: yawToHole,
        clubId: suggestClub(dist, surface === 'green'),
        statusBanner: null,
        ...randomWind(),
      });
      return;
    }

    set({ simState: next, ballPos: next.pos });
  },

  resetHole: () =>
    set({
      ballPos: INITIAL_BALL,
      lastSafePos: INITIAL_BALL,
      simState: {
        pos: INITIAL_BALL,
        vel: [0, 0, 0],
        isMoving: false,
        inHole: false,
        outOfBounds: false,
        bounced: false,
        trail: [],
      },
      activeShotInput: null,
      strokes: 0,
      aimYaw: 0,
      clubId: '7I',
      spinX: 0,
      spinY: 0,
      selectedSkill: 'none',
      cameraMode: 'aim',
      swingPhase: 'idle',
      gaugePos: 0.14,
      statusBanner: null,
      ...randomWind(),
    }),
}));
