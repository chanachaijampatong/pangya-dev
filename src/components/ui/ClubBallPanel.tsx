import { Camera, Grid } from 'lucide-react';
import { CLUBS } from '../../engine/clubs';
import { useGameStore } from '../../store/useGameStore';

export function ClubBallPanel() {
  const clubId = useGameStore((s) => s.clubId);
  const setClub = useGameStore((s) => s.setClub);
  const spinX = useGameStore((s) => s.spinX);
  const spinY = useGameStore((s) => s.spinY);
  const setSpin = useGameStore((s) => s.setSpin);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const showGreenGrid = useGameStore((s) => s.showGreenGrid);
  const toggleGreenGrid = useGameStore((s) => s.toggleGreenGrid);

  const handleBallClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    setSpin(nx, ny);
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        right: 14,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 8,
        zIndex: 10,
      }}
    >
      {/* Club selector pills */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {CLUBS.map((c) => {
          const active = c.id === clubId;
          return (
            <button
              key={c.id}
              onClick={() => setClub(c.id)}
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                border: active ? '2px solid #fef08a' : '1px solid rgba(255,255,255,0.45)',
                background: active ? '#16a34a' : 'rgba(15, 23, 42, 0.72)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {c.id}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        {/* Green Grid & Camera toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={toggleGreenGrid}
            title="เปิด/ปิด Green Grid"
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: showGreenGrid ? '#22c55e' : 'rgba(15, 23, 42, 0.72)',
              border: '2px solid #fff',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Grid size={18} />
          </button>

          <button
            onClick={() => setCameraMode(cameraMode === 'drone' ? 'aim' : 'drone')}
            title="สลับมุมกล้อง Drone / Aim"
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: cameraMode === 'drone' ? '#0ea5e9' : 'rgba(15, 23, 42, 0.72)',
              border: '2px solid #fff',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Camera size={18} />
          </button>
        </div>

        {/* Large Pangya Spin Control Ball */}
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <div
            style={{
              position: 'absolute',
              top: -12,
              right: -4,
              background: '#84cc16',
              color: '#0f172a',
              border: '2px solid #fff',
              borderRadius: 999,
              padding: '1px 7px',
              fontSize: 11,
              fontWeight: 900,
              zIndex: 2,
            }}
          >
            {clubId}
          </div>

          <div
            onClick={handleBallClick}
            onDoubleClick={() => setSpin(0, 0)}
            title="คลิกเพื่อปรับจุดตี Spin (ดับเบิลคลิกรีเซ็ต)"
            style={{
              width: 88,
              height: 88,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #ffffff, #cbd5e1 75%, #94a3b8)',
              border: '3px solid #67e8f9',
              boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
              position: 'relative',
              cursor: 'crosshair',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 900,
                color: '#0284c7',
                letterSpacing: 1,
                opacity: 0.75,
                pointerEvents: 'none',
              }}
            >
              PANGYA
            </span>

            {/* Hit point dot */}
            <div
              style={{
                position: 'absolute',
                left: `${((spinX + 1) / 2) * 100}%`,
                top: `${((1 - spinY) / 2) * 100}%`,
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#ef4444',
                border: '2px solid #fff',
                transform: 'translate(-50%, -50%)',
                boxShadow: '0 0 6px rgba(239, 68, 68, 0.9)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Small SVG club head icon beside the spin ball */}
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            style={{
              position: 'absolute',
              right: -10,
              bottom: -4,
              display: 'block',
            }}
          >
            <path
              d="M 6 4 L 14 4 L 18 10 Q 20 14 16 18 L 10 18 Q 6 14 4 10 Z"
              fill="#94a3b8"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <path
              d="M 12 6 L 16 10"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="13" cy="13" r="1.5" fill="#fef08a" />
          </svg>
        </div>
      </div>
    </div>
  );
}
