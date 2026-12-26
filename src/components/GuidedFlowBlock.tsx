import { Pause, Play, RotateCcw, SkipForward, Wind } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveGuidedTemplate, type GuidedDemoPattern } from '../data/guidedMoves';
import type { TimedMove } from '../types/fitness';
import { triggerSoftTap, triggerTimerAlert, triggerTransitionAlert } from '../utils/alerts';
import { formatClock } from './CircularTimer';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const BODY = '#D4DCE4';
const BODY_DIM = '#6A7480';
const ACCENT = '#B8F02E';
const MAT = '#272D36';

interface Pt {
  x: number;
  y: number;
}

function Limb({
  a,
  b,
  color = BODY,
  width = 8,
}: {
  a: Pt;
  b: Pt;
  color?: string;
  width?: number;
}) {
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

function renderGuidedScene(pattern: GuidedDemoPattern, p: number) {
  const floorY = 148;
  const floor = <line x1="16" y1={floorY} x2="264" y2={floorY} stroke={MAT} strokeWidth="3" strokeLinecap="round" />;
  const wall = (x = 216) => (
    <line x1={x} y1="22" x2={x} y2={floorY} stroke={MAT} strokeWidth="5" strokeLinecap="round" />
  );

  const sway = Math.sin(p * Math.PI * 2);

  switch (pattern) {
    case 'march': {
      const lLift = Math.max(0, sway) * 24;
      const rLift = Math.max(0, -sway) * 24;
      return (
        <g>
          {floor}
          <Limb a={{ x: 138, y: 100 }} b={{ x: 128, y: 122 - lLift * 0.5 }} color={lLift > 4 ? ACCENT : BODY_DIM} width={8.5} />
          <Limb a={{ x: 128, y: 122 - lLift * 0.5 }} b={{ x: 128, y: 142 - lLift }} color={lLift > 4 ? ACCENT : BODY_DIM} width={8} />
          <Limb a={{ x: 142, y: 100 }} b={{ x: 154, y: 122 - rLift * 0.5 }} color={rLift > 4 ? ACCENT : BODY_DIM} width={8.5} />
          <Limb a={{ x: 154, y: 122 - rLift * 0.5 }} b={{ x: 154, y: 142 - rLift }} color={rLift > 4 ? ACCENT : BODY_DIM} width={8} />
          <Limb a={{ x: 140, y: 100 }} b={{ x: 140, y: 60 }} width={11} />
          <circle cx="140" cy="44" r="10" fill={BODY} />
          <Limb a={{ x: 140, y: 64 }} b={{ x: 122, y: 84 + rLift * 0.4 }} width={6.5} />
          <Limb a={{ x: 140, y: 64 }} b={{ x: 158, y: 84 + lLift * 0.4 }} width={6.5} />
        </g>
      );
    }

    case 'shoulder_circles':
    case 'scapula_circles': {
      const ang = p * Math.PI * 2;
      const rad = pattern === 'scapula_circles' ? 7 : 18;
      const dx = Math.cos(ang) * rad;
      const dy = Math.sin(ang) * rad;
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx="140" cy="42" r="10" fill={BODY} />
          <circle cx={116 + dx * 0.35} cy={64 + dy * 0.35} r="5.5" fill={ACCENT} />
          <circle cx={164 - dx * 0.35} cy={64 + dy * 0.35} r="5.5" fill={ACCENT} />
          <Limb a={{ x: 118, y: 66 }} b={{ x: 104 + dx, y: 98 + dy }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 162, y: 66 }} b={{ x: 176 - dx, y: 98 + dy }} color={ACCENT} width={6.5} />
          <circle cx="104" cy="98" r={pattern === 'scapula_circles' ? 8 : 16} fill="none" stroke={ACCENT} strokeOpacity="0.28" strokeDasharray="3 3" strokeWidth="1.5" />
          <circle cx="176" cy="98" r={pattern === 'scapula_circles' ? 8 : 16} fill="none" stroke={ACCENT} strokeOpacity="0.28" strokeDasharray="3 3" strokeWidth="1.5" />
        </g>
      );
    }

    case 'thoracic_open': {
      const spread = lerp(6, 48, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx="140" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 122, y: 68 }} b={{ x: 128 - spread, y: lerp(78, 62, p) }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 158, y: 68 }} b={{ x: 152 + spread, y: lerp(78, 62, p) }} color={ACCENT} width={6.5} />
          <path d={`M ${140 - spread * 0.4} 70 Q 140 ${lerp(76, 62, p)} ${140 + spread * 0.4} 70`} fill="none" stroke={ACCENT} strokeOpacity="0.45" strokeWidth="2" />
        </g>
      );
    }

    case 'wrist_circles':
    case 'forearm_stretch': {
      const tilt = lerp(-18, 18, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 128, y: 106 }} b={{ x: 124, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 152, y: 106 }} b={{ x: 156, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 140, y: 104 }} b={{ x: 140, y: 60 }} width={11} />
          <circle cx="140" cy="44" r="10" fill={BODY} />
          <Limb a={{ x: 140, y: 68 }} b={{ x: 186, y: 78 }} color={BODY} width={7} />
          <line x1="186" y1="78" x2={204} y2={78 + tilt} stroke={ACCENT} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="186" cy="78" r="6" fill="none" stroke={ACCENT} strokeWidth="2" />
        </g>
      );
    }

    case 'hip_hinge': {
      const hx = lerp(138, 110, p);
      const sx = lerp(140, 170, p);
      const sy = lerp(58, 82, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 136, y: 142 }} b={{ x: 132, y: 118 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 132, y: 118 }} b={{ x: hx, y: 98 }} color={ACCENT} width={9.5} />
          <Limb a={{ x: hx, y: 98 }} b={{ x: sx, y: sy }} color={ACCENT} width={11} />
          <circle cx={sx + lerp(2, 12, p)} cy={sy - lerp(14, 6, p)} r="10" fill={BODY} />
          <Limb a={{ x: sx, y: sy }} b={{ x: sx - 8, y: sy + 28 }} width={6.5} />
        </g>
      );
    }

    case 'core_breath':
    case 'breathing_rest': {
      const expand = lerp(0, 6, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 148, y: 136 }} b={{ x: 182, y: 102 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 182, y: 102 }} b={{ x: 204, y: 142 }} color={BODY_DIM} width={8} />
          <Limb a={{ x: 92, y: 134 }} b={{ x: 148, y: 136 }} width={11} />
          <ellipse cx="120" cy={128 - expand * 0.5} rx={16 + expand * 0.8} ry={6 + expand} fill={ACCENT} fillOpacity="0.28" stroke={ACCENT} strokeWidth="2" />
          <circle cx="66" cy="131" r="10" fill={BODY} />
          <Limb a={{ x: 94, y: 132 }} b={{ x: 118, y: 120 - expand }} width={6} />
        </g>
      );
    }

    case 'leg_swing': {
      const swing = lerp(-24, 34, p);
      return (
        <g>
          {floor}
          {wall(92)}
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136 + swing, y: 138 }} color={ACCENT} width={9} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136, y: 58 }} width={11} />
          <circle cx="136" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 136, y: 66 }} b={{ x: 96, y: 74 }} color={BODY_DIM} width={6} />
        </g>
      );
    }

    case 'bw_squat': {
      const hy = lerp(94, 126, p);
      const hx = lerp(134, 108, p);
      const kx = lerp(138, 152, p);
      const sy = lerp(58, 84, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 136, y: 142 }} b={{ x: kx, y: lerp(120, 116, p) }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: kx, y: lerp(120, 116, p) }} b={{ x: hx, y: hy }} color={ACCENT} width={9.5} />
          <Limb a={{ x: hx, y: hy }} b={{ x: 135, y: sy }} width={11} />
          <circle cx="139" cy={sy - 14} r="10" fill={BODY} />
          <Limb a={{ x: 135, y: sy }} b={{ x: 168, y: sy + 10 }} width={6.5} />
        </g>
      );
    }

    case 'glute_bridge_soft': {
      const hy = lerp(136, 102, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 144, y: hy }} b={{ x: 186, y: 100 }} color={ACCENT} width={9.5} />
          <Limb a={{ x: 186, y: 100 }} b={{ x: 204, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 92, y: 135 }} b={{ x: 144, y: hy }} color={ACCENT} width={11} />
          <circle cx="66" cy="132" r="10" fill={BODY} />
        </g>
      );
    }

    case 'hip_circles': {
      const kx = 148 + Math.cos(p * Math.PI * 2) * 18;
      const ky = 104 + Math.sin(p * Math.PI * 2) * 10;
      return (
        <g>
          {floor}
          <Limb a={{ x: 136, y: 98 }} b={{ x: 132, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: kx, y: ky }} color={ACCENT} width={9} />
          <Limb a={{ x: kx, y: ky }} b={{ x: kx + 4, y: ky + 28 }} color={ACCENT} width={8} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136, y: 58 }} width={11} />
          <circle cx="136" cy="42" r="10" fill={BODY} />
          <circle cx="148" cy="104" r="16" fill="none" stroke={ACCENT} strokeOpacity="0.3" strokeDasharray="3 3" strokeWidth="1.5" />
        </g>
      );
    }

    case 'ankle_raise': {
      const lift = lerp(0, 14, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 136, y: 142 - lift }} b={{ x: 136, y: 96 - lift }} color={ACCENT} width={8.5} />
          <Limb a={{ x: 136, y: 96 - lift }} b={{ x: 136, y: 56 - lift }} width={11} />
          <circle cx="136" cy={40 - lift} r="10" fill={BODY} />
          <line x1="136" y1="142" x2="152" y2="142" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    }

    case 'chest_wall_stretch': {
      const turn = lerp(0, 10, p);
      return (
        <g>
          {floor}
          {wall(204)}
          <Limb a={{ x: 134, y: 100 }} b={{ x: 128, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 134, y: 100 }} b={{ x: 136, y: 58 }} width={11} />
          <circle cx={136 - turn * 0.4} cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 136, y: 64 }} b={{ x: 200, y: 64 }} color={ACCENT} width={7} />
          <Limb a={{ x: 200, y: 64 }} b={{ x: 200, y: 42 }} color={ACCENT} width={6.5} />
        </g>
      );
    }

    case 'triceps_stretch': {
      const pull = lerp(0, 6, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx="140" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 154, y: 62 }} b={{ x: 150 - pull * 0.4, y: 26 }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 150 - pull * 0.4, y: 26 }} b={{ x: 138, y: 44 }} color={ACCENT} width={6} />
          <Limb a={{ x: 124, y: 62 }} b={{ x: 146 - pull * 0.4, y: 26 }} width={5.5} />
        </g>
      );
    }

    case 'cross_shoulder_stretch': {
      const hug = lerp(0, 8, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx="140" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 160, y: 66 }} b={{ x: 112 - hug, y: 74 }} color={ACCENT} width={7} />
          <Limb a={{ x: 122, y: 68 }} b={{ x: 134, y: 80 }} width={6} />
        </g>
      );
    }

    case 'side_bend_stretch': {
      const lean = lerp(6, 26, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 124, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 156, y: 142 }} color={BODY_DIM} width={8.5} />
          <path
            d={`M 140 104 Q ${140 - lean * 0.4} 80 ${140 + lean * 0.7} 56`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx={140 + lean * 0.85} cy="40" r="10" fill={BODY} />
          <Limb a={{ x: 140 + lean * 0.65, y: 58 }} b={{ x: 140 + lean * 1.3, y: 26 }} color={ACCENT} width={6.5} />
        </g>
      );
    }

    case 'glute_lying_stretch': {
      const pull = lerp(0, 12, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 92, y: 135 }} b={{ x: 148, y: 136 }} width={11} />
          <circle cx="66" cy="131" r="10" fill={BODY} />
          <Limb a={{ x: 148, y: 136 }} b={{ x: 162 - pull, y: 98 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 162 - pull, y: 98 }} b={{ x: 192 - pull, y: 112 }} color={BODY_DIM} width={8} />
          <Limb a={{ x: 148, y: 136 }} b={{ x: 142 - pull * 0.5, y: 108 }} color={ACCENT} width={9} />
          <Limb a={{ x: 142 - pull * 0.5, y: 108 }} b={{ x: 166 - pull, y: 100 }} color={ACCENT} width={8} />
        </g>
      );
    }

    case 'hamstring_lying_stretch': {
      const lift = lerp(-8, 12, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 92, y: 135 }} b={{ x: 148, y: 136 }} width={11} />
          <circle cx="66" cy="131" r="10" fill={BODY} />
          <Limb a={{ x: 148, y: 136 }} b={{ x: 184, y: 116 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 184, y: 116 }} b={{ x: 204, y: 142 }} color={BODY_DIM} width={8} />
          <Limb a={{ x: 148, y: 136 }} b={{ x: 148 - lift, y: 66 }} color={ACCENT} width={9} />
          <Limb a={{ x: 94, y: 132 }} b={{ x: 144 - lift * 0.6, y: 94 }} width={6} />
        </g>
      );
    }

    case 'quad_stretch': {
      return (
        <g>
          {floor}
          {wall(98)}
          <Limb a={{ x: 138, y: 98 }} b={{ x: 138, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 138, y: 98 }} b={{ x: 128, y: 128 }} color={ACCENT} width={8.5} />
          <Limb a={{ x: 128, y: 128 }} b={{ x: 116, y: lerp(124, 102, p) }} color={ACCENT} width={8} />
          <Limb a={{ x: 138, y: 98 }} b={{ x: 138, y: 58 }} width={11} />
          <circle cx="138" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 138, y: 66 }} b={{ x: 102, y: 74 }} color={BODY_DIM} width={6} />
        </g>
      );
    }

    case 'hip_flexor_stretch': {
      const shift = lerp(0, 14, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 138 + shift, y: 108 }} b={{ x: 106, y: 140 }} color={ACCENT} width={9} />
          <Limb a={{ x: 106, y: 140 }} b={{ x: 76, y: 140 }} color={BODY_DIM} width={8} />
          <Limb a={{ x: 138 + shift, y: 108 }} b={{ x: 174 + shift * 0.4, y: 110 }} color={BODY} width={9} />
          <Limb a={{ x: 174 + shift * 0.4, y: 110 }} b={{ x: 176 + shift * 0.4, y: 142 }} color={BODY} width={8} />
          <Limb a={{ x: 138 + shift, y: 108 }} b={{ x: 136 + shift, y: 66 }} width={11} />
          <circle cx={136 + shift} cy="50" r="10" fill={BODY} />
        </g>
      );
    }

    case 'calf_wall_stretch': {
      const lean = lerp(0, 12, p);
      return (
        <g>
          {floor}
          {wall(212)}
          <Limb a={{ x: 106, y: 142 }} b={{ x: 140 + lean * 0.4, y: 102 }} color={ACCENT} width={9} />
          <Limb a={{ x: 140 + lean * 0.4, y: 102 }} b={{ x: 170, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 140 + lean * 0.4, y: 102 }} b={{ x: 162 + lean, y: 62 }} width={11} />
          <circle cx={166 + lean} cy="46" r="10" fill={BODY} />
          <Limb a={{ x: 162 + lean, y: 66 }} b={{ x: 208, y: 68 }} width={6.5} />
        </g>
      );
    }

    case 'child_pose': {
      const sink = lerp(0, 10, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 76, y: 140 }} b={{ x: 116, y: 122 + sink }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 116, y: 122 + sink }} b={{ x: 162, y: 130 + sink }} color={ACCENT} width={11} />
          <circle cx="176" cy={126 + sink} r="9.5" fill={BODY} />
          <Limb a={{ x: 162, y: 132 + sink }} b={{ x: 214, y: 140 }} color={ACCENT} width={6.5} />
        </g>
      );
    }

    case 'cat_cow': {
      const arch = lerp(-14, 14, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 104, y: 104 }} b={{ x: 104, y: 140 }} color={BODY_DIM} width={7} />
          <Limb a={{ x: 172, y: 104 }} b={{ x: 172, y: 140 }} color={BODY_DIM} width={8.5} />
          <path
            d={`M 104 104 Q 138 ${104 + arch} 172 104`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="88" cy={100 + arch * 0.3} r="10" fill={BODY} />
        </g>
      );
    }

    case 'biceps_stretch': {
      return (
        <g>
          {floor}
          {wall(82)}
          <Limb a={{ x: 146, y: 100 }} b={{ x: 146, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 146, y: 100 }} b={{ x: 146, y: 58 }} width={11} />
          <circle cx="146" cy="42" r="10" fill={BODY} />
          <Limb a={{ x: 146, y: 66 }} b={{ x: 88, y: lerp(72, 62, p) }} color={ACCENT} width={7} />
        </g>
      );
    }

    case 'supine_twist': {
      const drop = lerp(10, 26, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 88, y: 132 }} b={{ x: 146, y: 134 }} width={11} />
          <circle cx="64" cy="130" r="10" fill={BODY} />
          <Limb a={{ x: 146, y: 134 }} b={{ x: 162, y: 104 + drop * 0.6 }} color={ACCENT} width={9.5} />
          <Limb a={{ x: 162, y: 104 + drop * 0.6 }} b={{ x: 186, y: 138 }} color={ACCENT} width={8.5} />
          <Limb a={{ x: 96, y: 132 }} b={{ x: 96, y: 106 }} width={6} />
        </g>
      );
    }

    case 'neck_stretch': {
      const tilt = lerp(-12, 12, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 130, y: 106 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 106 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="60" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx={140 + tilt} cy="42" r="10.5" fill={BODY} stroke={ACCENT} strokeWidth="2.5" />
          <Limb a={{ x: 118, y: 68 }} b={{ x: 114, y: 100 }} width={6} />
          <Limb a={{ x: 162, y: 68 }} b={{ x: 166, y: 100 }} width={6} />
        </g>
      );
    }

    case 'sphinx_stretch': {
      const lift = lerp(126, 108, p);
      return (
        <g>
          {floor}
          <Limb a={{ x: 212, y: 140 }} b={{ x: 154, y: 140 }} color={BODY_DIM} width={9} />
          <path d={`M 154 140 Q 124 134 104 ${lift}`} fill="none" stroke={ACCENT} strokeWidth="11" strokeLinecap="round" />
          <circle cx="96" cy={lift - 14} r="10" fill={BODY} />
          <Limb a={{ x: 104, y: lift }} b={{ x: 96, y: 140 }} width={6.5} />
          <Limb a={{ x: 96, y: 140 }} b={{ x: 74, y: 140 }} width={6.5} />
        </g>
      );
    }

    case 'wall_full_stretch': {
      const drop = lerp(0, 12, p);
      return (
        <g>
          {floor}
          {wall(218)}
          <Limb a={{ x: 104, y: 142 }} b={{ x: 108, y: 92 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 108, y: 92 }} b={{ x: 162, y: 94 + drop }} color={ACCENT} width={11} />
          <circle cx="164" cy={88 + drop} r="9" fill={BODY} />
          <Limb a={{ x: 162, y: 94 + drop }} b={{ x: 214, y: 86 }} color={ACCENT} width={6.5} />
        </g>
      );
    }
  }
}

