import { Flag } from 'lucide-react';
import { getClubById } from '../../engine/clubs';
import { getHolePosition } from '../../engine/terrain';
import { useGameStore } from '../../store/useGameStore';

export function SwingGauge() {
  const swingPhase = useGameStore((s) => s.swingPhase);
  const gaugePos = useGameStore((s) => s.gaugePos);
  const lockedPower = useGameStore((s) => s.lockedPower);
  const clubId = useGameStore((s) => s.clubId);
  const ballPos = useGameStore((s) => s.ballPos);
  const triggerSwingClick = useGameStore((s) => s.triggerSwingClick);

  const club = getClubById(clubId);
  const hole = getHolePosition();
  const distToHole = Math.hypot(ballPos[0] - hole[0], ballPos[2] - hole[2]);

  // Flag marker position along the bar (0.14 = 0% power, 1.0 = 100% maxDistance)
  const targetRatio = Math.min(1, distToHole / club.maxDistance);
  const flagLeftPct = (0.14 + targetRatio * 0.86) * 100;

  // In visual bar: left = 100% power, right = 0% + Pangya zone (like reference!)
  const indicatorRightPct = gaugePos * 100;
  const lockedRightPct = (0.14 + lockedPower * 0.86) * 100;

  const buttonLabel =
    swingPhase === 'idle'
      ? 'กด Spacebar หรือคลิกเพื่อเริ่มตี'
      : swingPhase === 'power'
      ? 'กดอีกครั้งเพื่อล็อกความแรง!'
      : swingPhase === 'impact'
      ? 'กดให้ตรงจุด PANGYA!'
      : swingPhase === 'flying'
      ? 'ลูกกำลังพุ่ง...'
      : 'ลงหลุมแล้ว!';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        zIndex: 10,
      }}
    >
      {/* Action prompt pill */}
      <button
        onClick={triggerSwingClick}
        disabled={swingPhase === 'flying' || swingPhase === 'holed'}
        style={{
          background:
            swingPhase === 'impact'
              ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
              : 'rgba(15, 23, 42, 0.72)',
          color: '#fff',
          border: '1.5px solid rgba(255,255,255,0.6)',
          borderRadius: 999,
          padding: '4px 16px',
          fontSize: 13,
          fontWeight: 800,
          cursor: swingPhase === 'flying' || swingPhase === 'holed' ? 'default' : 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
      >
        {buttonLabel}
      </button>

      {/* Main Pangya Bar */}
      <div
        onClick={triggerSwingClick}
        style={{
          position: 'relative',
          width: 440,
          maxWidth: '58vw',
          height: 36,
          background: 'rgba(15, 23, 42, 0.85)',
          border: '2.5px solid #67e8f9',
          borderRadius: 10,
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
          overflow: 'visible',
        }}
      >
        {/* Target Flag Marker */}
        <div
          style={{
            position: 'absolute',
            right: `${flagLeftPct}%`,
            top: -22,
            transform: 'translateX(50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: '#dc2626',
              border: '2px solid #fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <Flag size={11} />
          </div>
          <div style={{ width: 2, height: 6, background: '#fff' }} />
        </div>

        {/* Mascot PANGYA Sign over Sweet Spot (right: 14%) */}
        <div
          style={{
            position: 'absolute',
            right: '14%',
            top: -36,
            transform: 'translateX(50%)',
            background: '#fff',
            color: '#0f172a',
            border: '2px solid #7c3aed',
            borderRadius: 8,
            padding: '1px 8px',
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 0.5,
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
            pointerEvents: 'none',
          }}
        >
          PANGYA
        </div>

        {/* Power Fill Bar */}
        <div
          style={{
            position: 'absolute',
            inset: 2,
            borderRadius: 7,
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {/* Power zone (86% width on left) */}
          <div
            style={{
              width: '86%',
              height: '100%',
              background:
                'repeating-linear-gradient(90deg, rgba(45,212,191,0.22) 0px, rgba(45,212,191,0.22) 22px, rgba(15,23,42,0.5) 22px, rgba(15,23,42,0.5) 24px)',
              position: 'relative',
            }}
          >
            {/* Active power fill */}
            {(swingPhase === 'power' || swingPhase === 'impact' || swingPhase === 'flying') && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: `${
                    swingPhase === 'power'
                      ? Math.max(0, ((gaugePos - 0.14) / 0.86) * 100)
                      : lockedPower * 100
                  }%`,
                  background: 'linear-gradient(90deg, #06b6d4, #22d3ee, #a3e635)',
                  opacity: 0.85,
                }}
              />
            )}
          </div>

          {/* Pangya Sweet Spot Zone (right 14%) */}
          <div
            style={{
              width: '14%',
              height: '100%',
              background: 'linear-gradient(90deg, #f97316, #facc15, #ef4444)',
            }}
          />
        </div>

        {/* Locked power tick */}
        {swingPhase === 'impact' && (
          <div
            style={{
              position: 'absolute',
              right: `${lockedRightPct}%`,
              top: 0,
              bottom: 0,
              width: 3,
              background: '#fff',
              transform: 'translateX(50%)',
            }}
          />
        )}

        {/* Moving Needle */}
        <div
          style={{
            position: 'absolute',
            right: `${indicatorRightPct}%`,
            top: -3,
            bottom: -3,
            width: 5,
            background: '#fef08a',
            border: '1.5px solid #0f172a',
            borderRadius: 3,
            transform: 'translateX(50%)',
            boxShadow: '0 0 8px #facc15',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Distance labels below bar */}
      <div
        style={{
          width: 440,
          maxWidth: '58vw',
          display: 'flex',
          justifyContent: 'space-between',
          color: '#fff',
          fontSize: 12,
          fontWeight: 800,
          textShadow: '0 1px 3px #000',
          padding: '0 4px',
        }}
      >
        <span>{club.maxDistance}m</span>
        <span>{(club.maxDistance * 0.5).toFixed(1)}m</span>
        <span style={{ color: '#fde047' }}>PANGYA</span>
      </div>
    </div>
  );
}
