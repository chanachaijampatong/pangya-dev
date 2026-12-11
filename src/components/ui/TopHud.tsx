import { Info, Pause, RotateCcw } from 'lucide-react';
import { getHolePosition, getSurfaceType } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function TopHud({ onToggleHelp }: { onToggleHelp: () => void }) {
  const ballPos = useGameStore((s) => s.ballPos);
  const strokes = useGameStore((s) => s.strokes);
  const par = useGameStore((s) => s.par);
  const ptScore = useGameStore((s) => s.ptScore);
  const windSpeed = useGameStore((s) => s.windSpeed);
  const windAngleDeg = useGameStore((s) => s.windAngleDeg);
  const resetHole = useGameStore((s) => s.resetHole);

  const hole = getHolePosition();
  const dist = Math.hypot(ballPos[0] - hole[0], ballPos[2] - hole[2]);
  const elev = hole[1] - ballPos[1];
  const surface = getSurfaceType(ballPos[0], ballPos[2]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: 14,
        right: 14,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      {/* Top-Left: Shot counter + PT + Character slots */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 5,
                  background: strokes + 1 === n ? '#2dd4bf' : 'rgba(15, 23, 42, 0.55)',
                  border: '1.5px solid #99f6e4',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {n}
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(15, 23, 42, 0.55)',
              padding: '3px 10px',
              borderRadius: 999,
              border: '1.5px solid #5eead4',
              color: '#fff',
              fontWeight: 800,
              fontSize: 14,
              textShadow: '0 1px 2px #000',
            }}
          >
            <span
              style={{
                background: '#14b8a6',
                borderRadius: '50%',
                width: 20,
                height: 20,
                fontSize: 10,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              PT
            </span>
            <span>{ptScore}/8000</span>
          </div>
        </div>

        {/* Character Portrait Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[
            { name: 'Arin', bg: 'linear-gradient(135deg, #38bdf8, #1d4ed8)', active: true },
            { name: 'Kooh', bg: 'linear-gradient(135deg, #c084fc, #7e22ce)', active: false },
            { name: 'Scout', bg: 'linear-gradient(135deg, #64748b, #334155)', active: false },
          ].map((c) => (
            <div
              key={c.name}
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: c.bg,
                border: c.active ? '2.5px solid #38bdf8' : '2px solid rgba(255,255,255,0.6)',
                boxShadow: c.active ? '0 0 10px rgba(56, 189, 248, 0.8)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {c.name}
            </div>
          ))}
        </div>
      </div>

      {/* Top-Center: Distance to hole & Elevation */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'rgba(15, 23, 42, 0.55)',
          padding: '6px 16px',
          borderRadius: 14,
          border: '1.5px solid rgba(255,255,255,0.4)',
          color: '#fff',
          textShadow: '0 1px 3px #000',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 800 }}>
          <span>{dist.toFixed(2)}m</span>
          <span style={{ fontSize: 13, color: '#bae6fd' }}>
            ({elev >= 0 ? `+${elev.toFixed(2)}m` : `${elev.toFixed(2)}m`})
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#fde047', fontWeight: 700, textTransform: 'uppercase' }}>
          PAR {par} · STROKE {strokes + 1} · {surface}
        </div>
      </div>

      {/* Top-Right: Info, Wind Compass, Reset/Pause */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
        <button
          onClick={onToggleHelp}
          title="วิธีเล่น"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: '#06b6d4',
            border: '2px solid #fff',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
          }}
        >
          <Info size={20} />
        </button>

        {/* Wind Compass */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'rgba(15, 23, 42, 0.6)',
            padding: '5px 12px',
            borderRadius: 12,
            border: '1.5px solid rgba(255,255,255,0.5)',
            color: '#fff',
            minWidth: 74,
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${windAngleDeg}deg)`,
              transition: 'transform 0.4s ease',
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '22px solid #f59e0b',
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.7))',
              }}
            />
          </div>
          <span style={{ fontSize: 13, fontWeight: 800 }}>{windSpeed}m/s</span>
        </div>

        <button
          onClick={resetHole}
          title="เริ่มหลุมใหม่"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.65)',
            border: '2px solid rgba(255,255,255,0.7)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={18} />
        </button>

        <button
          onClick={onToggleHelp}
          title="หยุด / เมนู"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.65)',
            border: '2px solid rgba(255,255,255,0.7)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Pause size={18} />
        </button>
      </div>
    </div>
  );
}
