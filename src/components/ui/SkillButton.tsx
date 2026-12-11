import { Sparkles } from 'lucide-react';
import { SkillType } from '../../engine/physics';
import { useGameStore } from '../../store/useGameStore';

const SKILLS: { id: SkillType; label: string; color: string }[] = [
  { id: 'power', label: 'POWER', color: '#38bdf8' },
  { id: 'tomahawk', label: 'TOMAHAWK', color: '#f97316' },
  { id: 'cobra', label: 'COBRA', color: '#a855f7' },
];

export function SkillButton() {
  const spGauge = useGameStore((s) => s.spGauge);
  const selectedSkill = useGameStore((s) => s.selectedSkill);
  const toggleSkill = useGameStore((s) => s.toggleSkill);

  const canUse = spGauge >= 30;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 18,
        left: 18,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        zIndex: 10,
      }}
    >
      {/* Quick Skill Chips */}
      <div style={{ display: 'flex', gap: 4 }}>
        {SKILLS.map((sk) => {
          const active = selectedSkill === sk.id;
          return (
            <button
              key={sk.id}
              onClick={() => toggleSkill(active ? 'none' : sk.id)}
              disabled={!canUse && !active}
              style={{
                padding: '3px 8px',
                borderRadius: 999,
                border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.4)',
                background: active ? sk.color : 'rgba(15, 23, 42, 0.7)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 800,
                cursor: canUse ? 'pointer' : 'not-allowed',
                opacity: canUse || active ? 1 : 0.45,
              }}
            >
              {sk.label}
            </button>
          );
        })}
      </div>

      {/* Main Circular SKILL Button */}
      <button
        onClick={() => toggleSkill()}
        disabled={!canUse && selectedSkill === 'none'}
        style={{
          position: 'relative',
          width: 78,
          height: 78,
          borderRadius: '50%',
          background:
            selectedSkill !== 'none'
              ? 'radial-gradient(circle, #38bdf8, #1d4ed8)'
              : 'radial-gradient(circle, #1e293b, #0f172a)',
          border: `4px solid ${selectedSkill !== 'none' ? '#fef08a' : '#22c55e'}`,
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: canUse ? 'pointer' : 'not-allowed',
          boxShadow:
            selectedSkill !== 'none'
              ? '0 0 18px rgba(56, 189, 248, 0.9)'
              : '0 4px 12px rgba(0,0,0,0.45)',
        }}
      >
        <Sparkles size={18} color="#fde047" />
        <span style={{ fontSize: 13, fontWeight: 900, fontStyle: 'italic' }}>SKILL</span>
        <span style={{ fontSize: 10, color: '#99f6e4', fontWeight: 700 }}>
          SP {Math.round(spGauge)}%
        </span>
      </button>
    </div>
  );
}
