import { Pause, Play, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ExerciseDefinition } from '../types/fitness';

interface ExerciseDemoProps {
  exercise: ExerciseDefinition;
  compact?: boolean;
}

type DemoPattern =
  | 'floor_press'
  | 'floor_fly'
  | 'skull_crusher'
  | 'floor_pullover'
  | 'pushup'
  | 'wall_pushup'
  | 'triceps_overhead'
  | 'kickback'
  | 'svend_press'
  | 'squat'
  | 'wall_sit'
  | 'lunge'
  | 'glute_bridge'
  | 'rdl'
  | 'calf_raise'
  | 'row'
  | 'prone_back'
  | 'curl'
  | 'shoulder_press'
  | 'lateral_raise'
  | 'front_raise'
  | 'rear_delt'
  | 'shrugs'
  | 'wall_slide'
  | 'ab_wheel'
  | 'dead_bug'
  | 'plank'
  | 'side_plank'
  | 'hollow_hold'
  | 'crunch'
  | 'reverse_crunch'
  | 'heel_touches'
  | 'bird_dog'
  | 'suitcase_march';

function resolvePattern(ex: ExerciseDefinition): DemoPattern {
  switch (ex.id) {
    case 'floor_press':
    case 'floor_press_neutral':
    case 'squeeze_press_floor':
    case 'close_grip_floor_press':
      return 'floor_press';
    case 'floor_fly':
      return 'floor_fly';
    case 'floor_skull_crusher':
    case 'tate_press_floor':
      return 'skull_crusher';
    case 'floor_pullover':
      return 'floor_pullover';
    case 'pushup_standard':
    case 'pushup_knees':
    case 'pushup_neutral_db':
      return 'pushup';
    case 'pushup_wall':
    case 'triceps_wall_push':
      return 'wall_pushup';
    case 'overhead_triceps_ext':
      return 'triceps_overhead';
    case 'triceps_kickback':
      return 'kickback';
    case 'svend_press_standing':
      return 'svend_press';
    case 'goblet_squat':
    case 'dual_db_squat':
      return 'squat';
    case 'wall_sit':
      return 'wall_sit';
    case 'reverse_lunge':
    case 'split_squat_static':
      return 'lunge';
    case 'glute_bridge_db':
    case 'single_leg_glute_bridge':
    case 'frog_pump':
    case 'hamstring_walkout':
    case 'glute_bridge_march':
      return 'glute_bridge';
    case 'romanian_deadlift':
    case 'good_morning_bw':
      return 'rdl';
    case 'calf_raise_db':
    case 'calf_raise_single':
      return 'calf_raise';
    case 'bent_over_row':
    case 'one_arm_row_supported':
    case 'reverse_grip_row':
      return 'row';
    case 'prone_ytw_back':
    case 'floor_prone_pull':
    case 'band_free_face_pull_floor':
      return 'prone_back';
    case 'biceps_curl_supino':
    case 'biceps_curl_alterno':
    case 'biceps_hammer_curl':
    case 'biceps_cross_body_hammer':
      return 'curl';
    case 'shoulder_press_standing':
    case 'shoulder_press_seated_floor':
      return 'shoulder_press';
    case 'lateral_raise':
      return 'lateral_raise';
    case 'front_raise_neutral':
      return 'front_raise';
    case 'rear_delt_fly':
      return 'rear_delt';
    case 'shrugs_db':
      return 'shrugs';
    case 'wall_scapula_slide':
    case 'wall_angel_mobility':
      return 'wall_slide';
    case 'ab_wheel_partial':
    case 'ab_wheel_full':
      return 'ab_wheel';
    case 'dead_bug':
      return 'dead_bug';
    case 'plank_forearm':
      return 'plank';
    case 'side_plank_knee':
      return 'side_plank';
    case 'hollow_hold':
      return 'hollow_hold';
    case 'crunch_controlled':
      return 'crunch';
    case 'reverse_crunch':
      return 'reverse_crunch';
    case 'heel_touches':
      return 'heel_touches';
    case 'bird_dog':
      return 'bird_dog';
    case 'suitcase_carry_march':
      return 'suitcase_march';
    default:
      return 'squat';
  }
}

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

