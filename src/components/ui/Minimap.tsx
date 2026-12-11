import { useGameStore } from '../../store/useGameStore';
import { HOLE_XZ, GREEN_RADIUS, TEE_POS } from '../../engine/terrain';

const MAP_SIZE = 170;
const MAP_X_RANGE = 52;
const MAP_Z_RANGE = 70;
const MAP_OFFSET_X = 0;
const MAP_OFFSET_Z = -12;

function worldToMap(x: number, z: number) {
  const mx = (x - MAP_OFFSET_X) / MAP_X_RANGE;
  const mz = (z - MAP_OFFSET_Z) / MAP_Z_RANGE;
  const px = (0.5 + mx * 0.9) * MAP_SIZE;
  const py = (0.5 + mz * 0.9) * MAP_SIZE;
  return [px, py];
}

export function Minimap() {
  const ballPos = useGameStore((s) => s.ballPos);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const clubId = useGameStore((s) => s.clubId);

  const holeMap = worldToMap(HOLE_XZ[0], HOLE_XZ[1]);
  const teeMap = worldToMap(TEE_POS[0], TEE_POS[1]);
  const ballMap = worldToMap(ballPos[0], ballPos[2]);

  // Green zone circle
  const greenCenter = worldToMap(HOLE_XZ[0], HOLE_XZ[1]);
  const greenRadius = (GREEN_RADIUS / MAP_X_RANGE) * 0.9 * MAP_SIZE;

  // Bunker zone circle (-9.5, -18)
  const bunkerCenter = worldToMap(-9.5, -18);
  const bunkerRadius = (3.8 / MAP_X_RANGE) * 0.9 * MAP_SIZE;

  // Fairway zone rect approx
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 110,
        left: 14,
        width: MAP_SIZE,
        height: MAP_SIZE,
        background: 'rgba(15, 23, 42, 0.75)',
        border: '2.5px solid #67e8f9',
        borderRadius: 14,
        boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
        zIndex: 10,
        padding: 8,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 900, color: '#67e8f9', marginBottom: 4, textShadow: '0 1px 2px #000' }}>
        MINIMAP
      </div>
      <svg
        width={MAP_SIZE}
        height={MAP_SIZE}
        style={{ display: 'block', overflow: 'visible' }}
      >
        {/* Fairway zone */}
        <rect
          x={worldToMap(-7.5, 23)[0] - 60}
          y={worldToMap(-7.5, 23)[1] - 43}
          width={120}
          height={86}
          fill="#39ba4c"
          fillOpacity={0.18}
          stroke="#22c55e"
          strokeWidth={1.5}
          strokeOpacity={0.5}
          rx={6}
        />
        {/* Bunker zone */}
        <circle
          cx={bunkerCenter[0]}
          cy={bunkerCenter[1]}
          r={bunkerRadius}
          fill="#e8d29d"
          fillOpacity={0.5}
          stroke="#d97706"
          strokeWidth={1.5}
        />
        {/* Green zone */}
        <circle
          cx={greenCenter[0]}
          cy={greenCenter[1]}
          r={greenRadius}
          fill="#31c450"
          fillOpacity={0.35}
          stroke="#22c55e"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        {/* Hole */}
        <circle
          cx={holeMap[0]}
          cy={holeMap[1]}
          r={5}
          fill="#0f172a"
          stroke="#f8fafc"
          strokeWidth={2}
        />
        <circle
          cx={holeMap[0]}
          cy={holeMap[1]}
          r={2.5}
          fill="#f8fafc"
        />
        {/* Tee */}
        <circle
          cx={teeMap[0]}
          cy={teeMap[1]}
          r={4}
          fill="#ffffff"
          stroke="#94a3b8"
          strokeWidth={1.5}
        />
        {/* Ball */}
        <circle
          cx={ballMap[0]}
          cy={ballMap[1]}
          r={4.5}
          fill={swingPhase === 'holed' ? '#22c55e' : '#fef08a'}
          stroke="#0f172a"
          strokeWidth={2}
          filter="drop-shadow(0 1px 2px rgba(0,0,0,0.6))"
        />
        {/* Club label near ball */}
        <text
          x={ballMap[0] + 7}
          y={ballMap[1] - 7}
          fill="#fef08a"
          fontSize="10"
          fontWeight="900"
          fontFamily="sans-serif"
          stroke="#0f172a"
          strokeWidth="1.5"
          paint-order="stroke"
        >
          {clubId}
        </text>
      </svg>
    </div>
  );
}
