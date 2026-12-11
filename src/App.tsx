import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { CourseScene } from './components/scene/CourseScene';
import { HoleBeacon } from './components/scene/HoleBeacon';
import { GreenGrid } from './components/scene/GreenGrid';
import { GolfBall } from './components/scene/GolfBall';
import { GolferModel } from './components/scene/GolferModel';
import { MascotCaddie } from './components/scene/MascotCaddie';
import { CameraRig } from './components/scene/CameraRig';
import { TopHud } from './components/ui/TopHud';
import { SwingGauge } from './components/ui/SwingGauge';
import { SkillButton } from './components/ui/SkillButton';
import { ClubBallPanel } from './components/ui/ClubBallPanel';
import { Minimap } from './components/ui/Minimap';
import { useGameStore } from './store/useGameStore';

function getScoreLabel(strokes: number, par: number): string {
  if (strokes === 1) return 'HOLE IN ONE!!';
  const diff = strokes - par;
  if (diff <= -2) return 'EAGLE!';
  if (diff === -1) return 'BIRDIE!';
  if (diff === 0) return 'PAR';
  if (diff === 1) return 'BOGEY';
  return `+${diff}`;
}

export function App() {
  const [showHelp, setShowHelp] = useState(false);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const strokes = useGameStore((s) => s.strokes);
  const par = useGameStore((s) => s.par);
  const ptScore = useGameStore((s) => s.ptScore);
  const statusBanner = useGameStore((s) => s.statusBanner);
  const triggerSwingClick = useGameStore((s) => s.triggerSwingClick);
  const rotateAim = useGameStore((s) => s.rotateAim);
  const resetHole = useGameStore((s) => s.resetHole);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const toggleGreenGrid = useGameStore((s) => s.toggleGreenGrid);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerSwingClick();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        rotateAim(0.04);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        rotateAim(-0.04);
      } else if (e.code === 'KeyC') {
        setCameraMode(cameraMode === 'drone' ? 'aim' : 'drone');
      } else if (e.code === 'KeyG') {
        toggleGreenGrid();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerSwingClick, rotateAim, cameraMode, setCameraMode, toggleGreenGrid]);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Canvas shadows camera={{ fov: 50, near: 0.1, far: 250 }}>
        <Sky sunPosition={[40, 35, 20]} turbidity={4} rayleigh={1.2} />
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[18, 28, 16]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={35}
          shadow-camera-bottom={-45}
        />

        <CourseScene />
        <HoleBeacon />
        <GreenGrid />
        <GolfBall />
        <GolferModel />
        <MascotCaddie />
        <CameraRig />
      </Canvas>

      <TopHud onToggleHelp={() => setShowHelp((v) => !v)} />
      <SkillButton />
      <SwingGauge />
      <ClubBallPanel />
      <Minimap />

      {/* Center Status Banner (PANGYA!! / OB / NICE IN) */}
      {statusBanner && swingPhase !== 'holed' && (
        <div
          style={{
            position: 'absolute',
            top: '28%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'linear-gradient(90deg, #f59e0b, #ef4444, #ec4899)',
            color: '#fff',
            padding: '8px 28px',
            borderRadius: 999,
            border: '3px solid #fff',
            fontSize: 30,
            fontWeight: 900,
            fontStyle: 'italic',
            letterSpacing: 2,
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          {statusBanner}
        </div>
      )}

      {/* Holed / Scorecard Modal */}
      {swingPhase === 'holed' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 30,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #1e293b, #0f172a)',
              border: '3px solid #fde047',
              borderRadius: 20,
              padding: '28px 40px',
              textAlign: 'center',
              color: '#fff',
              boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
              minWidth: 300,
            }}
          >
            <div style={{ fontSize: 32, fontWeight: 900, color: '#fde047', marginBottom: 8 }}>
              {getScoreLabel(strokes, par)}
            </div>
            <div style={{ fontSize: 16, color: '#cbd5e1', marginBottom: 16 }}>
              จบหลุมใน <strong>{strokes}</strong> ช็อต (Par {par}) · PT รวม{' '}
              <strong style={{ color: '#5eead4' }}>{ptScore}</strong>
            </div>
            <button
              onClick={resetHole}
              style={{
                background: 'linear-gradient(90deg, #22c55e, #16a34a)',
                color: '#fff',
                border: '2px solid #fff',
                borderRadius: 999,
                padding: '10px 28px',
                fontSize: 16,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              เล่นใหม่อีกครั้ง
            </button>
          </div>
        </div>
      )}

      {/* Quick Help Modal */}
      {showHelp && (
        <div
          onClick={() => setShowHelp(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 40,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#0f172a',
              border: '2px solid #67e8f9',
              borderRadius: 16,
              padding: 24,
              maxWidth: 420,
              color: '#f8fafc',
              lineHeight: 1.7,
            }}
          >
            <h2 style={{ marginBottom: 10, color: '#67e8f9' }}>วิธีเล่น Pangya 3D</h2>
            <ul style={{ paddingLeft: 20, fontSize: 14 }}>
              <li><strong>A / D</strong> หรือ <strong>ลูกศรซ้าย / ขวา</strong>: หมุนทิศทางเล็ง</li>
              <li><strong>Spacebar</strong> หรือ <strong>คลิกเกจด้านล่าง</strong>:
                <br />1) กดเริ่มเกจ → 2) กดล็อกความแรง → 3) กดให้ตรงโซน <strong>PANGYA</strong></li>
              <li><strong>ลูกกอล์ฟมุมล่างขวา</strong>: คลิกเพื่อปรับจุดตี Spin (Topspin / Backspin / Curve)</li>
              <li><strong>ปุ่ม SKILL (ล่างซ้าย)</strong>: ใช้ท่าพิเศษ Power / Tomahawk / Cobra (ใช้ SP 30%)</li>
              <li><strong>C</strong>: สลับมุมกล้อง Drone / Aim · <strong>G</strong>: เปิด/ปิด Green Grid</li>
            </ul>
            <button
              onClick={() => setShowHelp(false)}
              style={{
                marginTop: 16,
                width: '100%',
                padding: '8px 0',
                borderRadius: 10,
                border: 'none',
                background: '#06b6d4',
                color: '#fff',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              เข้าใจแล้ว!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