function Dumbbell({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <line x1="-10" y1="0" x2="10" y2="0" stroke="#9AA3AE" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="-14" y="-6" width="6" height="12" rx="2" fill={ACCENT} stroke="#0E1012" strokeWidth="1" />
      <rect x="8" y="-6" width="6" height="12" rx="2" fill={ACCENT} stroke="#0E1012" strokeWidth="1" />
    </g>
  );
}

function WheelProp({ x, y, spinDeg }: { x: number; y: number; spinDeg: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${spinDeg})`}>
      <circle cx="0" cy="0" r="11" fill="#1F242A" stroke={ACCENT} strokeWidth="3.5" />
      <line x1="-9" y1="0" x2="9" y2="0" stroke="#9AA3AE" strokeWidth="1.5" />
      <line x1="0" y1="-9" x2="0" y2="9" stroke="#9AA3AE" strokeWidth="1.5" />
      <circle cx="0" cy="0" r="2.8" fill={ACCENT} />
    </g>
  );
}

function renderScene(pattern: DemoPattern, p: number, ex: ExerciseDefinition) {
  // p in [0..1] represents movement phase (0 = start, 1 = peak contraction/extension)
  const floorY = 148;
  const floorLine = (
    <line x1="16" y1={floorY} x2="264" y2={floorY} stroke={MAT} strokeWidth="3" strokeLinecap="round" />
  );
  const wallLine = (x = 224) => (
    <line x1={x} y1="24" x2={x} y2={floorY} stroke={MAT} strokeWidth="5" strokeLinecap="round" />
  );

  // Helpers for supine (lying on back) base
  const headSup: Pt = { x: 66, y: 132 };
  const shSup: Pt = { x: 92, y: 135 };
  const hipSup: Pt = { x: 148, y: 137 };
  const kneeSup: Pt = { x: 182, y: 102 };
  const footSup: Pt = { x: 204, y: 142 };

  switch (pattern) {
    case 'floor_press': {
      const handY = lerp(130, 82, p);
      const elbowY = lerp(142, 108, p);
      return (
        <g>
          {floorLine}
          <Limb a={hipSup} b={kneeSup} color={BODY_DIM} width={9} />
          <Limb a={kneeSup} b={footSup} color={BODY_DIM} width={8} />
          <Limb a={shSup} b={hipSup} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
          <Limb a={shSup} b={{ x: 96, y: elbowY }} color={ACCENT} width={7} />
          <Limb a={{ x: 96, y: elbowY }} b={{ x: 102, y: handY }} color={ACCENT} width={6.5} />
          <Dumbbell x={102} y={handY} />
          {/* Direction guide */}
          <path d="M 122 126 L 122 86" stroke={ACCENT} strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.5" />
        </g>
      );
    }

    case 'floor_fly': {
      const spread = lerp(38, 0, p);
      return (
        <g>
          {floorLine}
          {/* Vista frontal superior para claridad */}
          <circle cx="140" cy="40" r="10" fill={BODY} />
          <rect x="116" y="54" width="48" height="44" rx="12" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <line x1="116" y1="70" x2={72 + (38 - spread) * 1.15} y2={lerp(88, 62, p)} stroke={ACCENT} strokeWidth="7" strokeLinecap="round" />
          <line x1="164" y1="70" x2={208 - (38 - spread) * 1.15} y2={lerp(88, 62, p)} stroke={ACCENT} strokeWidth="7" strokeLinecap="round" />
          <Dumbbell x={72 + (38 - spread) * 1.15} y={lerp(88, 62, p)} angle={lerp(-25, 0, p)} />
          <Dumbbell x={208 - (38 - spread) * 1.15} y={lerp(88, 62, p)} angle={lerp(25, 0, p)} />
          <text x="140" y="132" textAnchor="middle" className="fill-[#9AA3AE] text-[10px]">
            Vista desde arriba · codos semiflexionados
          </text>
        </g>
      );
    }

    case 'skull_crusher': {
      const handX = lerp(68, 98, p);
      const handY = lerp(110, 76, p);
      return (
        <g>
          {floorLine}
          <Limb a={hipSup} b={kneeSup} color={BODY_DIM} width={9} />
          <Limb a={kneeSup} b={footSup} color={BODY_DIM} width={8} />
          <Limb a={shSup} b={hipSup} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
          <Limb a={shSup} b={{ x: 96, y: 102 }} width={7} />
          <Limb a={{ x: 96, y: 102 }} b={{ x: handX, y: handY }} color={ACCENT} width={6.5} />
          <Dumbbell x={handX} y={handY} />
        </g>
      );
    }

    case 'floor_pullover': {
      const ang = lerp(-165, -80, p) * (Math.PI / 180);
      const hx = shSup.x + Math.cos(ang) * 44;
      const hy = shSup.y + Math.sin(ang) * 44;
      return (
        <g>
          {floorLine}
          <Limb a={hipSup} b={kneeSup} color={BODY_DIM} width={9} />
          <Limb a={kneeSup} b={footSup} color={BODY_DIM} width={8} />
          <Limb a={shSup} b={hipSup} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
          <Limb a={shSup} b={{ x: hx, y: hy }} color={ACCENT} width={7} />
          <Dumbbell x={hx} y={hy} />
          <path d="M 52 118 Q 62 82 98 86" fill="none" stroke={ACCENT} strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.5" />
        </g>
      );
    }

    case 'pushup': {
      const isKnees = ex.id === 'pushup_knees';
      const shY = lerp(88, 118, p);
      const hipY = isKnees ? lerp(112, 130, p) : lerp(108, 128, p);
      const sh: Pt = { x: 104, y: shY };
      const hip: Pt = { x: 158, y: hipY };
      const ankle: Pt = isKnees ? { x: 204, y: 142 } : { x: 214, y: 142 };
      const hand: Pt = { x: 96, y: 142 };
      const elbow: Pt = { x: lerp(100, 122, p), y: lerp(115, 128, p) };
      return (
        <g>
          {floorLine}
          <Limb a={hip} b={ankle} color={BODY_DIM} width={9} />
          <Limb a={sh} b={hip} width={11} />
          <circle cx={sh.x - 16} cy={sh.y - 6} r="10" fill={BODY} />
          <Limb a={sh} b={elbow} color={ACCENT} width={7} />
          <Limb a={elbow} b={hand} color={ACCENT} width={6.5} />
          {ex.id === 'pushup_neutral_db' && <Dumbbell x={hand.x} y={hand.y - 1} />}
        </g>
      );
    }

    case 'wall_pushup': {
      const lean = lerp(0, 26, p);
      const foot: Pt = { x: 122, y: 142 };
      const hip: Pt = { x: 142 + lean * 0.45, y: 98 + lean * 0.1 };
      const sh: Pt = { x: 162 + lean, y: 58 + lean * 0.15 };
      const hand: Pt = { x: 216, y: 66 };
      return (
        <g>
          {floorLine}
          {wallLine(222)}
          <Limb a={foot} b={hip} color={BODY_DIM} width={9} />
          <Limb a={hip} b={sh} width={11} />
          <circle cx={sh.x} cy={sh.y - 16} r="10" fill={BODY} />
          <Limb a={sh} b={{ x: (sh.x + hand.x) / 2, y: lerp(64, 80, p) }} color={ACCENT} width={7} />
          <Limb a={{ x: (sh.x + hand.x) / 2, y: lerp(64, 80, p) }} b={hand} color={ACCENT} width={6.5} />
        </g>
      );
    }

    case 'triceps_overhead': {
      const sh: Pt = { x: 138, y: 66 };
      const elbow: Pt = { x: 138, y: 36 };
      const hand: Pt = { x: lerp(120, 140, p), y: lerp(54, 18, p) };
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 138, y: 102 }} b={{ x: 138, y: 142 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 138, y: 102 }} b={sh} width={11} />
          <circle cx={142} cy={52} r="10" fill={BODY} />
          <Limb a={sh} b={elbow} width={7} />
          <Limb a={elbow} b={hand} color={ACCENT} width={6.5} />
          <Dumbbell x={hand.x} y={hand.y} />
        </g>
      );
    }

    case 'kickback': {
      const hip: Pt = { x: 120, y: 98 };
      const sh: Pt = { x: 164, y: 74 };
      const elbow: Pt = { x: 150, y: 98 };
      const hand: Pt = { x: lerp(152, 114, p), y: lerp(124, 96, p) };
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 126, y: 142 }} b={hip} color={BODY_DIM} width={9} />
          <Limb a={hip} b={sh} width={11} />
          <circle cx={sh.x + 14} cy={sh.y - 8} r="10" fill={BODY} />
          <Limb a={sh} b={elbow} width={7} />
          <Limb a={elbow} b={hand} color={ACCENT} width={6.5} />
          <Dumbbell x={hand.x} y={hand.y} />
        </g>
      );
    }

    case 'svend_press': {
      const sh: Pt = { x: 122, y: 66 };
      const hand: Pt = { x: lerp(138, 180, p), y: 74 };
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 122, y: 104 }} b={{ x: 122, y: 142 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 122, y: 104 }} b={sh} width={11} />
          <circle cx={124} cy={50} r="10" fill={BODY} />
          <Limb a={sh} b={hand} color={ACCENT} width={7} />
          <Dumbbell x={hand.x} y={hand.y} angle={90} />
        </g>
      );
    }

    case 'squat': {
      const hipY = lerp(94, 126, p);
      const hipX = lerp(134, 108, p);
      const kneeX = lerp(138, 152, p);
      const kneeY = lerp(120, 116, p);
      const shX = lerp(136, 134, p);
      const shY = lerp(58, 84, p);
      const hand: Pt = { x: shX + 16, y: shY + 12 };
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 136, y: 142 }} b={{ x: kneeX, y: kneeY }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: kneeX, y: kneeY }} b={{ x: hipX, y: hipY }} color={ACCENT} width={9.5} />
          <Limb a={{ x: hipX, y: hipY }} b={{ x: shX, y: shY }} width={11} />
          <circle cx={shX + 4} cy={shY - 14} r="10" fill={BODY} />
          <Limb a={{ x: shX, y: shY }} b={hand} width={7} />
          <Dumbbell x={hand.x} y={hand.y} />
        </g>
      );
    }

    case 'wall_sit': {
      const wallX = 96;
      const shake = Math.sin(p * Math.PI * 2) * 1.2;
      return (
        <g>
          {floorLine}
          {wallLine(wallX)}
          <Limb a={{ x: 108, y: 62 }} b={{ x: 108, y: 104 }} width={11} />
          <circle cx={112} cy={46} r="10" fill={BODY} />
          <Limb a={{ x: 108, y: 104 }} b={{ x: 152, y: 104 + shake }} color={ACCENT} width={9.5} />
          <Limb a={{ x: 152, y: 104 + shake }} b={{ x: 152, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 108, y: 66 }} b={{ x: 126, y: 84 }} width={6.5} />
        </g>
      );
    }

    case 'lunge': {
      const drop = p;
      const hip: Pt = { x: 140, y: lerp(92, 118, drop) };
      const sh: Pt = { x: 142, y: lerp(56, 82, drop) };
      const fKnee: Pt = { x: 168, y: lerp(118, 116, drop) };
      const fFoot: Pt = { x: 170, y: 142 };
      const bKnee: Pt = { x: lerp(118, 112, drop), y: lerp(118, 138, drop) };
      const bFoot: Pt = { x: 86, y: 142 };
      return (
        <g>
          {floorLine}
          <Limb a={hip} b={bKnee} color={BODY_DIM} width={8.5} />
          <Limb a={bKnee} b={bFoot} color={BODY_DIM} width={8} />
          <Limb a={hip} b={fKnee} color={ACCENT} width={9.5} />
          <Limb a={fKnee} b={fFoot} color={ACCENT} width={8.5} />
          <Limb a={hip} b={sh} width={11} />
          <circle cx={sh.x} cy={sh.y - 14} r="10" fill={BODY} />
          <Limb a={sh} b={{ x: sh.x, y: sh.y + 34 }} width={6.5} />
          <Dumbbell x={sh.x} y={sh.y + 36} />
        </g>
      );
    }

    case 'glute_bridge': {
      const hipY = lerp(138, 102, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 144, y: hipY }} b={{ x: 186, y: 100 }} color={ACCENT} width={9.5} />
          <Limb a={{ x: 186, y: 100 }} b={{ x: 204, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={shSup} b={{ x: 144, y: hipY }} color={ACCENT} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
          {ex.isWeighted && <Dumbbell x={144} y={hipY - 8} />}
        </g>
      );
    }

    case 'rdl': {
      const hipX = lerp(138, 112, p);
      const hipY = lerp(94, 98, p);
      const shX = lerp(140, 168, p);
      const shY = lerp(56, 78, p);
      const handX = lerp(142, 164, p);
      const handY = lerp(98, 126, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 136, y: 142 }} b={{ x: 132, y: 118 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 132, y: 118 }} b={{ x: hipX, y: hipY }} color={ACCENT} width={9.5} />
          <Limb a={{ x: hipX, y: hipY }} b={{ x: shX, y: shY }} color={ACCENT} width={11} />
          <circle cx={shX + (p > 0.4 ? 12 : 2)} cy={shY - (p > 0.4 ? 6 : 14)} r="10" fill={BODY} />
          <Limb a={{ x: shX, y: shY }} b={{ x: handX, y: handY }} width={6.5} />
          {ex.isWeighted && <Dumbbell x={handX} y={handY} />}
        </g>
      );
    }

    case 'calf_raise': {
      const lift = lerp(0, 14, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 136, y: 142 - lift }} b={{ x: 136, y: 116 - lift }} color={ACCENT} width={8.5} />
          <Limb a={{ x: 136, y: 116 - lift }} b={{ x: 136, y: 92 - lift }} width={9} />
          <Limb a={{ x: 136, y: 92 - lift }} b={{ x: 136, y: 56 - lift }} width={11} />
          <circle cx={136} cy={40 - lift} r="10" fill={BODY} />
          <line x1="136" y1="142" x2="148" y2="142" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <Limb a={{ x: 136, y: 58 - lift }} b={{ x: 136, y: 96 - lift }} width={6.5} />
          <Dumbbell x={136} y={98 - lift} />
        </g>
      );
    }

    case 'row': {
      const isSupported = ex.id === 'one_arm_row_supported';
      const hip: Pt = { x: 114, y: 98 };
      const sh: Pt = { x: 162, y: 74 };
      const elbow: Pt = { x: lerp(164, 142, p), y: lerp(102, 74, p) };
      const hand: Pt = { x: lerp(164, 144, p), y: lerp(126, 94, p) };
      return (
        <g>
          {floorLine}
          {isSupported && wallLine(212)}
          <Limb a={{ x: 120, y: 142 }} b={hip} color={BODY_DIM} width={9} />
          <Limb a={hip} b={sh} width={11} />
          <circle cx={sh.x + 13} cy={sh.y - 8} r="10" fill={BODY} />
          {isSupported && <Limb a={sh} b={{ x: 206, y: 80 }} color={BODY_DIM} width={6} />}
          <Limb a={sh} b={elbow} color={ACCENT} width={7} />
          <Limb a={elbow} b={hand} color={ACCENT} width={6.5} />
          <Dumbbell x={hand.x} y={hand.y} />
        </g>
      );
    }

    case 'prone_back': {
      const lift = lerp(0, 18, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 196, y: 140 }} b={{ x: 146, y: 140 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 146, y: 140 }} b={{ x: 96, y: 136 - lift * 0.4 }} width={11} />
          <circle cx={78} cy={132 - lift * 0.4} r="10" fill={BODY} />
          <Limb a={{ x: 96, y: 136 - lift * 0.4 }} b={{ x: 64, y: 138 - lift }} color={ACCENT} width={7} />
        </g>
      );
    }

    case 'curl': {
      const ang = lerp(88, -58, p) * (Math.PI / 180);
      const sh: Pt = { x: 136, y: 60 };
      const elbow: Pt = { x: 136, y: 92 };
      const hand: Pt = { x: elbow.x + Math.cos(ang) * 32, y: elbow.y + Math.sin(ang) * 32 };
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136, y: 142 }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 136, y: 98 }} b={sh} width={11} />
          <circle cx={136} cy={44} r="10" fill={BODY} />
          <Limb a={sh} b={elbow} width={7} />
          <Limb a={elbow} b={hand} color={ACCENT} width={6.5} />
          <Dumbbell x={hand.x} y={hand.y} />
        </g>
      );
    }

    case 'shoulder_press': {
      const sh: Pt = { x: 140, y: 66 };
      const hy = lerp(52, 22, p);
      const exPos = lerp(26, 12, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx={140} cy={42} r="10" fill={BODY} />
          <Limb a={{ x: 122, y: sh.y }} b={{ x: 122 - exPos, y: lerp(72, 42, p) }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 122 - exPos, y: lerp(72, 42, p) }} b={{ x: 112, y: hy }} color={ACCENT} width={6} />
          <Limb a={{ x: 158, y: sh.y }} b={{ x: 158 + exPos, y: lerp(72, 42, p) }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 158 + exPos, y: lerp(72, 42, p) }} b={{ x: 168, y: hy }} color={ACCENT} width={6} />
          <Dumbbell x={112} y={hy} />
          <Dumbbell x={168} y={hy} />
        </g>
      );
    }

    case 'lateral_raise':
    case 'front_raise':
    case 'rear_delt':
    case 'shrugs': {
      const shLift = pattern === 'shrugs' ? lerp(0, 9, p) : 0;
      const spreadX = pattern === 'shrugs' ? 0 : lerp(4, 46, p);
      const handY = pattern === 'shrugs' ? 104 - shLift : lerp(104, 62, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y={58 - shLift} width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx={140} cy={42} r="10" fill={BODY} />
          <Limb a={{ x: 122, y: 66 - shLift }} b={{ x: 114 - spreadX, y: handY }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 158, y: 66 - shLift }} b={{ x: 166 + spreadX, y: handY }} color={ACCENT} width={6.5} />
          <Dumbbell x={114 - spreadX} y={handY} />
          <Dumbbell x={166 + spreadX} y={handY} />
        </g>
      );
    }

    case 'wall_slide': {
      const hy = lerp(74, 30, p);
      return (
        <g>
          {floorLine}
          <rect x="92" y="20" width="96" height="126" rx="8" fill="#1A1F25" stroke={MAT} strokeWidth="2" />
          <Limb a={{ x: 130, y: 104 }} b={{ x: 126, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 150, y: 104 }} b={{ x: 154, y: 142 }} color={BODY_DIM} width={8.5} />
          <rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke={BODY} strokeWidth="2" />
          <circle cx={140} cy={42} r="10" fill={BODY} />
          <Limb a={{ x: 122, y: 66 }} b={{ x: 104, y: lerp(80, 52, p) }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 104, y: lerp(80, 52, p) }} b={{ x: 104, y: hy }} color={ACCENT} width={6} />
          <Limb a={{ x: 158, y: 66 }} b={{ x: 176, y: lerp(80, 52, p) }} color={ACCENT} width={6.5} />
          <Limb a={{ x: 176, y: lerp(80, 52, p) }} b={{ x: 176, y: hy }} color={ACCENT} width={6} />
        </g>
      );
    }

    case 'ab_wheel': {
      const isFull = ex.id === 'ab_wheel_full';
      const maxReach = isFull ? 204 : 172;
      const wheelX = lerp(124, maxReach, p);
      const shX = lerp(114, isFull ? 168 : 144, p);
      const shY = lerp(94, isFull ? 124 : 112, p);
      const hipX = lerp(80, isFull ? 116 : 98, p);
      const hipY = lerp(104, isFull ? 128 : 116, p);
      const knee: Pt = { x: 76, y: 140 };
      return (
        <g>
          {floorLine}
          {/* Colchoneta bajo rodillas */}
          <rect x="52" y="142" width="46" height="5" rx="2" fill="#3A424D" />
          <Limb a={knee} b={{ x: hipX, y: hipY }} color={BODY_DIM} width={9} />
          <Limb a={{ x: hipX, y: hipY }} b={{ x: shX, y: shY }} color={ACCENT} width={11} />
          <circle cx={shX + 12} cy={shY - 12} r="10" fill={BODY} />
          <Limb a={{ x: shX, y: shY }} b={{ x: wheelX, y: 136 }} color={ACCENT} width={7} />
          <WheelProp x={wheelX} y={136} spinDeg={p * (isFull ? 290 : 180)} />
          {!isFull && (
            <line x1="188" y1="90" x2="188" y2={floorY} stroke={ACCENT} strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.5" />
          )}
        </g>
      );
    }

    case 'dead_bug': {
      const ext = p;
      const legKnee: Pt = { x: lerp(150, 186, ext), y: lerp(102, 128, ext) };
      const legFoot: Pt = { x: lerp(176, 214, ext), y: lerp(102, 134, ext) };
      const armEnd: Pt = { x: lerp(96, 54, ext), y: lerp(92, 128, ext) };
      return (
        <g>
          {floorLine}
          <Limb a={hipSup} b={legKnee} color={ACCENT} width={9} />
          <Limb a={legKnee} b={legFoot} color={ACCENT} width={8} />
          <Limb a={hipSup} b={{ x: 152, y: 102 }} color={BODY_DIM} width={8} />
          <Limb a={{ x: 152, y: 102 }} b={{ x: 176, y: 102 }} color={BODY_DIM} width={7} />
          <Limb a={shSup} b={hipSup} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
          <Limb a={shSup} b={armEnd} color={ACCENT} width={6.5} />
        </g>
      );
    }

    case 'plank':
    case 'side_plank': {
      const breathe = Math.sin(p * Math.PI * 2) * 1.5;
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 208, y: 140 }} b={{ x: 150, y: 112 + breathe }} color={BODY_DIM} width={9} />
          <Limb a={{ x: 150, y: 112 + breathe }} b={{ x: 96, y: 106 + breathe }} color={ACCENT} width={11} />
          <circle cx={78} cy={100 + breathe} r="10" fill={BODY} />
          <Limb a={{ x: 96, y: 106 + breathe }} b={{ x: 96, y: 140 }} color={BODY} width={7} />
          <Limb a={{ x: 96, y: 140 }} b={{ x: 76, y: 140 }} color={BODY} width={6.5} />
        </g>
      );
    }

    case 'hollow_hold': {
      const lift = lerp(4, 16, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 142, y: 140 }} b={{ x: 206, y: 138 - lift }} color={ACCENT} width={9} />
          <Limb a={{ x: 100, y: 138 - lift * 0.6 }} b={{ x: 142, y: 140 }} color={ACCENT} width={11} />
          <circle cx={82} cy={130 - lift * 0.7} r="10" fill={BODY} />
          <Limb a={{ x: 100, y: 138 - lift * 0.6 }} b={{ x: 64, y: 120 - lift * 0.8 }} color={BODY} width={6.5} />
        </g>
      );
    }

    case 'crunch':
    case 'heel_touches': {
      const shX = lerp(92, 118, p);
      const shY = lerp(136, 108, p);
      return (
        <g>
          {floorLine}
          <Limb a={hipSup} b={kneeSup} color={BODY_DIM} width={9} />
          <Limb a={kneeSup} b={footSup} color={BODY_DIM} width={8} />
          <Limb a={{ x: shX, y: shY }} b={hipSup} color={ACCENT} width={11} />
          <circle cx={shX - 18} cy={shY - 12} r="10" fill={BODY} />
          <Limb a={{ x: shX, y: shY }} b={{ x: shX + 24, y: shY + 12 }} color={BODY} width={6.5} />
        </g>
      );
    }

    case 'reverse_crunch': {
      const hipY = lerp(138, 122, p);
      const kneeX = lerp(178, 134, p);
      const kneeY = lerp(104, 92, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 144, y: hipY }} b={{ x: kneeX, y: kneeY }} color={ACCENT} width={9.5} />
          <Limb a={{ x: kneeX, y: kneeY }} b={{ x: kneeX + 22, y: kneeY + 16 }} color={ACCENT} width={8} />
          <Limb a={shSup} b={{ x: 144, y: hipY }} color={ACCENT} width={11} />
          <circle cx={headSup.x} cy={headSup.y} r="10" fill={BODY} />
        </g>
      );
    }

    case 'bird_dog': {
      const ext = p;
      const sh: Pt = { x: 118, y: 102 };
      const hip: Pt = { x: 168, y: 104 };
      const armEnd: Pt = { x: lerp(114, 62, ext), y: lerp(140, 100, ext) };
      const legEnd: Pt = { x: lerp(168, 226, ext), y: lerp(140, 102, ext) };
      return (
        <g>
          {floorLine}
          <Limb a={sh} b={{ x: 122, y: 140 }} color={BODY_DIM} width={6.5} />
          <Limb a={hip} b={{ x: 166, y: 140 }} color={BODY_DIM} width={8} />
          <Limb a={sh} b={hip} width={11} />
          <circle cx={sh.x - 16} cy={sh.y - 6} r="10" fill={BODY} />
          <Limb a={sh} b={armEnd} color={ACCENT} width={6.5} />
          <Limb a={hip} b={legEnd} color={ACCENT} width={8.5} />
        </g>
      );
    }

    case 'suitcase_march': {
      const kneeY = lerp(120, 92, p);
      return (
        <g>
          {floorLine}
          <Limb a={{ x: 136, y: 98 }} b={{ x: 134, y: 142 }} color={BODY_DIM} width={8.5} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: 158, y: kneeY }} color={ACCENT} width={9} />
          <Limb a={{ x: 158, y: kneeY }} b={{ x: 158, y: kneeY + 26 }} color={ACCENT} width={8} />
          <Limb a={{ x: 136, y: 98 }} b={{ x: 136, y: 58 }} width={11} />
          <circle cx={136} cy={42} r="10" fill={BODY} />
          <Limb a={{ x: 136, y: 60 }} b={{ x: 118, y: 100 }} width={6.5} />
          <Dumbbell x={118} y={102} />
        </g>
      );
    }
  }
}

const PHASES = [
  { key: 'inicio', label: 'Inicio', value: 0 },
  { key: 'activa', label: 'Ejecución', value: 0.5 },
  { key: 'pico', label: 'Tope', value: 1 },
  { key: 'regreso', label: 'Regreso', value: 0.25 },
];

export function ExerciseDemo({ exercise, compact = false }: ExerciseDemoProps) {
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1

  const pattern = resolvePattern(exercise);

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [exercise.id]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let start: number | null = null;
    const cycleMs = slow ? 4400 : 2400;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = (now - start) % cycleMs;
      const u = elapsed / cycleMs;
      // Smooth sine wave 0 -> 1 -> 0
      const eased = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
      setProgress(eased);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, slow]);

  const activeCueIndex =
    progress < 0.25
      ? 0
      : progress < 0.72
        ? Math.min(1, exercise.technique.length - 1)
        : Math.min(2, exercise.technique.length - 1);

  const handleSelectPhase = (val: number) => {
    setPlaying(false);
    setProgress(val);
  };

  return (
    <div className="rounded-2xl bg-[#111418] border border-[#2A3038] p-4 space-y-3.5">
      {/* Cabecera compacta + velocidad */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#9AA3AE]">
          Demostración interactiva · {exercise.defaultTempo ?? 'Controlado'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSlow((s) => !s)}
            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
              slow
                ? 'bg-[#1C2312] border-[#B8F02E] text-[#B8F02E]'
                : 'bg-[#16191D] border-[#2A3038] text-[#9AA3AE] hover:text-[#F4F6F8]'
            }`}
          >
            {slow ? 'Lento 0.5×' : 'Normal'}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="min-h-[34px] px-2.5 rounded-lg bg-[#B8F02E] text-[#0E1012] text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {playing ? 'Pausa' : 'Animar'}
          </button>
        </div>
      </div>

      {/* Escenario SVG */}
      <div className="rounded-xl bg-[#0E1012] border border-[#232830] overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 280 168"
          className={`w-full ${compact ? 'max-h-[168px]' : 'max-h-[210px]'}`}
          role="img"
          aria-label={`Demostración interactiva de ${exercise.name}`}
        >
          {renderScene(pattern, progress, exercise)}
        </svg>
      </div>

      {/* Control deslizante de fase */}
      <div className="space-y-2">
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(progress * 100)}
          onChange={(e) => {
            setPlaying(false);
            setProgress(Number(e.target.value) / 100);
          }}
          aria-label="Mover fase del ejercicio"
          className="w-full h-2 rounded-full appearance-none bg-[#2A3038] accent-[#B8F02E] cursor-pointer"
        />

        <div className="grid grid-cols-4 gap-1.5">
          {PHASES.map((ph) => {
            const isNear = !playing && Math.abs(progress - ph.value) < 0.14;
            return (
              <button
                key={ph.key}
                type="button"
                onClick={() => handleSelectPhase(ph.value)}
                className={`min-h-[36px] rounded-lg text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                  isNear
                    ? 'bg-[#B8F02E] text-[#0E1012]'
                    : 'bg-[#16191D] text-[#9AA3AE] hover:text-[#F4F6F8] border border-[#2A3038]'
                }`}
              >
                {ph.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Indicación sincronizada con la fase */}
      <div className="pt-2 border-t border-[#232830] space-y-2">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed">
          <span className="font-mono-nums font-bold text-[#B8F02E] shrink-0">
            0{activeCueIndex + 1}
          </span>
          <span className="text-[#E5E7EB]">
            {exercise.technique[activeCueIndex] ?? exercise.technique[0]}
          </span>
        </div>
        <div className="flex items-start gap-2 text-xs leading-relaxed text-[#9AA3AE]">
          <Wind className="w-3.5 h-3.5 text-[#B8F02E] shrink-0 mt-0.5" />
          <span>{exercise.breathingCue}</span>
        </div>
      </div>
    </div>
  );
}