export function GuidedMoveDemo({ move, compact = false }: { move: TimedMove; compact?: boolean }) {
  const tpl = resolveGuidedTemplate(move);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let raf = 0;
    let start: number | null = null;
    const cycleMs = 3200;
    const tick = (now: number) => {
      if (start === null) start = now;
      const u = ((now - start) % cycleMs) / cycleMs;
      setPhase(0.5 - 0.5 * Math.cos(u * Math.PI * 2));
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [tpl.demoId]);

  const steps = move.steps && move.steps.length > 0 ? move.steps : tpl.steps;
  const breathingCue = move.breathingCue ?? tpl.breathingCue;
  const tip = move.tip ?? tpl.tip;
  const isPerSide = move.isPerSide ?? tpl.isPerSide;

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-[#0E1012] border border-[#232830] overflow-hidden flex items-center justify-center relative">
        <svg
          viewBox="0 0 280 162"
          className={`w-full ${compact ? 'max-h-[156px]' : 'max-h-[190px]'}`}
          role="img"
          aria-label={`Cómo hacer ${move.name}`}
        >
          {renderGuidedScene(tpl.pattern, phase)}
        </svg>
        {isPerSide && (
          <span className="absolute top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#1C2312] border border-[#5D7920] text-[#B8F02E]">
            Mitad por lado
          </span>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#F4F6F8]">Cómo hacerlo</p>
        <ol className="space-y-1.5">
          {steps.map((st, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-[#D7DBE0] leading-relaxed">
              <span className="font-mono-nums font-bold text-[#B8F02E] shrink-0">0{idx + 1}</span>
              <span>{st}</span>
            </li>
          ))}
        </ol>
        <div className="pt-2 border-t border-[#232830] space-y-1.5 text-xs text-[#9AA3AE]">
          <p className="flex items-start gap-2">
            <Wind className="w-3.5 h-3.5 text-[#B8F02E] shrink-0 mt-0.5" />
            <span>{breathingCue}</span>
          </p>
          <p className="text-[11px] leading-relaxed text-[#9AA3AE]">
            <strong className="text-[#E5E7EB]">Clave:</strong> {tip}
          </p>
        </div>
      </div>
    </div>
  );
}

export const GUIDED_TRANSITION_REST_SEC = 10;

type FlowSegment =
  | { kind: 'prep'; nextMoveIdx: number; start: number; duration: number }
  | { kind: 'work'; moveIdx: number; start: number; duration: number }
  | { kind: 'rest'; nextMoveIdx: number; start: number; duration: number };

interface GuidedFlowBlockProps {
  moves: TimedMove[];
  title: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoStart?: boolean;
  onBlockComplete?: () => void;
}

export function GuidedFlowBlock({
  moves,
  title,
  soundEnabled,
  vibrationEnabled,
  autoStart = false,
  onBlockComplete,
}: GuidedFlowBlockProps) {
  const onBlockCompleteRef = useRef(onBlockComplete);
  useEffect(() => {
    onBlockCompleteRef.current = onBlockComplete;
  }, [onBlockComplete]);

  const { totalSec, workTotalSec, segments, moveStartByIdx } = useMemo(() => {
    const segs: FlowSegment[] = [];
    const starts: number[] = [];
    let acc = 0;
    let workAcc = 0;
    if (autoStart && moves.length > 0) {
      segs.push({
        kind: 'prep',
        nextMoveIdx: 0,
        start: 0,
        duration: GUIDED_TRANSITION_REST_SEC,
      });
      acc += GUIDED_TRANSITION_REST_SEC;
    }
    moves.forEach((m, i) => {
      starts.push(acc);
      segs.push({ kind: 'work', moveIdx: i, start: acc, duration: m.durationSec });
      acc += m.durationSec;
      workAcc += m.durationSec;
      if (i < moves.length - 1) {
        segs.push({
          kind: 'rest',
          nextMoveIdx: i + 1,
          start: acc,
          duration: GUIDED_TRANSITION_REST_SEC,
        });
        acc += GUIDED_TRANSITION_REST_SEC;
      }
    });
    return { totalSec: acc, workTotalSec: workAcc, segments: segs, moveStartByIdx: starts };
  }, [moves, autoStart]);

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(Boolean(autoStart));
  const [finished, setFinished] = useState(false);
  const lastSegIdxRef = useRef(0);
  const lastHalfRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const activeSegIdx = useMemo(() => {
    if (segments.length === 0) return 0;
    for (let i = segments.length - 1; i >= 0; i--) {
      if (elapsed >= segments[i].start) return i;
    }
    return 0;
  }, [elapsed, segments]);

  const activeSeg = segments[activeSegIdx];
  const isPrep = activeSeg?.kind === 'prep' && !finished;
  const isRest = activeSeg?.kind === 'rest' && !finished;
  const isPausePhase = isPrep || isRest;
  const activeMoveIdx = activeSeg
    ? activeSeg.kind === 'work'
      ? activeSeg.moveIdx
      : activeSeg.nextMoveIdx
    : 0;
  const displayMove = moves[activeMoveIdx] ?? moves[0];
  const segStart = activeSeg?.start ?? 0;
  const segDuration = activeSeg?.duration ?? (displayMove?.durationSec ?? 0);
  const segElapsed = Math.max(0, elapsed - segStart);
  const segRemaining = Math.max(0, segDuration - segElapsed);
  const totalRemaining = Math.max(0, totalSec - elapsed);
  const halfPoint = Math.floor((displayMove?.durationSec ?? 60) / 2);
  const isPerSide = Boolean(
    displayMove && (displayMove.isPerSide ?? resolveGuidedTemplate(displayMove).isPerSide)
  );
  const isSecondSide = !isPausePhase && isPerSide && segElapsed >= halfPoint && !finished;
  const nextMoveAfterWork =
    !isPausePhase && activeMoveIdx < moves.length - 1 ? moves[activeMoveIdx + 1] : null;

  useEffect(() => {
    setElapsed(0);
    setRunning(Boolean(autoStart));
    setFinished(false);
    lastSegIdxRef.current = 0;
    lastHalfRef.current = null;
    doneRef.current = false;
  }, [title, totalSec, autoStart]);

  useEffect(() => {
    if (!running || totalSec === 0) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = Math.min(totalSec, prev + 1);
        if (next >= totalSec) {
          window.clearInterval(id);
          setRunning(false);
          setFinished(true);
          if (!doneRef.current) {
            doneRef.current = true;
            triggerTimerAlert(soundEnabled, vibrationEnabled);
            onBlockCompleteRef.current?.();
          }
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSec, soundEnabled, vibrationEnabled]);

  // Avisos suaves al pasar de preparación/descanso a ejercicio o al cambiar de lado
  useEffect(() => {
    if (!running || finished) return;
    if (activeSegIdx !== lastSegIdxRef.current) {
      lastSegIdxRef.current = activeSegIdx;
      lastHalfRef.current = null;
      triggerTransitionAlert(soundEnabled, vibrationEnabled, false);
    } else if (
      !isPausePhase &&
      isPerSide &&
      segElapsed === halfPoint &&
      lastHalfRef.current !== activeSegIdx
    ) {
      lastHalfRef.current = activeSegIdx;
      triggerTransitionAlert(soundEnabled, vibrationEnabled, true);
    }
  }, [activeSegIdx, isPausePhase, segElapsed, halfPoint, isPerSide, running, finished, soundEnabled, vibrationEnabled]);

  const findSegIdxForElapsed = (target: number) => {
    for (let i = segments.length - 1; i >= 0; i--) {
      if (target >= segments[i].start) return i;
    }
    return 0;
  };

  const handleToggle = () => {
    triggerSoftTap(vibrationEnabled);
    if (finished) {
      setElapsed(0);
      setFinished(false);
      lastSegIdxRef.current = 0;
      lastHalfRef.current = null;
      doneRef.current = false;
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    triggerSoftTap(vibrationEnabled);
    setRunning(false);
    setElapsed(0);
    setFinished(false);
    lastSegIdxRef.current = 0;
    lastHalfRef.current = null;
    doneRef.current = false;
  };

  const handleJump = (moveIdx: number) => {
    triggerSoftTap(vibrationEnabled);
    const target = moveStartByIdx[moveIdx] ?? 0;
    setFinished(false);
    doneRef.current = false;
    lastSegIdxRef.current = findSegIdxForElapsed(target);
    lastHalfRef.current = null;
    setElapsed(target);
  };

  const handleAdjust = (delta: number) => {
    triggerSoftTap(vibrationEnabled);
    setFinished(false);
    doneRef.current = false;
    setElapsed((prev) => {
      const next = Math.max(0, Math.min(totalSec, prev - delta));
      lastSegIdxRef.current = findSegIdxForElapsed(next);
      lastHalfRef.current = null;
      return next;
    });
  };

  const blockPct = totalSec > 0 ? Math.min(100, (elapsed / totalSec) * 100) : 0;
  const moveProgress = segDuration > 0 ? Math.max(0, Math.min(1, segRemaining / segDuration)) : 0;
  const dim = 180;
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - moveProgress);
  const ringColor = finished ? '#F4F6F8' : isPausePhase ? '#F5B731' : '#B8F02E';

  return (
    <div className="space-y-5">
      {/* Barra del bloque completo */}
      <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#9AA3AE]">
            {moves.length} ejercicios ({Math.round(workTotalSec / 60)} min activos) · {GUIDED_TRANSITION_REST_SEC} s de descanso entre cada uno
          </span>
          <span className={`font-mono-nums font-semibold ${isPausePhase ? 'text-[#F5B731]' : 'text-[#B8F02E]'}`}>
            {finished ? 'Completado' : `Resta ${formatClock(totalRemaining)} / ${formatClock(totalSec)}`}
          </span>
        </div>
        <div className="h-2 bg-[#0E1012] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ease-linear ${isPausePhase ? 'bg-[#F5B731]' : 'bg-[#B8F02E]'}`}
            style={{ width: `${blockPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Reloj + Controles + Demo interactiva */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`rounded-3xl bg-[#16191D] border p-5 space-y-4 transition-colors ${
              isPausePhase ? 'border-[#F5B731]/70' : 'border-[#2A3038]'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center gap-5">
              {/* Anillo del movimiento actual, preparación inicial o descanso de 10 s */}
              <div className="relative flex items-center justify-center shrink-0" style={{ width: dim, height: dim }}>
                <svg width={dim} height={dim} className="-rotate-90">
                  <circle cx={dim / 2} cy={dim / 2} r={radius} fill="none" stroke="#242A32" strokeWidth={9} />
                  <circle
                    cx={dim / 2}
                    cy={dim / 2}
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth={9}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="transition-[stroke-dashoffset] duration-300 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className={`text-[11px] font-medium ${isPausePhase ? 'text-[#F5B731]' : 'text-[#9AA3AE]'}`}>
                    {finished
                      ? 'Listo'
                      : isPrep
                        ? 'Inicio'
                        : isRest
                          ? 'Descanso'
                          : isPerSide
                            ? isSecondSide
                              ? 'Lado 2 de 2'
                              : 'Lado 1 de 2'
                            : `${activeMoveIdx + 1} de ${moves.length}`}
                  </span>
                  <span
                    className={`font-mono-nums text-4xl font-bold ${
                      finished ? 'text-[#B8F02E]' : isPausePhase ? 'text-[#F5B731]' : 'text-[#F4F6F8]'
                    }`}
                  >
                    {finished ? '00:00' : formatClock(segRemaining)}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-3 w-full text-center sm:text-left">
                <div>
                  <p className={`text-xs font-medium ${isPausePhase ? 'text-[#F5B731]' : 'text-[#B8F02E]'}`}>
                    {finished
                      ? `${title} completado`
                      : isPrep
                        ? 'Prepárate · Empezamos en segundos'
                        : isRest
                          ? `Prepárate · Sigue ejercicio ${activeMoveIdx + 1} de ${moves.length}`
                          : `Ahora · Ejercicio ${activeMoveIdx + 1} de ${moves.length}`}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F4F6F8] leading-tight mt-0.5">
                    {isPrep
                      ? `Primero: ${displayMove?.name}`
                      : isRest
                        ? `Siguiente: ${displayMove?.name}`
                        : displayMove?.name}
                  </h2>
                  {isPausePhase && (
                    <p className="text-xs text-[#9AA3AE] mt-1">
                      Revisa la guía abajo y colócate en posición antes de empezar.
                    </p>
                  )}
                  {isSecondSide && (
                    <p className="text-xs font-semibold text-[#F5B731] mt-1">
                      Cambia al otro lado ahora
                    </p>
                  )}
                  {!isPausePhase && nextMoveAfterWork && !finished && (
                    <p className="text-xs text-[#9AA3AE] mt-1">
                      Luego {GUIDED_TRANSITION_REST_SEC} s de descanso → {nextMoveAfterWork.name}
                    </p>
                  )}
                </div>

                {/* Botones táctiles grandes */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAdjust(-15)}
                    className="min-h-[46px] px-3 rounded-xl bg-[#0E1012] border border-[#2A3038] text-xs font-mono-nums font-semibold text-[#F4F6F8] cursor-pointer whitespace-nowrap"
                    aria-label="Restar 15 segundos"
                  >
                    -15s
                  </button>
                  <button
                    type="button"
                    onClick={handleToggle}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#B8F02E] text-[#0E1012] font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
                  >
                    {running ? (
                      <>
                        <Pause className="w-4 h-4 fill-current" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        {finished ? 'Repetir' : elapsed > 0 ? 'Reanudar' : `Iniciar (${formatClock(totalSec)})`}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjust(15)}
                    className="min-h-[46px] px-3 rounded-xl bg-[#0E1012] border border-[#2A3038] text-xs font-mono-nums font-semibold text-[#F4F6F8] cursor-pointer whitespace-nowrap"
                    aria-label="Sumar 15 segundos"
                  >
                    +15s
                  </button>
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-4">
                  {(isPausePhase || nextMoveAfterWork) && !finished && (
                    <button
                      type="button"
                      onClick={() => handleJump(isPausePhase ? activeMoveIdx : activeMoveIdx + 1)}
                      className={`text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                        isPausePhase ? 'text-[#F5B731] hover:text-[#FFD270]' : 'text-[#9AA3AE] hover:text-[#F4F6F8]'
                      }`}
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      {isPrep ? 'Empezar ya' : isRest ? 'Saltar descanso' : 'Saltar al siguiente'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reiniciar bloque
                  </button>
                </div>
              </div>
            </div>

            {displayMove && (
              <div className="pt-4 border-t border-[#232830] space-y-2">
                {isPausePhase && (
                  <p className="text-[11px] font-semibold text-[#F5B731]">
                    {isPrep ? 'Vista previa del primer ejercicio' : 'Vista previa del siguiente ejercicio'}
                  </p>
                )}
                <GuidedMoveDemo move={displayMove} />
              </div>
            )}
          </div>
        </div>

        {/* Lista de secuencia con descansos de 10 s */}
        <div className="lg:col-span-5 space-y-2">
          <p className="text-xs font-medium text-[#9AA3AE] px-1">
            Secuencia del bloque (toca para saltar)
          </p>
          {moves.map((m, idx) => {
            const start = moveStartByIdx[idx] ?? 0;
            const active = !isPausePhase && idx === activeMoveIdx && !finished;
            const upcoming = isPausePhase && idx === activeMoveIdx;
            const done = finished || elapsed >= start + m.durationSec;
            return (
              <button
                key={`${m.name}-${idx}`}
                type="button"
                onClick={() => handleJump(idx)}
                className={`w-full text-left rounded-2xl border p-3.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#1C2312] border-[#B8F02E]'
                    : upcoming
                      ? 'bg-[#211C12] border-[#F5B731]'
                      : done
                        ? 'bg-[#141913] border-[#3F531B] opacity-80'
                        : 'bg-[#16191D] border-[#2A3038] hover:border-[#3A424D]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono-nums text-xs font-bold shrink-0 ${
                        upcoming ? 'text-[#F5B731]' : active || done ? 'text-[#B8F02E]' : 'text-[#6F7883]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <p className="font-semibold text-sm text-[#F4F6F8] truncate">{m.name}</p>
                  </div>
                  <span className={`font-mono-nums text-xs shrink-0 ${upcoming ? 'text-[#F5B731]' : 'text-[#B8F02E]'}`}>
                    {upcoming ? `En ${segRemaining}s` : formatClock(m.durationSec)}
                  </span>
                </div>
                <p className="text-xs text-[#9AA3AE] mt-1 leading-relaxed">{m.cue}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
