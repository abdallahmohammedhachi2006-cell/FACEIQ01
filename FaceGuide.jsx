import React from 'react';
import { FRONT_LM, FRONT_GUIDE_POS, SIDE_LM, SIDE_GUIDE_POS } from '../utils/landmarks';

export function FaceGuide({ active, placed, size = 190, isDark = true }) {
  const sk = isDark ? '#1A2435' : '#E8EEF8';
  const ft = isDark ? '#243045' : '#D0D8EE';
  const br = isDark ? '#1C2A3A' : '#C0CCE0';
  const dm = isDark ? '#253040' : '#B8C8D8';

  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 200 224" style={{ flexShrink: 0 }}>
      {/* Face outline */}
      <ellipse cx="100" cy="108" rx="80" ry="96" fill={sk} stroke={br} strokeWidth="1.5" />
      {/* Hairline */}
      <path d="M 38 62 Q 100 14 162 62" fill="none" stroke={br} strokeWidth="1" strokeDasharray="3,2" />
      {/* Eye sockets */}
      <ellipse cx="64" cy="82" rx="17" ry="9" fill={ft} stroke={dm} strokeWidth="1" />
      <ellipse cx="136" cy="82" rx="17" ry="9" fill={ft} stroke={dm} strokeWidth="1" />
      <circle cx="64" cy="82" r="5" fill={dm} />
      <circle cx="136" cy="82" r="5" fill={dm} />
      {/* Nose */}
      <path d="M 100 72 L 93 118 Q 88 124 88 124 L 112 124 Q 112 124 107 118 Z" fill="none" stroke={dm} strokeWidth="1" />
      {/* Mouth */}
      <path d="M 80 138 Q 100 148 120 138" fill="none" stroke={dm} strokeWidth="1.5" />
      <path d="M 80 138 Q 100 132 120 138" fill="none" stroke={dm} strokeWidth="1" />
      {/* Jaw */}
      <path d="M 20 98 Q 34 168 100 184 Q 166 168 180 98" fill="none" stroke={br} strokeWidth="1" />

      {/* Landmark dots */}
      {FRONT_LM.map((ld) => {
        const pos = FRONT_GUIDE_POS[ld.id];
        if (!pos) return null;
        const isActive = active && active.id === ld.id;
        const isDone = placed && placed[ld.id];
        return (
          <g key={ld.id}>
            {isActive && (
              <circle cx={pos.x} cy={pos.y} r="11"
                fill={ld.col + '18'} stroke={ld.col} strokeWidth="1.5" strokeDasharray="3,2"
                style={{ animation: 'spin 3s linear infinite' }} />
            )}
            <circle
              cx={pos.x} cy={pos.y}
              r={isActive ? 7 : isDone ? 6 : 5}
              fill={isDone ? ld.col : isActive ? ld.col + 'BB' : isDark ? '#1A2838' : '#D0DCF0'}
              stroke={isActive ? ld.col : isDone ? ld.col + '88' : dm}
              strokeWidth="1"
            />
            <text x={pos.x} y={pos.y + 4} textAnchor="middle"
              fill={isDone || isActive ? '#000' : dm}
              style={{ fontSize: '7px', fontFamily: "'Space Mono',monospace", fontWeight: 'bold', pointerEvents: 'none' }}>
              {ld.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function SideFaceGuide({ active, placed, size = 190, isDark = true }) {
  const sk = isDark ? '#1A2435' : '#E8EEF8';
  const ft = isDark ? '#243045' : '#D0D8EE';
  const br = isDark ? '#1C2A3A' : '#C0CCE0';
  const dm = isDark ? '#253040' : '#B8C8D8';

  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 200 224" style={{ flexShrink: 0 }}>
      {/* Side head outline */}
      <path d="M 158 28 Q 128 8 98 18 Q 58 28 48 68 Q 38 100 52 132 Q 64 158 74 170 Q 90 188 92 192 Q 122 197 152 186 Q 172 175 170 160 Q 173 140 168 120 Q 175 98 164 68 Z"
        fill={sk} stroke={br} strokeWidth="1.5" />
      {/* Eye */}
      <ellipse cx="108" cy="84" rx="13" ry="8" fill={ft} stroke={dm} strokeWidth="1" />
      <circle cx="106" cy="84" r="4" fill={dm} />
      {/* Nose profile */}
      <path d="M 90 68 Q 86 95 62 108 Q 72 112 72 126" fill="none" stroke={dm} strokeWidth="1.5" />
      {/* Lips */}
      <path d="M 78 138 Q 80 144 80 150" fill="none" stroke={dm} strokeWidth="1.5" />
      {/* Chin */}
      <path d="M 76 164 Q 80 176 88 184" fill="none" stroke={dm} strokeWidth="1.5" />
      {/* Frankfort line */}
      <line x1="60" y1="84" x2="168" y2="94" stroke={isDark ? '#E8C96D33' : '#C8A04033'} strokeWidth="1" strokeDasharray="4,3" />
      {/* Ear */}
      <ellipse cx="163" cy="94" rx="11" ry="16" fill={ft} stroke={dm} strokeWidth="1" />

      {SIDE_LM.map((ld) => {
        const pos = SIDE_GUIDE_POS[ld.id];
        if (!pos) return null;
        const isActive = active && active.id === ld.id;
        const isDone = placed && placed[ld.id];
        return (
          <g key={ld.id}>
            {isActive && (
              <circle cx={pos.x} cy={pos.y} r="10"
                fill={ld.col + '18'} stroke={ld.col} strokeWidth="1.5" strokeDasharray="3,2"
                style={{ animation: 'spin 3s linear infinite' }} />
            )}
            <circle cx={pos.x} cy={pos.y} r={isActive ? 7 : isDone ? 6 : 5}
              fill={isDone ? ld.col : isActive ? ld.col + 'BB' : isDark ? '#1A2838' : '#D0DCF0'}
              stroke={isActive ? ld.col : isDone ? ld.col + '88' : dm} strokeWidth="1" />
            <text x={pos.x} y={pos.y + 4} textAnchor="middle"
              fill={isDone || isActive ? '#000' : dm}
              style={{ fontSize: '7px', fontFamily: "'Space Mono',monospace", fontWeight: 'bold', pointerEvents: 'none' }}>
              {ld.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
