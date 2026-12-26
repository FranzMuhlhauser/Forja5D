import { EXERCISES, INJURY_LABELS, MUSCLE_LABELS } from '../data/exercises';
import { GUIDED_MOVE_LIBRARY } from '../data/guidedMoves';
import type { AppState } from '../types/fitness';

/**
 * Genera un único archivo HTML autónomo (CSS + JS + datos embebidos, sin servidor
 * ni dependencias externas) que replica Forja 5D y se guarda en localStorage.
 */
export function buildStandaloneHtml(initialState: AppState): string {
  const safeJson = (val: unknown) =>
    JSON.stringify(val).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

  const exercisesJson = safeJson(EXERCISES);
  const guidedJson = safeJson(GUIDED_MOVE_LIBRARY);
  const muscleLabelsJson = safeJson(MUSCLE_LABELS);
  const injuryLabelsJson = safeJson(INJURY_LABELS);
  const seedStateJson = safeJson(initialState);

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>Forja 5D</title>
<meta name="theme-color" content="#0E1012" />
<style>
  :root{--bg:#0E1012;--sf:#16191D;--rs:#1F242A;--bd:#2A3038;--ac:#B8F02E;--ak:#0E1012;--tx:#F4F6F8;--mu:#9AA3AE;--wn:#F5B731;--dg:#F26457}
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;padding:0;background:var(--bg);color:var(--tx);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.45;overflow-x:hidden}
  button,input,select{font:inherit;color:inherit}
  .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
  .disp{font-weight:800;letter-spacing:-0.02em;line-height:1.02}
  .wrap{max-width:960px;margin:0 auto;padding:16px 16px 96px}
  .wrap-narrow{max-width:640px;margin:0 auto;padding:20px 16px 40px;min-height:100vh;display:flex;flex-direction:column;justify-content:space-between}
  .topbar{position:sticky;top:0;z-index:30;background:rgba(14,16,18,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--bd)}
  .topbar-in{max-width:960px;margin:0 auto;padding:0 16px;height:56px;display:flex;align-items:center;justify-content:space-between;gap:12px}
  .nav-desk{display:none;gap:20px}
  .nav-desk button{background:none;border:none;color:var(--mu);font-weight:600;font-size:14px;cursor:pointer;padding:8px 0;white-space:nowrap}
  .nav-desk button.act{color:var(--tx);border-bottom:2px solid var(--ac)}
  .bnav{position:fixed;bottom:0;left:0;right:0;z-index:30;background:rgba(14,16,18,.96);backdrop-filter:blur(8px);border-top:1px solid var(--bd);display:grid;grid-template-columns:repeat(4,1fr);padding-bottom:env(safe-area-inset-bottom,0px)}
  .bnav button{background:none;border:none;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:600;color:var(--mu);cursor:pointer}
  .bnav button.act{color:var(--ac)}
  @media(min-width:768px){.nav-desk{display:flex}.bnav{display:none}.wrap{padding-bottom:40px}.grid2{display:grid;grid-template-columns:1.5fr 1fr;gap:20px;align-items:start}}
  .card{background:var(--sf);border:1px solid var(--bd);border-radius:20px;padding:18px}
  .card-lime{background:#192014;border:1px solid #5D7920;border-radius:20px;padding:18px}
  .warn-box{background:#1C1810;border:1px solid rgba(245,183,49,.35);border-radius:16px;padding:14px;font-size:13px;color:#E5E7EB}
  .btn{min-height:48px;padding:0 18px;border-radius:14px;border:1px solid var(--bd);background:var(--rs);color:var(--tx);font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}
  .btn:active{transform:scale(.98)}
  .btn:disabled{opacity:.4;cursor:not-allowed}
  .btn-p{background:var(--ac);color:var(--ak);border-color:var(--ac)}
  .btn-full{width:100%;min-height:54px;font-size:16px;border-radius:16px}
  .opt{width:100%;text-align:left;min-height:68px;padding:14px 16px;border-radius:16px;background:var(--sf);border:1px solid var(--bd);display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;margin-bottom:10px}
  .opt.sel{background:#1C2312;border-color:var(--ac)}
  .opt .ck{width:24px;height:24px;border-radius:99px;border:1.5px solid #3A424D;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
  .opt.sel .ck{background:var(--ac);border-color:var(--ac);color:var(--ak)}
  .days{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:16px 0}
  .day-btn{min-height:64px;border-radius:16px;border:1px solid var(--bd);background:var(--sf);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}
  .day-btn.act{background:var(--ac);border-color:var(--ac);color:var(--ak)}
  .day-btn.done:not(.act){background:#192014;border-color:#5D7920}
  .row-div{padding:14px 0;border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .muted{color:var(--mu);font-size:13px}
  .tiny{color:var(--mu);font-size:12px}
  .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:14px;background:var(--sf);border:1px solid var(--bd)}
  .tabs button{min-height:42px;border:none;border-radius:10px;background:none;color:var(--mu);font-weight:700;font-size:12px;cursor:pointer}
  .tabs button.act{background:var(--ac);color:var(--ak)}
  .stepper{display:flex;align-items:center;gap:6px}
  .stepper button{min-width:44px;min-height:44px;border-radius:12px;background:var(--bg);border:1px solid var(--bd);font-weight:800;font-size:18px;cursor:pointer}
  .stepper .val{flex:1;text-align:center;font-size:18px;font-weight:700}
  .overlay{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.78);display:flex;align-items:flex-end;justify-content:center;padding:0}
  @media(min-width:640px){.overlay{align-items:center;padding:16px}}
  .sheet{width:100%;max-width:480px;max-height:86vh;overflow-y:auto;background:var(--sf);border:1px solid var(--bd);border-radius:24px 24px 0 0;padding:20px}
  @media(min-width:640px){.sheet{border-radius:24px}}
  .progbar{height:6px;background:var(--rs);border-radius:99px;overflow:hidden}
  .progbar > i{display:block;height:100%;background:var(--ac);transition:width .25s}
  .wfoot{position:fixed;bottom:0;left:0;right:0;z-index:30;background:rgba(14,16,18,.96);border-top:1px solid var(--bd);padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px))}
  .wfoot-in{max-width:960px;margin:0 auto;display:flex;gap:10px}
  .toast{position:fixed;top:66px;left:50%;transform:translateX(-50%);z-index:60;background:#192014;border:1px solid var(--ac);color:var(--tx);padding:10px 16px;border-radius:14px;font-size:13px;max-width:92vw}
  .inp{width:100%;min-height:46px;border-radius:12px;border:1px solid var(--bd);background:var(--bg);padding:0 12px;color:var(--tx)}
  .seg3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .seg-btn{min-height:36px;padding:0 8px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--mu);font-size:11px;font-weight:700;cursor:pointer}
  .seg-btn.sel{background:var(--ac);border-color:var(--ac);color:var(--ak)}
  .seg-btn.sel-warn{background:#2A2110;border-color:var(--wn);color:var(--wn)}
  .seg-btn.sel-dg{background:#2A1414;border-color:var(--dg);color:var(--dg)}
  .sched{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:10px}
  .sched-c{border:1px solid var(--bd);border-radius:10px;padding:6px 2px;text-align:center;background:var(--sf)}
  .sched-c.rest{opacity:.65;background:var(--bg)}
  .vol-row{margin-bottom:10px}
  .vol-track{height:8px;background:var(--bg);border:1px solid var(--bd);border-radius:99px;overflow:hidden;margin-top:4px}
  .vol-track > i{display:block;height:100%;background:var(--ac)}
</style>
</head>
<body>
<div id="app"></div>
<script>
(function(){
  const STORAGE_KEY = 'forja_5d_state_v1';
  const EXERCISES = ${exercisesJson};
  const GUIDED_LIB = ${guidedJson};
  const MUSCLE_LABELS = ${muscleLabelsJson};
  const INJURY_LABELS = ${injuryLabelsJson};
  const SEED_STATE = ${seedStateJson};
  const EX_MAP = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
  const LEVEL_RANK = {principiante:0, intermedio:1, avanzado:2};
  const WHEEL_RANK = {ninguna:0, algo:1, bastante:2};
  const ROPE_BLOCK = ['rodillas','espalda_baja','munecas','hombros'];

  const WEEKLY_SCHED = [
    {day:'Lun',lbl:'D1',rest:false},{day:'Mar',lbl:'D2',rest:false},{day:'Mié',lbl:'D3',rest:false},
    {day:'Jue',lbl:'Desc',rest:true},{day:'Vie',lbl:'D4',rest:false},{day:'Sáb',lbl:'D5',rest:false},{day:'Dom',lbl:'Desc',rest:true}
  ];
  const VOL_GROUPS = [
    {id:'pecho',label:'Pecho',muscles:['pecho']},
    {id:'espalda',label:'Espalda',muscles:['espalda','espalda_baja','trapecio']},
    {id:'piernas',label:'Piernas',muscles:['cuadriceps','isquios','pantorrillas']},
    {id:'gluteos',label:'Glúteos',muscles:['gluteos']},
    {id:'hombros',label:'Hombros',muscles:['hombros','deltoides_post']},
    {id:'brazos',label:'Brazos',muscles:['biceps','triceps','antebrazos']},
    {id:'abdomen',label:'Abdomen',muscles:['abdomen','oblicuos']}
  ];
  function todayIso(){
    const d = new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function isValidIso(s){ return typeof s==='string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(s); }
  function weekNumber(startDate){
    if (!isValidIso(startDate)) return 1;
    const parts = startDate.split('-').map(Number);
    const start = new Date(parts[0], parts[1]-1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.floor((today.getTime()-start.getTime())/86400000);
    return diff < 0 ? 1 : Math.floor(diff/7)+1;
  }
  function isDeloadRec(startDate){
    const w = weekNumber(startDate);
    return w >= 5 && w % 5 === 0;
  }
  function effectiveDay(day){
    if (!state.deloadMode) return day;
    return Object.assign({}, day, {
      exercises: day.exercises.map(pe => Object.assign({}, pe, {
        sets: Math.max(2, pe.sets - 1),
        suggestedWeight: pe.suggestedWeight > 0 ? Math.max(1, Math.round(pe.suggestedWeight * 0.8 * 2)/2) : 0
      }))
    });
  }
  function weeklyMuscleSets(){
    const cutoff = Date.now() - 7*86400000;
    const totals = {};
    VOL_GROUPS.forEach(g => totals[g.id]=0);
    state.history.forEach(h => {
      if (new Date(h.date).getTime() < cutoff) return;
      const ex = EX_MAP[h.exerciseId];
      if (!ex) return;
      const n = h.sets.filter(s=>s.done).length;
      if (!n) return;
      VOL_GROUPS.forEach(g => {
        if (ex.primaryMuscles.some(m=>g.muscles.includes(m))) totals[g.id] += n;
        else if (ex.secondaryMuscles.some(m=>g.muscles.includes(m))) totals[g.id] += n * 0.5;
      });
    });
    return VOL_GROUPS.map(g => ({id:g.id, label:g.label, sets:Math.round(totals[g.id]*10)/10}));
  }

  let state = loadState();
  let view = state.profile && state.plan ? 'plan' : 'quiz';
  let quizStep = state.profile ? 1 : 0;
  let isRetake = false;
  let quizDraft = state.profile ? Object.assign({injurySeverity:'leve', startDate:state.startDate||todayIso()}, JSON.parse(JSON.stringify(state.profile))) : {
    level:null, goal:null, sessionMinutes:null, focusZone:null, injuries:[], injurySeverity:'leve', otherInjuryNote:'', omitRopeForOther:true, wheelExperience:null, startDate:todayIso()
  };
  let selectedDay = 1;
  let workoutState = null; // { dayNumber, stepIndex, tab, moveIdx, setsBySlot, restOpen, restSec, skippedSlotIds, deloadSession }
  let swapCtx = null; // { dayNumber, slotId, exerciseId }
  let progressExId = null;
  let progressMetric = 'weight';
  let toastMsg = null;
  let toastTimer = null;
  let activeTimer = null;
  let timerInterval = null;
  let flowTimer = null; // { id, elapsed, total, running, finished, lastIdx, lastHalf }
  let flowInterval = null;
  let musicOpen = false, musicPlaying = false, musicTrack = 'auto', musicVol = 0.35;
  let musicCtx = null, musicGain = null, musicNoise = null, musicInt = null, musicNext = 0, musicStep = 0, musicActiveTrack = 'chill';
  let guidedModal = null; // 'warmup' | 'stretches' | null
  let confirmResetWeek = false;
  let confirmClearAll = false;
  let demoExId = null;
  let demoPhase = 0.5;
  let demoPlaying = true;
  let demoRaf = null;
  let demoStart = null;

  function loadState(){
    let st = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) st = JSON.parse(raw);
      else if (SEED_STATE && SEED_STATE.profile) st = JSON.parse(JSON.stringify(SEED_STATE));
    } catch {}
    if (!st) {
      st = {
        profile:null, plan:null, startDate:todayIso(),
        weekly:{completedDays:[], completedWeeks:0, lastResetAt:new Date().toISOString()},
        history:[], draft:null, deloadMode:false, readiness:null,
        settings:{soundEnabled:true, vibrationEnabled:true}
      };
    }
    if (!isValidIso(st.startDate)) st.startDate = todayIso();
    if (typeof st.deloadMode !== 'boolean') st.deloadMode = false;
    if (st.readiness === undefined) st.readiness = null;
    if (st.profile && !st.profile.injurySeverity) st.profile.injurySeverity = 'leve';
    if (st.plan && Array.isArray(st.plan.days)) {
      st.plan.days = st.plan.days.map(d => ensureGuidedDay(d, st.profile));
    }
    return st;
  }
  function saveState(){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }
  function notify(msg){
    toastMsg = msg;
    clearTimeout(toastTimer);
    render();
    toastTimer = setTimeout(()=>{ toastMsg = null; render(); }, 3200);
  }
  function softChime(isSide){
    try {
      if (state.settings.soundEnabled) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ctx = new AC(), now = ctx.currentTime;
          (isSide?[740]:[523.25,783.99]).forEach((f,i)=>{
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type='sine'; o.frequency.setValueAtTime(f, now+i*.1);
            g.gain.setValueAtTime(.001, now+i*.1);
            g.gain.exponentialRampToValueAtTime(.14, now+i*.1+.015);
            g.gain.exponentialRampToValueAtTime(.001, now+i*.1+.18);
            o.connect(g); g.connect(ctx.destination);
            o.start(now+i*.1); o.stop(now+i*.1+.2);
          });
        }
      }
      if (state.settings.vibrationEnabled && navigator.vibrate) navigator.vibrate(isSide?[80]:[90,50,110]);
    } catch {}
  }
  function makeGuidedMove(k, dur){
    const t = GUIDED_LIB[k] || GUIDED_LIB.breathing_rest;
    return {name:t.name, durationSec:dur, cue:t.cue, demoId:t.demoId, steps:t.steps, breathingCue:t.breathingCue, tip:t.tip, isPerSide:!!t.isPerSide};
  }
  function buildWarmupMoves(dn, p){
    const dur = p && p.sessionMinutes===60 ? 70 : 60;
    const sh = p && (p.injuries||[]).includes('hombros');
    const kn = p && (p.injuries||[]).includes('rodillas');
    if (dn===1||dn===3||dn===4) {
      return [makeGuidedMove('march',dur), makeGuidedMove(sh?'scapula_circles':'shoulder_circles',dur), makeGuidedMove('thoracic_open',dur), makeGuidedMove('wrist_circles',dur), makeGuidedMove('hip_hinge',dur), makeGuidedMove('core_breath',dur)];
    }
    return [makeGuidedMove('march',dur), makeGuidedMove('leg_swing',dur), makeGuidedMove('hip_hinge',dur), makeGuidedMove(kn?'glute_bridge_soft':'bw_squat',dur), makeGuidedMove('hip_circles',dur), makeGuidedMove('ankle_raise',dur)];
  }
  function buildStretchMoves(dn, p){
    const dur = p && p.sessionMinutes===60 ? 70 : 60;
    const kn = p && (p.injuries||[]).includes('rodillas');
    if (dn===1) return [makeGuidedMove('chest_wall_stretch',dur), makeGuidedMove('triceps_stretch',dur), makeGuidedMove('cross_shoulder_stretch',dur), makeGuidedMove('forearm_stretch',dur), makeGuidedMove('side_bend_stretch',dur), makeGuidedMove('breathing_rest',dur)];
    if (dn===2) return [makeGuidedMove('glute_lying_stretch',dur), makeGuidedMove('hamstring_lying_stretch',dur), makeGuidedMove(kn?'hip_flexor_stretch':'quad_stretch',dur), makeGuidedMove(kn?'supine_twist':'hip_flexor_stretch',dur), makeGuidedMove('calf_wall_stretch',dur), makeGuidedMove('breathing_rest',dur)];
    if (dn===3) return [makeGuidedMove('child_pose',dur), makeGuidedMove('cat_cow',dur), makeGuidedMove('biceps_stretch',dur), makeGuidedMove('supine_twist',dur), makeGuidedMove('neck_stretch',dur), makeGuidedMove('breathing_rest',dur)];
    if (dn===4) return [makeGuidedMove('cross_shoulder_stretch',dur), makeGuidedMove('chest_wall_stretch',dur), makeGuidedMove('sphinx_stretch',dur), makeGuidedMove('side_bend_stretch',dur), makeGuidedMove('neck_stretch',dur), makeGuidedMove('breathing_rest',dur)];
    return [makeGuidedMove('wall_full_stretch',dur), makeGuidedMove('glute_lying_stretch',dur), makeGuidedMove('hamstring_lying_stretch',dur), makeGuidedMove('chest_wall_stretch',dur), makeGuidedMove('supine_twist',dur), makeGuidedMove('breathing_rest',dur)];
  }
  function ensureGuidedDay(d, p){
    const wt = (d.warmup||[]).reduce((s,x)=>s+x.durationSec,0);
    const st = (d.stretches||[]).reduce((s,x)=>s+x.durationSec,0);
    const wOk = wt>=360 && (d.warmup||[]).every(x=>x.steps && x.steps.length && x.demoId);
    const sOk = st>=360 && (d.stretches||[]).every(x=>x.steps && x.steps.length && x.demoId);
    return Object.assign({}, d, {
      warmup: wOk ? d.warmup : buildWarmupMoves(d.dayNumber, p),
      stretches: sOk ? d.stretches : buildStretchMoves(d.dayNumber, p)
    });
  }
  function chime(){
    try {
      if (state.settings.soundEnabled) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          const now = ctx.currentTime;
          [660,880,1046.5].forEach((f,i)=>{
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type='triangle'; o.frequency.setValueAtTime(f, now+i*.14);
            g.gain.setValueAtTime(.001, now+i*.14);
            g.gain.exponentialRampToValueAtTime(.18, now+i*.14+.02);
            g.gain.exponentialRampToValueAtTime(.001, now+i*.14+.24);
            o.connect(g); g.connect(ctx.destination);
            o.start(now+i*.14); o.stop(now+i*.14+.25);
          });
        }
      }
      if (state.settings.vibrationEnabled && navigator.vibrate) navigator.vibrate([180,90,220]);
    } catch {}
  }
  function fmt(sec){
    sec = Math.max(0, Math.floor(sec));
    return String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0');
  }
  function esc(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function getEx(id){ return EX_MAP[id] || EXERCISES[0]; }
  function activeInj(p){ return (p.injuries||[]).filter(k => k!=='ninguna' && k!=='otra'); }
  function isSafe(ex, p){
    const act = activeInj(p);
    if (ex.jointLoads.some(j => act.includes(j))) return false;
    if (ex.equipment==='rueda') {
      if (p.wheelExperience==='ninguna') return false;
      if (ex.wheelLevel && WHEEL_RANK[ex.wheelLevel] > WHEEL_RANK[p.wheelExperience]) return false;
    }
    return true;
  }
  function getRx(goal, level, unit){
    if (unit==='seg') {
      const b = level==='principiante'?[25,35]:level==='intermedio'?[35,50]:[45,60];
      return {targetMin:b[0], targetMax:b[1], restSec:goal==='perder_grasa'?35:goal==='fuerza'?60:45};
    }
    if (goal==='fuerza') return {targetMin:level==='principiante'?8:6, targetMax:10, restSec:level==='avanzado'?90:75};
    if (goal==='perder_grasa') return {targetMin:12, targetMax:16, restSec:level==='avanzado'?35:45};
    return {targetMin:10, targetMax:14, restSec:level==='avanzado'?50:60};
  }
  function calcW(ex, level, goal){
    if (!ex.isWeighted) return 0;
    let w = ex.baseWeight[level] + (goal==='fuerza'?1:goal==='perder_grasa'?-1:0);
    return Math.min(10, Math.max(0, Math.round(w*2)/2));
  }
  function pickGroup(group, pref, p, used){
    const r = LEVEL_RANK[p.level];
    const pp = pref.map(id=>EX_MAP[id]).filter(e=>e && !used.has(e.id) && isSafe(e,p) && LEVEL_RANK[e.minLevel]<=r);
    if (pp.length) return pp[0];
    const gp = EXERCISES.filter(e=>e.swapGroup===group && !used.has(e.id) && isSafe(e,p)).sort((a,b)=>Math.abs(LEVEL_RANK[a.minLevel]-r)-Math.abs(LEVEL_RANK[b.minLevel]-r));
    if (gp.length) return gp[0];
    const tpl = EXERCISES.find(e=>e.swapGroup===group);
    if (!tpl) return null;
    return EXERCISES.find(e=>!used.has(e.id) && isSafe(e,p) && e.primaryMuscles.some(m=>tpl.primaryMuscles.includes(m))) || null;
  }
  function estSec(pe){
    const ws = pe.unit==='seg'?Math.round((pe.targetMin+pe.targetMax)/2):36;
    return pe.sets*ws + Math.max(0,pe.sets-1)*pe.restSec + 25;
  }
  const DAY_META = {
    1:{title:'Pecho y tríceps',focus:'Empuje superior',slots:[
      {g:'pecho_press',p:['floor_press','floor_press_neutral','squeeze_press_floor'],z:'pecho'},
      {g:'pecho_empuje',p:['pushup_standard','pushup_neutral_db','pushup_knees','pushup_wall'],z:'pecho'},
      {g:'triceps_ext',p:['floor_skull_crusher','tate_press_floor','overhead_triceps_ext'],z:'brazos'},
      {g:'pecho_apertura',p:['floor_fly','svend_press_standing'],z:'pecho',opt:true},
      {g:'triceps_empuje',p:['close_grip_floor_press','triceps_wall_push'],z:'brazos',opt:true}
    ]},
    2:{title:'Piernas y glúteos',focus:'Tren inferior + abdomen moderado',slots:[
      {g:'pierna_sentadilla',p:['goblet_squat','dual_db_squat','wall_sit'],z:'piernas_gluteos'},
      {g:'pierna_empuje_cadera',p:['glute_bridge_db','single_leg_glute_bridge','frog_pump'],z:'piernas_gluteos'},
      {g:'pierna_bisagra',p:['romanian_deadlift','hamstring_walkout','glute_bridge_march'],z:'piernas_gluteos'},
      {g:'abs_antiext',p:['dead_bug','plank_forearm'],z:'abdomen',core:true},
      {g:'pierna_zancada',p:['reverse_lunge','split_squat_static'],z:'piernas_gluteos',opt:true},
      {g:'pierna_gemelo',p:['calf_raise_db','calf_raise_single'],z:'piernas_gluteos',opt:true},
      {g:'abs_oblicuos',p:['heel_touches','suitcase_carry_march'],z:'abdomen',core:true,opt:true}
    ]},
    3:{title:'Espalda y bíceps',focus:'Tracción superior',slots:[
      {g:'espalda_remo',p:['bent_over_row','one_arm_row_supported','prone_ytw_back'],z:'espalda'},
      {g:'espalda_pullover',p:['floor_pullover','wall_scapula_slide'],z:'espalda'},
      {g:'biceps_curl',p:['biceps_curl_supino','biceps_curl_alterno','biceps_hammer_curl'],z:'brazos'},
      {g:'espalda_remo_alto',p:['reverse_grip_row','floor_prone_pull'],z:'espalda',opt:true},
      {g:'biceps_martillo',p:['biceps_hammer_curl','biceps_cross_body_hammer'],z:'brazos',opt:true}
    ]},
    4:{title:'Hombros y abdomen',focus:'Estabilidad, deltoides y core',slots:[
      {g:'hombro_press',p:['shoulder_press_standing','shoulder_press_seated_floor','wall_angel_mobility'],z:'hombros'},
      {g:'hombro_lateral',p:['lateral_raise','front_raise_neutral','shrugs_db'],z:'hombros'},
      {g:'abs_rueda',p:['ab_wheel_full','ab_wheel_partial','dead_bug'],z:'abdomen'},
      {g:'hombro_posterior',p:['rear_delt_fly','band_free_face_pull_floor'],z:'hombros',opt:true},
      {g:'abs_flexion',p:['reverse_crunch','crunch_controlled'],z:'abdomen',opt:true},
      {g:'abs_oblicuos',p:['side_plank_knee','suitcase_carry_march','heel_touches'],z:'abdomen',opt:true}
    ]},
    5:{title:'Cuerpo completo',focus:'Repaso global + abdomen moderado',slots:[
      {g:'pierna_sentadilla',p:['goblet_squat','glute_bridge_db'],z:'piernas_gluteos'},
      {g:'pecho_press',p:['floor_press_neutral','squeeze_press_floor','pushup_standard'],z:'pecho'},
      {g:'espalda_remo',p:['one_arm_row_supported','bent_over_row','prone_ytw_back'],z:'espalda'},
      {g:'abs_antiext',p:['dead_bug','hollow_hold','plank_forearm'],z:'abdomen',core:true},
      {g:'hombro_lateral',p:['lateral_raise','shrugs_db','band_free_face_pull_floor'],z:'hombros',opt:true},
      {g:'pierna_empuje_cadera',p:['frog_pump','glute_bridge_db'],z:'piernas_gluteos',opt:true},
      {g:'biceps_martillo',p:['biceps_cross_body_hammer','biceps_hammer_curl'],z:'brazos',opt:true}
    ]}
  };
  function generatePlan(p){
    const notes = [];
    const anyInj = p.injuries.some(k=>k!=='ninguna');
    if (anyInj) {
      const names = p.injuries.filter(k=>k!=='ninguna').map(k=>k==='otra'&&p.otherInjuryNote?'otra ('+p.otherInjuryNote+')':(INJURY_LABELS[k]||k)).join(', ');
      const sevNote = p.injurySeverity==='aguda'
        ? 'Marcaste dolor agudo: prioriza consultar a un profesional de la salud o fisioterapeuta antes de entrenar y suspende cualquier gesto que duela.'
        : 'Si la molestia aumenta durante la sesión, omite ese ejercicio y consulta a un profesional.';
      notes.push('Se filtraron ejercicios que cargan ' + names + '. ' + sevNote);
    }
    if (p.wheelExperience==='ninguna') notes.push('Sin experiencia con rueda abdominal: la reemplazamos por ejercicios seguros de estabilidad de core.');
    if (p.wheelExperience==='algo') notes.push('La rueda abdominal está configurada con recorrido parcial controlado desde rodillas.');
    const days = [1,2,3,4,5].map(dn=>{
      const m = DAY_META[dn];
      const warmup = buildWarmupMoves(dn, p);
      const stretches = buildStretchMoves(dn, p);
      const hasRopeRule = dn===1||dn===3||dn===5;
      let ropeMin = 0, ropeReason = null;
      if (hasRopeRule) {
        const blk = p.injuries.filter(k=>ROPE_BLOCK.includes(k));
        if (blk.length) {
          ropeReason = 'Cuerda omitida para cuidar tus ' + blk.map(k=>INJURY_LABELS[k]||k).join(', ') + '. Consulta a un profesional antes de retomar saltos.';
        } else if (p.injuries.includes('otra') && p.omitRopeForOther) {
          ropeReason = 'Cuerda omitida según tu otra molestia. Consulta a un profesional para evaluar impacto.';
        } else {
          ropeMin = 10;
        }
      }
      const fixedSec = warmup.reduce((s,x)=>s+x.durationSec,0) + stretches.reduce((s,x)=>s+x.durationSec,0) + ropeMin*60;
      const avail = Math.max(480, p.sessionMinutes*60 - fixedSec);
      const baseSets = p.sessionMinutes===30?(p.level==='principiante'?2:3):p.sessionMinutes===45?3:(p.level==='principiante'?3:4);
      const req = m.slots.filter(s=>!s.opt);
      const opt = m.slots.filter(s=>s.opt).sort((a,b)=>(p.focusZone===b.z?1:0)-(p.focusZone===a.z?1:0));
      const used = new Set(); const list = []; let runSec = 0;
      for (const s of [...req, ...opt]) {
        const g = (s.g==='abs_rueda' && p.wheelExperience==='ninguna') ? 'abs_antiext' : s.g;
        const ex = pickGroup(g, s.p, p, used); if (!ex) continue;
        const rx = getRx(p.goal, p.level, ex.unit);
        const pri = p.focusZone!=='ninguna' && s.z===p.focusZone;
        let sets = s.core ? (p.sessionMinutes===60?3:2) : (pri && baseSets<4 && p.sessionMinutes>=45 ? baseSets+1 : baseSets);
        const off = ex.unit==='reps'?(ex.repOffset||0):0;
        const pe = {slotId:'d'+dn+'_'+ex.id+'_'+list.length,exerciseId:ex.id,sets,targetMin:rx.targetMin+off,targetMax:rx.targetMax+off,unit:ex.unit,restSec:s.core?Math.min(45,rx.restSec):rx.restSec,suggestedWeight:calcW(ex,p.level,p.goal),tempo:ex.defaultTempo||'2-1-2',isPriority:pri,isCoreBonus:!!s.core};
        const maxC = p.sessionMinutes===30?4:p.sessionMinutes===45?6:7;
        const es = estSec(pe);
        if (list.length>=3 && (list.length>=maxC || runSec+es>avail+90)) {
          if (s.opt) continue;
          if (pe.sets>2) pe.sets=2;
        }
        if (list.length>=maxC && s.opt) continue;
        used.add(ex.id); list.push(pe); runSec += estSec(pe);
      }
      return {dayNumber:dn,title:m.title,focusLabel:m.focus,hasRopeRule,ropeMinutes:ropeMin,ropeOmittedReason:ropeReason,warmup,exercises:list,stretches,estimatedMinutes:Math.max(p.sessionMinutes-5,Math.min(p.sessionMinutes+4,Math.round((fixedSec+runSec)/60)))};
    });
    return {createdAt:new Date().toISOString(),safetyNotes:notes,days};
  }
  function lastLog(exId){
    for (let i=state.history.length-1;i>=0;i--) if (state.history[i].exerciseId===exId) return state.history[i];
    return null;
  }
  function adviceFor(ex, planned, profile){
    const last = lastLog(ex.id);
    if (!last || !last.sets.length) return {h:'Primera referencia', d: ex.isWeighted?('Arranca con '+planned.suggestedWeight+' kg c/u buscando '+planned.targetMin+'–'+planned.targetMax+' reps.'):('Busca '+planned.targetMin+'–'+planned.targetMax+(ex.unit==='seg'?' seg':' reps')+' con control.'), swapId:null};
    const done = last.sets.filter(s=>s.done);
    const allHit = done.length>=planned.sets && done.every(s=>s.reps>=planned.targetMax);
    const hasFailure = done.some(s=>s.rir==='failure');
    const allEasy = done.length>=planned.sets && done.every(s=>s.rir==='easy');
    if (allHit && hasFailure) {
      return {h:ex.isWeighted?'Consolida '+last.maxWeight+' kg':'Consolida esta carga', d:'Llegaste al fallo en la última sesión. Repite el peso buscando dejar 1–2 reps en recámara.', swapId:null};
    }
    if (allHit) {
      if (ex.isWeighted && last.maxWeight<10) {
        const step = allEasy ? (last.maxWeight<5?1:1.5) : (last.maxWeight<5?0.5:1);
        const nw = Math.min(10, Math.round((last.maxWeight + step)*2)/2);
        return {h:'Sube a '+nw+' kg', d:'Completaste el tope de '+planned.targetMax+' reps con margen'+(allEasy?' (sobrado)':'')+'.', swapId:null};
      }
      if (ex.progressionToId && EX_MAP[ex.progressionToId]) {
        const nextEx = EX_MAP[ex.progressionToId];
        if (!profile || isSafe(nextEx, profile)) {
          return {h:'Tope alcanzado · Sube variante', d:'Prueba '+nextEx.name+' para seguir progresando más allá de 10 kg.', swapId:nextEx.id};
        }
      }
      return {h:ex.isWeighted&&last.maxWeight>=10?'Tope de 10 kg alcanzado':'Sube dificultad', d:'Añade 2 repeticiones o frena la bajada a 4 segundos.', swapId:null};
    }
    return {h:ex.isWeighted?'Mantén '+last.maxWeight+' kg':'Mantén el enfoque', d:'Intenta sumar 1–2 '+(ex.unit==='seg'?'seg':'reps')+' dejando 1–2 reps en recámara.', swapId:null};
  }
  function muscleSvg(primary, secondary, h){
    const c = (id)=> primary.includes(id)?'#B8F02E':secondary.includes(id)?'#5D7920':'#262C34';
    return '<div style="display:flex;justify-content:center;gap:24px;padding:4px 0">'
      +'<div style="text-align:center"><svg viewBox="0 0 110 220" height="'+(h||144)+'"><ellipse cx="55" cy="18" rx="11" ry="13" fill="#20252C"/><ellipse cx="32" cy="49" rx="9" ry="11" fill="'+c('hombros')+'"/><ellipse cx="78" cy="49" rx="9" ry="11" fill="'+c('hombros')+'"/><path d="M38 42 Q55 39 72 42 L70 66 Q55 69 40 66 Z" fill="'+c('pecho')+'"/><rect x="20" y="59" width="11" height="27" rx="5" fill="'+c('biceps')+'"/><rect x="79" y="59" width="11" height="27" rx="5" fill="'+c('biceps')+'"/><rect x="16" y="87" width="9" height="29" rx="4.5" fill="'+c('antebrazos')+'"/><rect x="85" y="87" width="9" height="29" rx="4.5" fill="'+c('antebrazos')+'"/><rect x="44" y="68" width="22" height="39" rx="5" fill="'+c('abdomen')+'"/><path d="M36 67 L43 68 L43 105 L37 100 Z" fill="'+c('oblicuos')+'"/><path d="M74 67 L67 68 L67 105 L73 100 Z" fill="'+c('oblicuos')+'"/><path d="M38 119 L53 121 L50 165 L39 164 Z" fill="'+c('cuadriceps')+'"/><path d="M72 119 L57 121 L60 165 L71 164 Z" fill="'+c('cuadriceps')+'"/><path d="M39 174 L50 174 L48 209 L40 209 Z" fill="'+c('pantorrillas')+'"/><path d="M60 174 L71 174 L70 209 L62 209 Z" fill="'+c('pantorrillas')+'"/></svg><div class="tiny">Frente</div></div>'
      +'<div style="text-align:center"><svg viewBox="0 0 110 220" height="'+(h||144)+'"><ellipse cx="55" cy="18" rx="11" ry="13" fill="#20252C"/><path d="M44 31 L66 31 L74 44 L55 52 L36 44 Z" fill="'+c('trapecio')+'"/><ellipse cx="32" cy="49" rx="9" ry="11" fill="'+c('deltoides_post')+'"/><ellipse cx="78" cy="49" rx="9" ry="11" fill="'+c('deltoides_post')+'"/><path d="M36 46 L55 53 L74 46 L68 88 L42 88 Z" fill="'+c('espalda')+'"/><rect x="43" y="88" width="24" height="19" rx="4" fill="'+c('espalda_baja')+'"/><rect x="20" y="59" width="11" height="27" rx="5" fill="'+c('triceps')+'"/><rect x="79" y="59" width="11" height="27" rx="5" fill="'+c('triceps')+'"/><path d="M37 107 Q46 105 55 109 L54 128 Q43 132 37 123 Z" fill="'+c('gluteos')+'"/><path d="M73 107 Q64 105 55 109 L56 128 Q67 132 73 123 Z" fill="'+c('gluteos')+'"/><path d="M38 127 L53 129 L51 165 L39 164 Z" fill="'+c('isquios')+'"/><path d="M72 127 L57 129 L59 165 L71 164 Z" fill="'+c('isquios')+'"/><path d="M38 172 L51 172 L48 209 L40 209 Z" fill="'+c('pantorrillas')+'"/><path d="M59 172 L72 172 L70 209 L62 209 Z" fill="'+c('pantorrillas')+'"/></svg><div class="tiny">Espalda</div></div>'
      +'</div><div class="tiny" style="text-align:center;margin-top:6px"><span style="color:#B8F02E">■</span> '+primary.map(m=>MUSCLE_LABELS[m]||m).join(', ')+(secondary.length?' · <span style="color:#7C9F32">■</span> '+secondary.map(m=>MUSCLE_LABELS[m]||m).join(', '):'')+'</div>';
  }
  function chartSvg(logs, isW, metric){
    if (!logs.length) return '<p class="muted" style="text-align:center;padding:24px 0">Aún no hay registros para este ejercicio.</p>';
    const m = isW ? metric : 'reps';
    const pts = logs.slice(-12).map(l=>({v:m==='weight'?l.maxWeight:m==='volume'?l.totalVolume:l.totalReps, d:l.date.slice(5,10)}));
    const W=340,H=150,pl=34,pr=14,pt=16,pb=28,pw=W-pl-pr,ph=H-pt-pb;
    const mx=Math.max(...pts.map(p=>p.v),1), mn=Math.min(...pts.map(p=>p.v));
    const lo=mn===mx?Math.max(0,mn-2):Math.max(0,Math.floor(mn*.85));
    const hi=mx===lo?lo+2:Math.ceil(mx*1.12);
    const coords = pts.map((p,i)=>({x:pts.length===1?pl+pw/2:pl+(i/(pts.length-1))*pw,y:pt+ph-((p.v-lo)/(hi-lo))*ph,d:p.d}));
    const poly = coords.map(c=>c.x.toFixed(1)+','+c.y.toFixed(1)).join(' ');
    return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto">'
      +'<line x1="'+pl+'" y1="'+(pt+ph)+'" x2="'+(W-pr)+'" y2="'+(pt+ph)+'" stroke="#2A3038"/>'
      +'<text x="'+(pl-6)+'" y="'+(pt+4)+'" text-anchor="end" fill="#9AA3AE" font-size="10">'+hi+'</text>'
      +'<text x="'+(pl-6)+'" y="'+(pt+ph+4)+'" text-anchor="end" fill="#9AA3AE" font-size="10">'+lo+'</text>'
      +(coords.length>1?'<polyline fill="none" stroke="#B8F02E" stroke-width="2.5" stroke-linejoin="round" points="'+poly+'"/>':'')
      +coords.map((c,i)=>'<circle cx="'+c.x+'" cy="'+c.y+'" r="'+(i===coords.length-1?5:3.5)+'" fill="'+(i===coords.length-1?'#B8F02E':'#16191D')+'" stroke="#B8F02E" stroke-width="2"/>').join('')
      +'</svg>';
  }
  function stopTimer(){ clearInterval(timerInterval); timerInterval=null; }
  function stopFlow(){ clearInterval(flowInterval); flowInterval=null; }
  function resolveMusic(track, kind){ if(track!=='auto') return track; if(kind==='warmup') return 'chill'; if(kind==='stretch') return 'calma'; return 'fuerza'; }
  function ensureMusicCtx(){
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    if(!musicCtx){
      musicCtx = new AC();
      const comp = musicCtx.createDynamicsCompressor();
      comp.threshold.value=-16; comp.ratio.value=4;
      musicGain = musicCtx.createGain(); musicGain.gain.value=musicVol*0.65;
      musicGain.connect(comp); comp.connect(musicCtx.destination);
      const len=Math.floor(musicCtx.sampleRate*0.5), buf=musicCtx.createBuffer(1,len,musicCtx.sampleRate), dt=buf.getChannelData(0);
      for(let i=0;i<len;i++) dt[i]=Math.random()*2-1;
      musicNoise=buf;
    }
    if(musicCtx.state==='suspended') musicCtx.resume().catch(()=>{});
    return musicCtx;
  }
  function mKick(t,pk,sHz,eHz,dur){ const o=musicCtx.createOscillator(), g=musicCtx.createGain(); o.type='sine'; o.frequency.setValueAtTime(sHz,t); o.frequency.exponentialRampToValueAtTime(eHz,t+dur*0.7); g.gain.setValueAtTime(0.001,t); g.gain.linearRampToValueAtTime(pk,t+0.005); g.gain.exponentialRampToValueAtTime(0.001,t+dur); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t+dur+0.02); }
  function mHat(t,pk,hz,dur){ if(!musicNoise) return; const s=musicCtx.createBufferSource(); s.buffer=musicNoise; const hp=musicCtx.createBiquadFilter(); hp.type='highpass'; hp.frequency.setValueAtTime(hz,t); const g=musicCtx.createGain(); g.gain.setValueAtTime(pk,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur); s.connect(hp); hp.connect(g); g.connect(musicGain); s.start(t); s.stop(t+dur+0.02); }
  function mBass(t,f,dur,pk,cut){ const o=musicCtx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f,t); const lp=musicCtx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(cut,t); lp.frequency.exponentialRampToValueAtTime(140,t+dur); const g=musicCtx.createGain(); g.gain.setValueAtTime(0.001,t); g.gain.linearRampToValueAtTime(pk,t+0.015); g.gain.exponentialRampToValueAtTime(0.001,t+dur); o.connect(lp); lp.connect(g); g.connect(musicGain); o.start(t); o.stop(t+dur+0.03); }
  function mPad(t,fs,dur,pk,cut){ const lp=musicCtx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(cut,t); const g=musicCtx.createGain(); g.gain.setValueAtTime(0.001,t); g.gain.linearRampToValueAtTime(pk/fs.length,t+(dur>1?0.35:0.02)); g.gain.exponentialRampToValueAtTime(0.001,t+dur); lp.connect(g); g.connect(musicGain); fs.forEach((f,i)=>{ const o=musicCtx.createOscillator(); o.type=i%2?'sine':'triangle'; o.frequency.setValueAtTime(f,t); o.connect(lp); o.start(t); o.stop(t+dur+0.05); }); }
  function mStep(st,t){
    const bar=Math.floor(st/16), ib=st%16;
    if(musicActiveTrack==='chill'){
      const ch=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392],[164.8,196,246.9,329.6]][bar%4];
      if(ib===0){ mPad(t,ch,2.3,0.13,850); mKick(t,0.28,95,42,0.18); }
      else if(ib===8) mKick(t,0.22,95,42,0.16);
      if(ib%2===0) mHat(t,0.03,5200,0.03);
      if(ib===0||ib===6||ib===10) mBass(t,ch[0]/2,0.4,0.16,360);
    } else if(musicActiveTrack==='fuerza'){
      const ch=[[146.8,174.6,220],[116.5,146.8,174.6],[174.6,220,261.6],[130.8,164.8,196]][bar%4];
      const br=[73.42,58.27,87.31,65.41][bar%4];
      if(ib%4===0) mKick(t,0.46,155,44,0.16);
      if(ib===4||ib===12) mHat(t,0.16,1800,0.09);
      if(ib%4===2) mHat(t,0.08,6800,0.06);
      if([2,3,6,8,10,14].includes(ib)) mBass(t,ib===14?br*1.19:ib===10?br*1.5:br,0.16,0.22,580);
      if(ib===0||ib===6||ib===12) mPad(t,ch,0.22,0.09,1300);
    } else {
      const ch=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,261.6,293.7,392]][bar%4];
      if(ib===0) mPad(t,ch,3.6,0.14,620);
      if(ib===8){ const o=musicCtx.createOscillator(), g=musicCtx.createGain(); o.type='sine'; o.frequency.setValueAtTime([523.3,659.3,587.3,784][bar%4],t); g.gain.setValueAtTime(0.001,t); g.gain.linearRampToValueAtTime(0.06,t+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+1.4); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t+1.45); }
    }
  }
  function startMusic(kind){
    const ctx=ensureMusicCtx(); if(!ctx) return;
    musicActiveTrack=resolveMusic(musicTrack,kind);
    if(musicPlaying) return;
    musicPlaying=true; musicStep=0; musicNext=ctx.currentTime+0.05;
    clearInterval(musicInt);
    musicInt=setInterval(()=>{
      if(!musicPlaying||!musicCtx) return;
      while(musicNext<musicCtx.currentTime+0.14){
        mStep(musicStep,musicNext);
        const bpm=musicActiveTrack==='chill'?100:musicActiveTrack==='fuerza'?122:68;
        musicNext+=60/bpm/4; musicStep=(musicStep+1)%64;
      }
    },30);
  }
  function stopMusic(){ musicPlaying=false; clearInterval(musicInt); musicInt=null; }
  function syncMusicPhase(kind){ musicActiveTrack=resolveMusic(musicTrack,kind); if(musicGain&&musicCtx) musicGain.gain.setTargetAtTime(musicVol*0.65,musicCtx.currentTime,0.04); }
  const GUIDED_REST_SEC = 10;
  const EQUIP_LBL = {mancuernas:'Mancuernas', peso_corporal:'Peso corporal', rueda:'Rueda abdominal', pared:'Pared'};
  function gearNote(prevEx, prevW, nextEx, nextW){
    if (!nextEx) return null;
    if (!prevEx) {
      if (nextEx.equipment==='peso_corporal') return null;
      return {label:'Prepara tu implemento', detail:nextEx.equipment==='mancuernas'?'Mancuernas ('+nextW+' kg c/u)':(EQUIP_LBL[nextEx.equipment]||nextEx.equipment)};
    }
    if (prevEx.equipment!==nextEx.equipment) {
      return {label:'Cambio de implemento', detail:(EQUIP_LBL[prevEx.equipment]||prevEx.equipment)+' → '+(EQUIP_LBL[nextEx.equipment]||nextEx.equipment)+(nextEx.equipment==='mancuernas'?' ('+nextW+' kg c/u)':'')};
    }
    if (nextEx.equipment==='mancuernas' && prevW!==null && Math.abs(prevW-nextW)>=0.5) {
      return {label:'Ajusta el peso', detail:prevW+' kg → '+nextW+' kg c/u'};
    }
    return null;
  }
  function guidedOffsets(moves, withPrep){
    const segs=[], starts=[]; let acc=0, workAcc=0;
    if (withPrep && moves.length) {
      segs.push({kind:'prep', nextMoveIdx:0, start:0, duration:GUIDED_REST_SEC});
      acc+=GUIDED_REST_SEC;
    }
    moves.forEach((m,i)=>{
      starts.push(acc);
      segs.push({kind:'work', moveIdx:i, start:acc, duration:m.durationSec});
      acc+=m.durationSec; workAcc+=m.durationSec;
      if (i<moves.length-1) {
        segs.push({kind:'rest', nextMoveIdx:i+1, start:acc, duration:GUIDED_REST_SEC});
        acc+=GUIDED_REST_SEC;
      }
    });
    return {total:acc, workTotal:workAcc, segs, starts};
  }
  function findGuidedSegIdx(segs, el){
    for (let i=segs.length-1;i>=0;i--) { if (el >= segs[i].start) return i; }
    return 0;
  }
  function guidedSvg(pattern, p){
    const L=(x1,y1,x2,y2,c,w)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||'#D4DCE4')+'" stroke-width="'+(w||8)+'" stroke-linecap="round"/>';
    const F=L(16,148,264,148,'#272D36',3);
    const sway=Math.sin(p*Math.PI*2);
    if(pattern==='march'){ const l=Math.max(0,sway)*22, r=Math.max(0,-sway)*22; return F+L(138,100,128,142-l,l>4?'#B8F02E':'#6A7480',8.5)+L(142,100,154,142-r,r>4?'#B8F02E':'#6A7480',8.5)+L(140,100,140,60,'#D4DCE4',11)+'<circle cx="140" cy="44" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='shoulder_circles'||pattern==='scapula_circles'){ const a=p*Math.PI*2, rad=pattern==='scapula_circles'?7:16, dx=Math.cos(a)*rad, dy=Math.sin(a)*rad; return F+L(130,104,126,142,'#6A7480',8)+L(150,104,154,142,'#6A7480',8)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="140" cy="42" r="10" fill="#D4DCE4"/>'+L(118,66,104+dx,98+dy,'#B8F02E',6.5)+L(162,66,176-dx,98+dy,'#B8F02E',6.5); }
    if(pattern==='thoracic_open'){ const sp=lerp(6,46,p); return F+L(130,104,126,142,'#6A7480',8)+L(150,104,154,142,'#6A7480',8)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="140" cy="42" r="10" fill="#D4DCE4"/>'+L(122,68,128-sp,lerp(78,62,p),'#B8F02E',6.5)+L(158,68,152+sp,lerp(78,62,p),'#B8F02E',6.5); }
    if(pattern==='wrist_circles'||pattern==='forearm_stretch'){ const t=lerp(-18,18,p); return F+L(140,104,140,142,'#6A7480',8.5)+L(140,104,140,60,'#D4DCE4',11)+'<circle cx="140" cy="44" r="10" fill="#D4DCE4"/>'+L(140,68,186,78,'#D4DCE4',7)+L(186,78,204,78+t,'#B8F02E',6.5); }
    if(pattern==='hip_hinge'){ const hx=lerp(138,110,p), sx=lerp(140,170,p), sy=lerp(58,82,p); return F+L(136,142,132,118,'#6A7480',8.5)+L(132,118,hx,98,'#B8F02E',9)+L(hx,98,sx,sy,'#B8F02E',11)+'<circle cx="'+(sx+8)+'" cy="'+(sy-10)+'" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='leg_swing'){ const sw=lerp(-22,32,p); return F+L(92,24,92,148,'#272D36',5)+L(136,98,136,142,'#6A7480',8.5)+L(136,98,136+sw,138,'#B8F02E',9)+L(136,98,136,58,'#D4DCE4',11)+'<circle cx="136" cy="42" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='bw_squat'){ const hy=lerp(94,126,p), hx=lerp(134,108,p), sy=lerp(58,84,p); return F+L(136,142,146,118,'#6A7480',8.5)+L(146,118,hx,hy,'#B8F02E',9)+L(hx,hy,135,sy,'#D4DCE4',11)+'<circle cx="139" cy="'+(sy-14)+'" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='glute_bridge_soft'){ const hy=lerp(136,102,p); return F+L(144,hy,186,100,'#B8F02E',9)+L(186,100,204,142,'#6A7480',8)+L(92,135,144,hy,'#B8F02E',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='hip_circles'){ const kx=148+Math.cos(p*Math.PI*2)*16, ky=104+Math.sin(p*Math.PI*2)*10; return F+L(136,98,132,142,'#6A7480',8.5)+L(136,98,kx,ky,'#B8F02E',9)+L(kx,ky,kx+4,ky+26,'#B8F02E',8)+L(136,98,136,58,'#D4DCE4',11)+'<circle cx="136" cy="42" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='ankle_raise'){ const lf=lerp(0,14,p); return F+L(136,142-lf,136,96-lf,'#B8F02E',8.5)+L(136,96-lf,136,56-lf,'#D4DCE4',11)+'<circle cx="136" cy="'+(40-lf)+'" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='chest_wall_stretch'||pattern==='biceps_stretch'){ return F+L(204,24,204,148,'#272D36',5)+L(134,100,128,142,'#6A7480',8.5)+L(134,100,136,58,'#D4DCE4',11)+'<circle cx="136" cy="42" r="10" fill="#D4DCE4"/>'+L(136,64,200,64,'#B8F02E',7); }
    if(pattern==='child_pose'){ const s=lerp(0,10,p); return F+L(76,140,116,122+s,'#6A7480',9)+L(116,122+s,162,130+s,'#B8F02E',11)+'<circle cx="176" cy="'+(126+s)+'" r="9" fill="#D4DCE4"/>'+L(162,132+s,214,140,'#B8F02E',6.5); }
    if(pattern==='cat_cow'){ const ar=lerp(-14,14,p); return F+L(104,104,104,140,'#6A7480',7)+L(172,104,172,140,'#6A7480',8)+'<path d="M 104 104 Q 138 '+(104+ar)+' 172 104" fill="none" stroke="#B8F02E" stroke-width="11" stroke-linecap="round"/><circle cx="88" cy="100" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='glute_lying_stretch'||pattern==='hamstring_lying_stretch'||pattern==='supine_twist'){ const l=lerp(-8,12,p); return F+L(92,135,148,136,'#D4DCE4',11)+'<circle cx="66" cy="131" r="10" fill="#D4DCE4"/>'+L(148,136,182,106,'#6A7480',9)+L(182,106,204,142,'#6A7480',8)+L(148,136,148-l,68,'#B8F02E',9); }
    if(pattern==='calf_wall_stretch'){ const ln=lerp(0,12,p); return F+L(212,24,212,148,'#272D36',5)+L(106,142,140+ln*.4,102,'#B8F02E',9)+L(140+ln*.4,102,170,142,'#6A7480',8)+L(140+ln*.4,102,162+ln,62,'#D4DCE4',11)+'<circle cx="'+(166+ln)+'" cy="46" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='wall_full_stretch'){ const d=lerp(0,12,p); return F+L(218,24,218,148,'#272D36',5)+L(104,142,108,92,'#6A7480',9)+L(108,92,162,94+d,'#B8F02E',11)+L(162,94+d,214,86,'#B8F02E',6.5); }
    if(pattern==='sphinx_stretch'){ const lf=lerp(126,108,p); return F+L(212,140,154,140,'#6A7480',9)+'<path d="M 154 140 Q 124 134 104 '+lf+'" fill="none" stroke="#B8F02E" stroke-width="11" stroke-linecap="round"/><circle cx="96" cy="'+(lf-14)+'" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='side_bend_stretch'){ const ln=lerp(6,24,p); return F+L(130,104,124,142,'#6A7480',8)+L(150,104,156,142,'#6A7480',8)+'<path d="M 140 104 Q '+(140-ln*.4)+' 80 '+(140+ln*.7)+' 56" fill="none" stroke="#B8F02E" stroke-width="11" stroke-linecap="round"/><circle cx="'+(140+ln*.8)+'" cy="40" r="10" fill="#D4DCE4"/>'; }
    if(pattern==='triceps_stretch'||pattern==='cross_shoulder_stretch'||pattern==='neck_stretch'){ const t=lerp(-10,10,p); return F+L(130,104,126,142,'#6A7480',8)+L(150,104,154,142,'#6A7480',8)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="'+(140+(pattern==='neck_stretch'?t:0))+'" cy="42" r="10" fill="#D4DCE4"/>'+L(154,64,pattern==='triceps_stretch'?146:112,pattern==='triceps_stretch'?28:74,'#B8F02E',7); }
    const ex=lerp(0,6,p);
    return F+L(148,136,182,102,'#6A7480',9)+L(182,102,204,142,'#6A7480',8)+L(92,134,148,136,'#D4DCE4',11)+'<ellipse cx="120" cy="'+(128-ex*.5)+'" rx="'+(16+ex)+'" ry="'+(6+ex)+'" fill="#B8F02E" fill-opacity=".28" stroke="#B8F02E" stroke-width="2"/><circle cx="66" cy="131" r="10" fill="#D4DCE4"/>';
  }
  function renderGuidedDetails(m, compact){
    const tpl = (m.demoId && GUIDED_LIB[m.demoId]) || GUIDED_LIB.breathing_rest;
    const steps = m.steps && m.steps.length ? m.steps : tpl.steps;
    const br = m.breathingCue || tpl.breathingCue;
    const tip = m.tip || tpl.tip;
    const side = m.isPerSide !== undefined ? m.isPerSide : !!tpl.isPerSide;
    return '<div style="background:#0E1012;border:1px solid #232830;border-radius:12px;overflow:hidden;position:relative;margin-bottom:10px">'
      +'<svg viewBox="0 0 280 160" style="width:100%;max-height:'+(compact?140:180)+'px;display:block">'+guidedSvg(tpl.pattern, demoPhase)+'</svg>'
      +(side?'<span class="tiny" style="position:absolute;top:6px;right:8px;background:#1C2312;border:1px solid #5D7920;color:var(--ac);padding:2px 6px;border-radius:6px;font-size:10px">Mitad por lado</span>':'')
      +'</div>'
      +'<div class="tiny" style="color:var(--tx);font-weight:700;margin-bottom:4px">Cómo hacerlo</div>'
      +'<ol style="margin:0 0 8px;padding-left:18px;font-size:12px;color:#D7DBE0">'+steps.map(s=>'<li style="margin-bottom:4px">'+esc(s)+'</li>').join('')+'</ol>'
      +'<div class="tiny" style="border-top:1px solid #232830;padding-top:6px">Respiración: '+esc(br)+'</div>'
      +'<div class="tiny" style="margin-top:3px"><b>Clave:</b> '+esc(tip)+'</div>';
  }
  function finishWorkoutSession(){
    if (!workoutState) return;
    const d = effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
    stopTimer(); stopFlow(); activeTimer=null; flowTimer=null;
    const now = new Date().toISOString();
    const skip = workoutState.skippedSlotIds||[];
    d.exercises.forEach(pe=>{
      if (skip.includes(pe.slotId)) return;
      const sets = workoutState.setsBySlot[pe.slotId];
      if (!sets) return;
      const done = sets.filter(s=>s.done);
      if (!done.length) return;
      const ex = getEx(pe.exerciseId);
      state.history.push({
        id: Date.now()+'_'+pe.slotId, date:now, dayNumber:d.dayNumber,
        exerciseId:ex.id, exerciseName:ex.name, unit:pe.unit, isWeighted:ex.isWeighted,
        sets, maxWeight:Math.max(...done.map(s=>s.weight)),
        totalVolume:Math.round(done.reduce((s,x)=>s+x.weight*x.reps,0)),
        totalReps:done.reduce((s,x)=>s+x.reps,0), targetMin:pe.targetMin, targetMax:pe.targetMax
      });
    });
    if (!state.weekly.completedDays.includes(d.dayNumber)) state.weekly.completedDays.push(d.dayNumber);
    saveState(); view='plan'; notify('Día '+d.dayNumber+' completado y guardado.');
  }
  function goToWorkoutStep(idx, autoStartGuided){
    if (!workoutState) return;
    const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
    const steps = buildSteps(d);
    const clamped = Math.max(0, Math.min(steps.length-1, idx));
    stopTimer(); stopFlow(); activeTimer=null; flowTimer=null;
    workoutState.restOpen=false; workoutState.restMode='set_rest'; workoutState.restTarget=null;
    workoutState.stepIndex=clamped; workoutState.tab='reg'; workoutState.moveIdx=0;
    const nextStep = steps[clamped];
    if (autoStartGuided && nextStep && (nextStep.kind==='warmup'||nextStep.kind==='stretch')) {
      const go = guidedOffsets(nextStep.moves, true);
      flowTimer = {id:'flow-'+d.dayNumber+'-'+nextStep.kind, elapsed:0, total:go.total, running:true, finished:false, lastIdx:0, lastHalf:null, withPrep:true, kind:nextStep.kind};
      runFlowTick(nextStep.moves);
    }
    render(); window.scrollTo(0,0);
  }
  function runFlowTick(moves){
    stopFlow();
    if (!flowTimer) return;
    const go = guidedOffsets(moves, !!flowTimer.withPrep);
    flowTimer.running = true;
    flowInterval = setInterval(()=>{
      if (!flowTimer) { stopFlow(); return; }
      flowTimer.elapsed = Math.min(flowTimer.total, flowTimer.elapsed + 1);
      const sIdx = findGuidedSegIdx(go.segs, flowTimer.elapsed);
      const seg = go.segs[sIdx] || go.segs[0];
      const mvIdx = seg.kind==='work' ? seg.moveIdx : seg.nextMoveIdx;
      const mv = moves[mvIdx] || moves[0];
      const segEl = flowTimer.elapsed - seg.start;
      const half = Math.floor(mv.durationSec/2);
      if (flowTimer.elapsed >= flowTimer.total) {
        const doneKind = flowTimer.kind;
        flowTimer.running=false; flowTimer.finished=true; stopFlow(); chime();
        if (workoutState && workoutState.autoFlow) {
          if (doneKind==='warmup') {
            workoutState.restOpen=true; workoutState.restMode='block_transition'; workoutState.restSec=15;
            workoutState.restTarget=workoutState.stepIndex+1; workoutState.restFromEx=null; workoutState.restFromW=null;
            startTimer('rest',15,'Empieza en',true);
          } else if (doneKind==='stretch') {
            setTimeout(()=>{ if(view==='workout'&&workoutState&&workoutState.autoFlow) finishWorkoutSession(); }, 1300);
          }
        }
      } else if (sIdx !== flowTimer.lastIdx) {
        flowTimer.lastIdx=sIdx; flowTimer.lastHalf=null; softChime(false);
      } else if (seg.kind==='work' && mv.isPerSide && segEl===half && flowTimer.lastHalf!==sIdx) {
        flowTimer.lastHalf=sIdx; softChime(true);
      }
      render();
    }, 1000);
  }
  function startTimer(id, sec, label, auto){
    stopTimer();
    activeTimer = {id, remaining:sec, total:sec, running:!!auto, label};
    if (auto) runTick();
  }
  function runTick(){
    stopTimer();
    if (!activeTimer) return;
    activeTimer.running = true;
    timerInterval = setInterval(()=>{
      if (!activeTimer) { stopTimer(); return; }
      activeTimer.remaining--;
      if (activeTimer.remaining <= 0) {
        activeTimer.remaining = 0; activeTimer.running = false; stopTimer(); chime();
        if (activeTimer.id==='rest' && workoutState && workoutState.autoFlow) {
          if (workoutState.restMode==='block_transition' && typeof workoutState.restTarget==='number') {
            const targetIdx = workoutState.restTarget;
            const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
            const targetStep = buildSteps(d)[targetIdx];
            goToWorkoutStep(targetIdx, !!(targetStep && targetStep.kind==='stretch'));
            return;
          }
          workoutState.restOpen=false; activeTimer=null;
        }
      }
      render();
    }, 1000);
  }
  function renderTimerBlock(id, sec, label, stepAdj){
    if (!activeTimer || activeTimer.id !== id) {
      activeTimer = {id, remaining:sec, total:sec, running:false, label};
    }
    const t = activeTimer;
    return '<div style="text-align:center;padding:10px 0">'
      +'<div class="tiny" style="margin-bottom:6px">'+(t.remaining===0?'Tiempo cumplido':esc(label))+'</div>'
      +'<div class="mono" style="font-size:54px;font-weight:800;color:'+(t.remaining===0?'#B8F02E':'#F4F6F8')+'">'+fmt(t.remaining)+'</div>'
      +'<div style="display:flex;gap:8px;justify-content:center;margin-top:16px">'
      +'<button class="btn mono" data-act="tadj" data-v="-'+stepAdj+'">-'+stepAdj+'s</button>'
      +'<button class="btn btn-p" style="min-width:130px" data-act="ttog">'+(t.running?'Pausar':t.remaining===0?'Repetir':'Iniciar')+'</button>'
      +'<button class="btn mono" data-act="tadj" data-v="'+stepAdj+'">+'+stepAdj+'s</button>'
      +'</div>'
      +'<button class="btn" style="margin-top:10px;background:none;border:none;color:var(--mu);font-size:12px" data-act="trst" data-v="'+sec+'">Reiniciar reloj</button>'
      +'</div>';
  }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function demoPattern(ex){
    const id=ex.id;
    if(['floor_press','floor_press_neutral','squeeze_press_floor','close_grip_floor_press'].includes(id)) return 'floor_press';
    if(id==='floor_fly') return 'floor_fly';
    if(['floor_skull_crusher','tate_press_floor'].includes(id)) return 'skull';
    if(id==='floor_pullover') return 'pullover';
    if(['pushup_standard','pushup_knees','pushup_neutral_db'].includes(id)) return 'pushup';
    if(['pushup_wall','triceps_wall_push'].includes(id)) return 'wall_push';
    if(id==='overhead_triceps_ext') return 'oh_tri';
    if(id==='triceps_kickback') return 'kickback';
    if(id==='svend_press_standing') return 'svend';
    if(['goblet_squat','dual_db_squat'].includes(id)) return 'squat';
    if(id==='wall_sit') return 'wall_sit';
    if(['reverse_lunge','split_squat_static'].includes(id)) return 'lunge';
    if(['glute_bridge_db','single_leg_glute_bridge','frog_pump','hamstring_walkout','glute_bridge_march'].includes(id)) return 'bridge';
    if(['romanian_deadlift','good_morning_bw'].includes(id)) return 'rdl';
    if(['calf_raise_db','calf_raise_single'].includes(id)) return 'calf';
    if(['bent_over_row','one_arm_row_supported','reverse_grip_row'].includes(id)) return 'row';
    if(['prone_ytw_back','floor_prone_pull','band_free_face_pull_floor'].includes(id)) return 'prone';
    if(['biceps_curl_supino','biceps_curl_alterno','biceps_hammer_curl','biceps_cross_body_hammer'].includes(id)) return 'curl';
    if(['shoulder_press_standing','shoulder_press_seated_floor'].includes(id)) return 'sh_press';
    if(['lateral_raise','front_raise_neutral','rear_delt_fly','shrugs_db'].includes(id)) return 'raise';
    if(['wall_scapula_slide','wall_angel_mobility'].includes(id)) return 'wall_slide';
    if(['ab_wheel_partial','ab_wheel_full'].includes(id)) return 'wheel';
    if(id==='dead_bug') return 'dead_bug';
    if(['plank_forearm','side_plank_knee'].includes(id)) return 'plank';
    if(id==='hollow_hold') return 'hollow';
    if(['crunch_controlled','heel_touches'].includes(id)) return 'crunch';
    if(id==='reverse_crunch') return 'rev_crunch';
    if(id==='bird_dog') return 'bird_dog';
    if(id==='suitcase_carry_march') return 'march';
    return 'squat';
  }
  function demoSvgInner(ex, p){
    const pt = demoPattern(ex);
    const L=(x1,y1,x2,y2,c,w)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||'#D4DCE4')+'" stroke-width="'+(w||8)+'" stroke-linecap="round"/>';
    const DB=(x,y)=>'<g transform="translate('+x+','+y+')"><line x1="-10" y1="0" x2="10" y2="0" stroke="#9AA3AE" stroke-width="3.5" stroke-linecap="round"/><rect x="-14" y="-6" width="6" height="12" rx="2" fill="#B8F02E"/><rect x="8" y="-6" width="6" height="12" rx="2" fill="#B8F02E"/></g>';
    const F=L(16,148,264,148,'#272D36',3);
    if(pt==='floor_press'){ const hy=lerp(130,82,p), ey=lerp(142,108,p); return F+L(148,137,182,102,'#6A7480',9)+L(182,102,204,142,'#6A7480',8)+L(92,135,148,137,'#D4DCE4',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'+L(92,135,96,ey,'#B8F02E',7)+L(96,ey,102,hy,'#B8F02E',6.5)+DB(102,hy); }
    if(pt==='floor_fly'){ const sp=lerp(38,0,p); return F+'<circle cx="140" cy="40" r="10" fill="#D4DCE4"/><rect x="116" y="54" width="48" height="44" rx="12" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/>'+L(116,70,72+(38-sp)*1.1,lerp(88,62,p),'#B8F02E',7)+L(164,70,208-(38-sp)*1.1,lerp(88,62,p),'#B8F02E',7)+DB(72+(38-sp)*1.1,lerp(88,62,p))+DB(208-(38-sp)*1.1,lerp(88,62,p)); }
    if(pt==='skull'){ const hx=lerp(68,98,p), hy=lerp(110,76,p); return F+L(148,137,182,102,'#6A7480',9)+L(182,102,204,142,'#6A7480',8)+L(92,135,148,137,'#D4DCE4',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'+L(92,135,96,102,'#D4DCE4',7)+L(96,102,hx,hy,'#B8F02E',6.5)+DB(hx,hy); }
    if(pt==='pullover'){ const a=lerp(-165,-80,p)*Math.PI/180, hx=92+Math.cos(a)*44, hy=135+Math.sin(a)*44; return F+L(148,137,182,102,'#6A7480',9)+L(182,102,204,142,'#6A7480',8)+L(92,135,148,137,'#D4DCE4',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'+L(92,135,hx,hy,'#B8F02E',7)+DB(hx,hy); }
    if(pt==='pushup'){ const sy=lerp(88,118,p), hy=lerp(108,128,p); return F+L(158,hy,212,142,'#6A7480',9)+L(104,sy,158,hy,'#D4DCE4',11)+'<circle cx="88" cy="'+(sy-6)+'" r="10" fill="#D4DCE4"/>'+L(104,sy,lerp(100,122,p),lerp(115,128,p),'#B8F02E',7)+L(lerp(100,122,p),lerp(115,128,p),96,142,'#B8F02E',6.5); }
    if(pt==='wall_push'){ const ln=lerp(0,26,p), sx=162+ln; return F+L(222,24,222,148,'#272D36',5)+L(122,142,142+ln*.45,98,'#6A7480',9)+L(142+ln*.45,98,sx,58,'#D4DCE4',11)+'<circle cx="'+sx+'" cy="42" r="10" fill="#D4DCE4"/>'+L(sx,58,216,66,'#B8F02E',7); }
    if(pt==='squat'){ const hy=lerp(94,126,p), hx=lerp(134,108,p), kx=lerp(138,152,p), sy=lerp(58,84,p); return F+L(136,142,kx,lerp(120,116,p),'#6A7480',8.5)+L(kx,lerp(120,116,p),hx,hy,'#B8F02E',9.5)+L(hx,hy,135,sy,'#D4DCE4',11)+'<circle cx="139" cy="'+(sy-14)+'" r="10" fill="#D4DCE4"/>'+L(135,sy,152,sy+12,'#D4DCE4',7)+DB(152,sy+12); }
    if(pt==='wall_sit'){ return F+L(96,24,96,148,'#272D36',5)+L(108,62,108,104,'#D4DCE4',11)+'<circle cx="112" cy="46" r="10" fill="#D4DCE4"/>'+L(108,104,152,104,'#B8F02E',9.5)+L(152,104,152,142,'#6A7480',8.5); }
    if(pt==='lunge'){ const hy=lerp(92,118,p), sy=lerp(56,82,p); return F+L(140,hy,115,lerp(118,138,p),'#6A7480',8.5)+L(115,lerp(118,138,p),86,142,'#6A7480',8)+L(140,hy,168,116,'#B8F02E',9.5)+L(168,116,170,142,'#B8F02E',8.5)+L(140,hy,142,sy,'#D4DCE4',11)+'<circle cx="142" cy="'+(sy-14)+'" r="10" fill="#D4DCE4"/>'+DB(142,sy+36); }
    if(pt==='bridge'){ const hy=lerp(138,102,p); return F+L(144,hy,186,100,'#B8F02E',9.5)+L(186,100,204,142,'#6A7480',8.5)+L(92,135,144,hy,'#B8F02E',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'+(ex.isWeighted?DB(144,hy-8):''); }
    if(pt==='rdl'){ const hx=lerp(138,112,p), sx=lerp(140,168,p), sy=lerp(56,78,p), ax=lerp(142,164,p), ay=lerp(98,126,p); return F+L(136,142,132,118,'#6A7480',8.5)+L(132,118,hx,96,'#B8F02E',9.5)+L(hx,96,sx,sy,'#B8F02E',11)+'<circle cx="'+(sx+8)+'" cy="'+(sy-10)+'" r="10" fill="#D4DCE4"/>'+L(sx,sy,ax,ay,'#D4DCE4',6.5)+(ex.isWeighted?DB(ax,ay):''); }
    if(pt==='row'){ const exx=lerp(164,142,p), exy=lerp(102,74,p), hx=lerp(164,144,p), hy=lerp(126,94,p); return F+L(120,142,114,98,'#6A7480',9)+L(114,98,162,74,'#D4DCE4',11)+'<circle cx="175" cy="66" r="10" fill="#D4DCE4"/>'+L(162,74,exx,exy,'#B8F02E',7)+L(exx,exy,hx,hy,'#B8F02E',6.5)+DB(hx,hy); }
    if(pt==='curl'){ const a=lerp(88,-58,p)*Math.PI/180, hx=136+Math.cos(a)*32, hy=92+Math.sin(a)*32; return F+L(136,98,136,142,'#6A7480',9)+L(136,98,136,60,'#D4DCE4',11)+'<circle cx="136" cy="44" r="10" fill="#D4DCE4"/>'+L(136,60,136,92,'#D4DCE4',7)+L(136,92,hx,hy,'#B8F02E',6.5)+DB(hx,hy); }
    if(pt==='sh_press'){ const hy=lerp(52,22,p), ey=lerp(72,42,p); return F+L(130,104,126,142,'#6A7480',8.5)+L(150,104,154,142,'#6A7480',8.5)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="140" cy="42" r="10" fill="#D4DCE4"/>'+L(122,66,104,ey,'#B8F02E',6.5)+L(104,ey,112,hy,'#B8F02E',6)+L(158,66,176,ey,'#B8F02E',6.5)+L(176,ey,168,hy,'#B8F02E',6)+DB(112,hy)+DB(168,hy); }
    if(pt==='raise'){ const sp=lerp(4,46,p), hy=lerp(104,62,p); return F+L(130,104,126,142,'#6A7480',8.5)+L(150,104,154,142,'#6A7480',8.5)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="140" cy="42" r="10" fill="#D4DCE4"/>'+L(122,66,114-sp,hy,'#B8F02E',6.5)+L(158,66,166+sp,hy,'#B8F02E',6.5)+DB(114-sp,hy)+DB(166+sp,hy); }
    if(pt==='wheel'){ const f=ex.id==='ab_wheel_full', wx=lerp(124,f?204:172,p), sx=lerp(114,f?168:144,p), sy=lerp(94,f?124:112,p), hx=lerp(80,f?116:98,p), hy=lerp(104,f?128:116,p); return F+L(76,140,hx,hy,'#6A7480',9)+L(hx,hy,sx,sy,'#B8F02E',11)+'<circle cx="'+(sx+12)+'" cy="'+(sy-12)+'" r="10" fill="#D4DCE4"/>'+L(sx,sy,wx,136,'#B8F02E',7)+'<g transform="translate('+wx+',136) rotate('+(p*(f?290:180))+')"><circle r="11" fill="#1F242A" stroke="#B8F02E" stroke-width="3.5"/><line x1="-9" y1="0" x2="9" y2="0" stroke="#9AA3AE" stroke-width="1.5"/></g>'; }
    if(pt==='dead_bug'){ return F+L(148,137,lerp(150,186,p),lerp(102,128,p),'#B8F02E',9)+L(lerp(150,186,p),lerp(102,128,p),lerp(176,214,p),lerp(102,134,p),'#B8F02E',8)+L(92,135,148,137,'#D4DCE4',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'+L(92,135,lerp(96,54,p),lerp(92,128,p),'#B8F02E',6.5); }
    if(pt==='bird_dog'){ return F+L(118,102,122,140,'#6A7480',6.5)+L(168,104,166,140,'#6A7480',8)+L(118,102,168,104,'#D4DCE4',11)+'<circle cx="102" cy="96" r="10" fill="#D4DCE4"/>'+L(118,102,lerp(114,62,p),lerp(140,100,p),'#B8F02E',6.5)+L(168,104,lerp(168,226,p),lerp(140,102,p),'#B8F02E',8.5); }
    if(pt==='crunch'){ const sx=lerp(92,118,p), sy=lerp(136,108,p); return F+L(148,137,182,102,'#6A7480',9)+L(182,102,204,142,'#6A7480',8)+L(sx,sy,148,137,'#B8F02E',11)+'<circle cx="'+(sx-18)+'" cy="'+(sy-12)+'" r="10" fill="#D4DCE4"/>'; }
    if(pt==='plank'){ return F+L(208,140,150,112,'#6A7480',9)+L(150,112,96,106,'#B8F02E',11)+'<circle cx="78" cy="100" r="10" fill="#D4DCE4"/>'+L(96,106,96,140,'#D4DCE4',7); }
    if(pt==='calf'){ const lf=lerp(0,14,p); return F+L(136,142-lf,136,92-lf,'#B8F02E',8.5)+L(136,92-lf,136,56-lf,'#D4DCE4',11)+'<circle cx="136" cy="'+(40-lf)+'" r="10" fill="#D4DCE4"/>'+DB(136,98-lf); }
    if(pt==='oh_tri'){ return F+L(138,102,138,142,'#6A7480',9)+L(138,102,138,66,'#D4DCE4',11)+'<circle cx="142" cy="52" r="10" fill="#D4DCE4"/>'+L(138,66,138,36,'#D4DCE4',7)+L(138,36,lerp(120,140,p),lerp(54,18,p),'#B8F02E',6.5)+DB(lerp(120,140,p),lerp(54,18,p)); }
    if(pt==='kickback'){ return F+L(126,142,120,98,'#6A7480',9)+L(120,98,164,74,'#D4DCE4',11)+'<circle cx="178" cy="66" r="10" fill="#D4DCE4"/>'+L(164,74,150,98,'#D4DCE4',7)+L(150,98,lerp(152,114,p),lerp(124,96,p),'#B8F02E',6.5)+DB(lerp(152,114,p),lerp(124,96,p)); }
    if(pt==='svend'){ return F+L(122,104,122,142,'#6A7480',9)+L(122,104,122,66,'#D4DCE4',11)+'<circle cx="124" cy="50" r="10" fill="#D4DCE4"/>'+L(122,66,lerp(138,180,p),74,'#B8F02E',7)+DB(lerp(138,180,p),74); }
    if(pt==='prone'){ const lf=lerp(0,18,p); return F+L(196,140,146,140,'#6A7480',9)+L(146,140,96,136-lf*.4,'#D4DCE4',11)+'<circle cx="78" cy="'+(132-lf*.4)+'" r="10" fill="#D4DCE4"/>'+L(96,136-lf*.4,64,138-lf,'#B8F02E',7); }
    if(pt==='wall_slide'){ const hy=lerp(74,30,p); return F+L(130,104,126,142,'#6A7480',8.5)+L(150,104,154,142,'#6A7480',8.5)+'<rect x="122" y="58" width="36" height="46" rx="10" fill="#2B323C" stroke="#D4DCE4" stroke-width="2"/><circle cx="140" cy="42" r="10" fill="#D4DCE4"/>'+L(122,66,104,hy,'#B8F02E',6)+L(158,66,176,hy,'#B8F02E',6); }
    if(pt==='hollow'){ const lf=lerp(4,16,p); return F+L(142,140,206,138-lf,'#B8F02E',9)+L(100,138-lf*.6,142,140,'#B8F02E',11)+'<circle cx="82" cy="'+(130-lf*.7)+'" r="10" fill="#D4DCE4"/>'; }
    if(pt==='rev_crunch'){ const hy=lerp(138,122,p), kx=lerp(178,134,p), ky=lerp(104,92,p); return F+L(144,hy,kx,ky,'#B8F02E',9.5)+L(92,135,144,hy,'#B8F02E',11)+'<circle cx="66" cy="132" r="10" fill="#D4DCE4"/>'; }
    return F+L(136,98,134,142,'#6A7480',8.5)+L(136,98,158,lerp(120,92,p),'#B8F02E',9)+L(136,98,136,58,'#D4DCE4',11)+'<circle cx="136" cy="42" r="10" fill="#D4DCE4"/>'+DB(118,102);
  }
  function renderDemoBox(ex){
    const ci = demoPhase<0.25?0:demoPhase<0.72?Math.min(1,ex.technique.length-1):Math.min(2,ex.technique.length-1);
    return '<div style="background:#111418;border:1px solid var(--bd);border-radius:16px;padding:12px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="tiny">Demostración interactiva</span><button class="btn btn-p" style="min-height:32px;padding:0 12px;font-size:11px" data-act="demotog">'+(demoPlaying?'Pausa':'Animar')+'</button></div>'
      +'<div style="background:#0E1012;border:1px solid #232830;border-radius:12px;overflow:hidden"><svg id="demosvg" viewBox="0 0 280 164" style="width:100%;max-height:190px;display:block">'+demoSvgInner(ex,demoPhase)+'</svg></div>'
      +'<input id="demorange" type="range" min="0" max="100" value="'+Math.round(demoPhase*100)+'" style="width:100%;margin:10px 0 8px;accent-color:#B8F02E"/>'
      +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'
      +'<button class="btn" style="min-height:34px;font-size:11px;padding:0 6px" data-act="demop" data-v="0">Inicio</button>'
      +'<button class="btn" style="min-height:34px;font-size:11px;padding:0 6px" data-act="demop" data-v="0.5">Ejecución</button>'
      +'<button class="btn" style="min-height:34px;font-size:11px;padding:0 6px" data-act="demop" data-v="1">Tope</button>'
      +'</div>'
      +'<div id="democue" style="margin-top:8px;padding-top:8px;border-top:1px solid #232830;font-size:12px;color:#E5E7EB"><b style="color:var(--ac)">0'+(ci+1)+'</b> '+esc(ex.technique[ci]||ex.technique[0])+(ex.breathingCue?'<div class="tiny" style="margin-top:4px;color:var(--mu)">Respiración: '+esc(ex.breathingCue)+'</div>':'')+'</div>'
      +'</div>';
  }
  function stopDemoAnim(){ if(demoRaf){ cancelAnimationFrame(demoRaf); demoRaf=null; } demoStart=null; }
  function syncDemoAnim(){
    stopDemoAnim();
    const getActiveDemoEx = ()=>{
      if (demoExId) return getEx(demoExId);
      if (view==='workout' && workoutState && workoutState.tab==='tec') {
        const d = effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
        const cur = buildSteps(d)[workoutState.stepIndex];
        if (cur && cur.kind==='ex') return getEx(cur.pe.exerciseId);
      }
      return null;
    };
    if (!demoPlaying || !getActiveDemoEx()) return;
    const tick = (now)=>{
      const ex = getActiveDemoEx();
      const svg = document.getElementById('demosvg');
      if (!ex || !svg || !demoPlaying) { stopDemoAnim(); return; }
      if (demoStart===null) demoStart=now;
      const u = ((now-demoStart)%2500)/2500;
      demoPhase = 0.5 - 0.5*Math.cos(u*Math.PI*2);
      svg.innerHTML = demoSvgInner(ex, demoPhase);
      const rg = document.getElementById('demorange');
      if (rg) rg.value = String(Math.round(demoPhase*100));
      const cue = document.getElementById('democue');
      if (cue) {
        const ci = demoPhase<0.25?0:demoPhase<0.72?Math.min(1,ex.technique.length-1):Math.min(2,ex.technique.length-1);
        cue.innerHTML = '<b style="color:var(--ac)">0'+(ci+1)+'</b> '+esc(ex.technique[ci]||ex.technique[0])+(ex.breathingCue?'<div class="tiny" style="margin-top:4px;color:var(--mu)">Respiración: '+esc(ex.breathingCue)+'</div>':'');
      }
      demoRaf = requestAnimationFrame(tick);
    };
    demoRaf = requestAnimationFrame(tick);
  }
  function buildSteps(day){
    const s = [{kind:'warmup', title:'Calentamiento', moves:day.warmup}];
    day.exercises.forEach((pe,i)=>s.push({kind:'ex', pe, i, total:day.exercises.length}));
    if (day.ropeMinutes>0) s.push({kind:'rope', title:'Mi rutina de cuerda', dur:day.ropeMinutes*60});
    s.push({kind:'stretch', title:'Estiramientos finales', moves:day.stretches});
    return s;
  }
  function ensureSets(pe){
    if (!workoutState.setsBySlot[pe.slotId] || workoutState.setsBySlot[pe.slotId].length !== pe.sets) {
      const ex = getEx(pe.exerciseId);
      const last = lastLog(ex.id);
      const adv = adviceFor(ex, pe, state.profile);
      let dw = ex.isWeighted ? pe.suggestedWeight : 0;
      if (ex.isWeighted && last) {
        dw = adv.h.startsWith('Sube a ') ? Number(adv.h.replace(/[^0-9.]/g,'')) || last.maxWeight : last.maxWeight;
        if (workoutState.deloadSession) dw = Math.max(1, Math.round(dw*0.8*2)/2);
        dw = Math.min(10, dw);
      }
      workoutState.setsBySlot[pe.slotId] = Array.from({length:pe.sets},(_,i)=>({weight:dw, reps:(last&&last.sets[i]?last.sets[i].reps:pe.targetMin), done:false, rir:null}));
    }
    return workoutState.setsBySlot[pe.slotId];
  }
  function render(){
    const root = document.getElementById('app');
    let html = '';
    if (toastMsg) html += '<div class="toast">'+esc(toastMsg)+'</div>';

    if (view === 'quiz') {
      html += renderQuiz();
    } else if (view === 'workout' && workoutState) {
      html += renderWorkout();
    } else {
      html += '<header class="topbar"><div class="topbar-in">'
        +'<div class="disp" style="font-size:22px">Forja 5D</div>'
        +'<nav class="nav-desk">'
        +'<button class="'+(view==='plan'?'act':'')+'" data-nav="plan">Plan</button>'
        +'<button class="'+(view==='progress'?'act':'')+'" data-nav="progress">Progreso</button>'
        +'<button class="'+(view==='settings'?'act':'')+'" data-nav="settings">Ajustes</button>'
        +'</nav>'
        +'<div style="display:flex;gap:8px;align-items:center">'
        +'<button class="btn" style="min-height:40px;padding:0 12px;font-size:12px;'+(musicPlaying?'border-color:var(--ac);background:#1C2312;color:var(--ac)':'')+'" data-act="openmusic">'+(musicPlaying?'♪ Sonando':'♪ Música')+'</button>'
        +'<button class="btn btn-p" style="min-height:40px;padding:0 14px;font-size:13px" data-act="startday" data-v="'+selectedDay+'">Entrenar</button>'
        +'</div>'
        +'</div></header>'
        +'<main class="wrap">'
        +(view==='plan'?renderPlan():view==='progress'?renderProgress():renderSettings())
        +'</main>'
        +'<nav class="bnav">'
        +'<button class="'+(view==='plan'?'act':'')+'" data-nav="plan">Plan</button>'
        +'<button data-act="startday" data-v="'+selectedDay+'">Entrenar</button>'
        +'<button class="'+(view==='progress'?'act':'')+'" data-nav="progress">Progreso</button>'
        +'<button class="'+(view==='settings'?'act':'')+'" data-nav="settings">Ajustes</button>'
        +'</nav>';
    }
    if (swapCtx) html += renderSwap();
    if (demoExId) {
      const dex = getEx(demoExId);
      html += '<div class="overlay" data-act="closedemo"><div class="sheet" onclick="event.stopPropagation()">'
        +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div><div class="tiny" style="color:var(--ac)">Guía interactiva</div><h3 class="disp" style="font-size:24px;margin:0">'+esc(dex.name)+'</h3></div><button class="btn" style="min-height:38px;padding:0 12px" data-act="closedemo">✕</button></div>'
        +renderDemoBox(dex)
        +'<div style="margin-top:14px">'+muscleSvg(dex.primaryMuscles, dex.secondaryMuscles, 120)+'</div>'
        +'</div></div>';
    }
    if (guidedModal && state.plan) {
      const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===selectedDay)||state.plan.days[0], state.profile);
      const isW = guidedModal==='warmup';
      const list = isW ? d.warmup : d.stretches;
      const mins = Math.round(list.reduce((s,x)=>s+x.durationSec,0)/60);
      html += '<div class="overlay" data-act="closeguided"><div class="sheet" onclick="event.stopPropagation()">'
        +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div><div class="tiny" style="color:var(--ac)">'+mins+' min activos · '+list.length+' ejercicios · 10 s entre cada uno</div><h3 class="disp" style="font-size:24px;margin:0">'+(isW?'Calentamiento articular':'Estiramientos finales')+'</h3></div><button class="btn" style="min-height:38px;padding:0 12px" data-act="closeguided">✕</button></div>'
        +list.map((m,i)=>'<div class="card" style="margin-bottom:12px;padding:12px"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b><span class="mono" style="color:var(--ac)">0'+(i+1)+'</span> '+esc(m.name)+'</b><span class="mono tiny">'+m.durationSec+'s</span></div>'+renderGuidedDetails(m,true)+'</div>').join('')
        +'<button class="btn btn-p btn-full" data-act="closeguided">Entendido</button></div></div>';
    }
    if (musicOpen) html += renderMusicSheet();
    root.innerHTML = html;
    bind();
    syncDemoAnim();
  }
  function renderMusicSheet(){
    return '<div class="overlay" data-act="closemusic"><div class="sheet" onclick="event.stopPropagation()">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div><div class="tiny" style="color:var(--ac)">Audio integrado · Sin conexión</div><h3 class="disp" style="font-size:24px;margin:0">Música de sesión</h3></div><button class="btn" style="min-height:38px;padding:0 12px" data-act="closemusic">✕</button></div>'
      +'<button class="btn '+(musicPlaying?'':'btn-p')+' btn-full" style="margin-bottom:12px;'+(musicPlaying?'border-color:var(--ac);color:var(--ac)':'')+'" data-act="mtog">'+(musicPlaying?'Pausar música':'Reproducir música')+'</button>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">'
      +[['auto','Auto','Según la fase'],['chill','Chill','100 BPM · Calentar'],['fuerza','Fuerza','122 BPM · Entrenar'],['calma','Calma','68 BPM · Estirar']].map(([k,l,ds])=>'<button class="opt '+(musicTrack===k?'sel':'')+'" style="margin:0;padding:10px" data-act="mtrack" data-v="'+k+'"><div><b style="font-size:13px">'+l+'</b><div class="tiny" style="font-size:10px">'+ds+'</div></div></button>').join('')
      +'</div>'
      +'<div class="tiny" style="display:flex;justify-content:space-between;margin-bottom:4px"><span>Volumen</span><span id="mvolpct" class="mono">'+Math.round(musicVol*100)+'%</span></div>'
      +'<input id="mvol" type="range" min="0" max="100" step="5" value="'+Math.round(musicVol*100)+'" style="width:100%;accent-color:#B8F02E"/>'
      +'<p class="tiny" style="margin:10px 0 0">Puedes pausarla si prefieres usar Spotify o YouTube Music.</p></div></div>';
  }
  function renderQuiz(){
    if (quizStep===0) {
      return '<div class="wrap-narrow">'
        +'<div style="display:flex;justify-content:space-between;align-items:center"><span class="disp" style="font-size:24px">Forja 5D</span><span class="tiny">Local · Sin servidor</span></div>'
        +'<div style="margin:32px 0"><p style="color:var(--ac);font-size:13px;font-weight:600;margin:0 0 10px">Mancuernas ≤10 kg · Rueda · Cuerda</p>'
        +'<h1 class="disp" style="font-size:44px;margin:0 0 14px">Tu rutina semanal de 5 días, armada a tu medida.</h1>'
        +'<p class="muted" style="font-size:15px">Responde 6 preguntas rápidas y genera tu plan sin banco ni máquinas, todo guardado en este navegador.</p></div>'
        +'<button class="btn btn-p btn-full" data-act="qgo" data-v="1">Crear mi rutina →</button></div>';
    }
    const q = quizDraft;
    const canNext = (quizStep===1&&q.level)||(quizStep===2&&q.goal)||(quizStep===3&&q.sessionMinutes)||(quizStep===4&&q.focusZone)||(quizStep===5&&q.injuries.length>0)||(quizStep===6&&q.wheelExperience);
    let body = '';
    const opt = (field, val, title, desc, multi) => {
      const sel = multi ? q.injuries.includes(val) : q[field]===val;
      return '<button class="opt '+(sel?'sel':'')+'" data-qset="'+field+'" data-v="'+val+'" data-multi="'+(multi?1:0)+'"><div><div style="font-weight:700">'+title+'</div><div class="tiny">'+desc+'</div></div><span class="ck">'+(sel?'✓':'')+'</span></button>';
    };
    if (quizStep===1) body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">¿Cuál es tu nivel actual?</h2>'
      +opt('level','principiante','Principiante','Menos de 6 meses o retomando.')
      +opt('level','intermedio','Intermedio','Entreno con constancia.')
      +opt('level','avanzado','Avanzado','Controlo técnica y volumen.');
    if (quizStep===2) body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">¿Cuál es tu objetivo?</h2>'
      +opt('goal','tonificar','Tonificar','Músculo firme y equilibrio (10–14 reps).')
      +opt('goal','fuerza','Ganar fuerza','Más carga y descansos largos (6–10 reps).')
      +opt('goal','perder_grasa','Perder grasa','Mayor ritmo y descansos cortos (12–16 reps).');
    if (quizStep===3) body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">¿Cuánto tiempo por sesión?</h2>'
      +opt('sessionMinutes',30,'30 minutos','Compacta (cuerda incluida días 1, 3 y 5).')
      +opt('sessionMinutes',45,'45 minutos','Balance ideal.')
      +opt('sessionMinutes',60,'60 minutos','Más volumen y accesorios.');
    if (quizStep===4) body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">¿Qué zona priorizar?</h2>'
      +opt('focusZone','ninguna','Ninguna','Cuerpo parejo.')
      +opt('focusZone','piernas_gluteos','Piernas y glúteos','Énfasis en tren inferior.')
      +opt('focusZone','pecho','Pecho','Énfasis en empuje.')
      +opt('focusZone','espalda','Espalda','Énfasis en remos y postura.')
      +opt('focusZone','hombros','Hombros','Más trabajo de deltoides.')
      +opt('focusZone','brazos','Brazos','Series extra en bíceps y tríceps.')
      +opt('focusZone','abdomen','Abdomen','Mayor foco en core.');
    if (quizStep===5) {
      const hasRealInj = q.injuries.some(k=>k!=='ninguna');
      body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">¿Molestias o lesiones?</h2>'
        +opt('injuries','ninguna','Ninguna','Sin molestias actuales.',true)
        +opt('injuries','hombros','Hombros','Evita carga en hombros y cuerda.',true)
        +opt('injuries','espalda_baja','Espalda baja','Evita carga lumbar y cuerda.',true)
        +opt('injuries','rodillas','Rodillas','Evita impacto y flexión forzada.',true)
        +opt('injuries','munecas','Muñecas','Evita apoyo cargado y cuerda.',true)
        +opt('injuries','otra','Otra','Indica detalles abajo.',true)
        +(hasRealInj?'<div class="card" style="margin-top:10px"><div class="tiny" style="margin-bottom:6px">Intensidad de la molestia</div><div class="seg3" style="grid-template-columns:1fr 1fr"><button class="seg-btn '+(q.injurySeverity!=='aguda'?'sel':'')+'" data-qset="injurySeverity" data-v="leve" data-multi="0">Molestia leve</button><button class="seg-btn '+(q.injurySeverity==='aguda'?'sel-dg':'')+'" data-qset="injurySeverity" data-v="aguda" data-multi="0">Dolor agudo</button></div></div>':'')
        +(q.injuries.includes('otra')?'<div class="card" style="margin-top:10px"><input id="qother" class="inp" placeholder="Ej. tobillo, codo..." value="'+esc(q.otherInjuryNote||'')+'"/><label style="display:flex;gap:8px;margin-top:10px;font-size:12px;color:var(--mu)"><input type="checkbox" id="qorope" '+(q.omitRopeForOther?'checked':'')+'/> Omitir cuerda por seguridad</label></div>':'');
    }
    if (quizStep===6) body = '<h2 class="disp" style="font-size:34px;margin:0 0 16px">Experiencia con rueda abdominal</h2>'
      +opt('wheelExperience','ninguna','Ninguna','Se reemplaza por core en suelo.')
      +opt('wheelExperience','algo','Algo','Recorrido parcial controlado.')
      +opt('wheelExperience','bastante','Bastante','Rodamientos completos de rodillas.')
      +'<div class="card" style="margin-top:14px"><label class="tiny" for="qstart">Fecha de inicio de la rutina</label><input id="qstart" type="date" class="inp" style="margin-top:6px" value="'+esc(q.startDate||todayIso())+'"/><div class="tiny" style="margin-top:6px">La usamos para contar tu semana actual y sugerir descarga cada 5 semanas.</div></div>';

    return '<div class="wrap-narrow">'
      +'<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
      +'<button class="btn" style="min-height:40px;padding:0 12px" data-act="qback">← Atrás</button>'
      +'<span class="tiny mono">Pregunta '+quizStep+' / 6</span>'
      +(isRetake?'<button class="btn" style="min-height:40px;padding:0 12px;background:none;border:none;color:var(--mu)" data-act="qcancel">Cancelar</button>':'<span style="width:60px"></span>')
      +'</div><div class="progbar"><i style="width:'+Math.round(quizStep/6*100)+'%"></i></div></div>'
      +'<div style="flex:1;padding:24px 0">'+body+'</div>'
      +'<button class="btn btn-p btn-full" '+(canNext?'':'disabled')+' data-act="qnext">'+(quizStep===6?(isRetake?'Actualizar rutina':'Armar mi rutina'):'Siguiente →')+'</button></div>';
  }
  function renderPlan(){
    const rawDay = state.plan.days.find(x=>x.dayNumber===selectedDay) || state.plan.days[0];
    const d = effectiveDay(rawDay);
    const done = state.weekly.completedDays.includes(d.dayNumber);
    const wk = weekNumber(state.startDate);
    const recDeload = isDeloadRec(state.startDate);
    const prim = [...new Set(d.exercises.flatMap(s=>getEx(s.exerciseId).primaryMuscles))];
    const sec = [...new Set(d.exercises.flatMap(s=>getEx(s.exerciseId).secondaryMuscles).filter(m=>!prim.includes(m)))];
    const rd = state.readiness && state.readiness.date===todayIso() ? state.readiness.level : null;
    return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">'
      +'<div><div class="tiny">Inicio: '+esc(state.startDate)+' · Semana '+wk+' · '+esc(state.profile.level)+' · '+esc(state.profile.goal.replace('_',' '))+' · '+state.profile.sessionMinutes+' min</div>'
      +'<h1 class="disp" style="font-size:38px;margin:2px 0 0">Tu semana 5D</h1></div>'
      +'<div style="display:flex;align-items:center;gap:10px"><span class="mono" style="font-weight:700">'+state.weekly.completedDays.length+'/5 días</span>'
      +(confirmResetWeek
        ?'<button class="btn btn-p" style="min-height:40px;font-size:12px" data-act="resetyes">Confirmar</button><button class="btn" style="min-height:40px;font-size:12px" data-act="resetno">No</button>'
        :'<button class="btn" style="min-height:40px;font-size:12px" data-act="resetask">Reiniciar semana</button>')
      +'</div></div>'
      +'<div class="sched">'+WEEKLY_SCHED.map(s=>'<div class="sched-c '+(s.rest?'rest':'')+'"><div class="tiny" style="font-size:10px">'+s.day+'</div><div style="font-weight:700;font-size:12px;color:'+(s.rest?'var(--mu)':'var(--ac)')+'">'+s.lbl+'</div></div>').join('')+'</div>'
      +((state.deloadMode || recDeload)?'<div class="card-lime" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><b style="color:var(--ac)">'+(state.deloadMode?'Semana de descarga activa':'Sugerencia: semana '+wk+' de descarga')+'</b><div class="tiny">'+(state.deloadMode?'−1 serie (mín. 2) y −20% de peso sugerido para recuperar.':'Cada 5 semanas conviene reducir volumen e intensidad.')+'</div></div><button class="btn '+(state.deloadMode?'':'btn-p')+'" style="min-height:38px;font-size:12px" data-act="toggledeload">'+(state.deloadMode?'Desactivar':'Activar descarga')+'</button></div>':'')
      +'<div class="card" style="margin-top:12px;padding:12px 14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span style="font-size:13px;font-weight:700">¿Cómo llegas hoy?</span><span class="tiny">Ajusta el ritmo del día</span></div>'
      +'<div class="seg3">'
      +'<button class="seg-btn '+(rd==='bien'?'sel':'')+'" data-act="setready" data-v="bien">Bien</button>'
      +'<button class="seg-btn '+(rd==='cansado'?'sel-warn':'')+'" data-act="setready" data-v="cansado">Cansado</button>'
      +'<button class="seg-btn '+(rd==='molestia'?'sel-dg':'')+'" data-act="setready" data-v="molestia">Con molestia</button>'
      +'</div>'
      +(rd==='cansado'?'<div class="tiny" style="color:var(--wn);margin-top:8px">Baja el ritmo hoy'+(d.dayNumber===5&&d.ropeMinutes>0?' y considera omitir o suavizar la cuerda del Día 5.':' y deja 2–3 reps en recámara.')+'</div>':rd==='molestia'?'<div class="tiny" style="color:var(--dg);margin-top:8px">Usa "Omitir hoy" en cualquier ejercicio que moleste y consulta a un profesional si persiste.</div>':'')
      +'</div>'
      +(state.plan.safetyNotes.length?'<div class="warn-box" style="margin-top:12px"><b>Adaptaciones activas</b>'+state.plan.safetyNotes.map(n=>'<p style="margin:6px 0 0">'+esc(n)+'</p>').join('')+'</div>':'')
      +'<div class="days">'+state.plan.days.map(x=>{
        const isA = x.dayNumber===d.dayNumber, isD = state.weekly.completedDays.includes(x.dayNumber);
        return '<button class="day-btn '+(isA?'act':'')+' '+(isD?'done':'')+'" data-act="selday" data-v="'+x.dayNumber+'"><span class="disp" style="font-size:22px">D'+x.dayNumber+'</span><span style="font-size:11px">'+(isD?'Listo':x.ropeMinutes>0?'Cuerda':'Fuerza')+'</span></button>';
      }).join('')+'</div>'
      +'<div class="grid2"><div style="display:flex;flex-direction:column;gap:16px">'
      +'<div class="card"><div class="tiny">Día '+d.dayNumber+' · '+esc(d.focusLabel)+'</div>'
      +'<h2 class="disp" style="font-size:32px;margin:2px 0 6px">'+esc(d.title)+'</h2>'
      +'<div class="muted mono" style="margin-bottom:14px">~'+d.estimatedMinutes+' min · '+d.exercises.length+' ejercicios'+(d.ropeMinutes>0?' · 10 min cuerda':'')+(state.deloadMode?' · Descarga':'')+'</div>'
      +'<button class="btn btn-p btn-full" data-act="startday" data-v="'+d.dayNumber+'">Empezar entrenamiento</button>'
      +'<button class="btn btn-full" style="margin-top:8px;min-height:44px;font-size:14px" data-act="togday" data-v="'+d.dayNumber+'">'+(done?'✓ Día completado (desmarcar)':'Marcar día completado')+'</button></div>'
      +'<div class="card" style="padding:4px 16px">'
      +'<div class="row-div"><div><div class="tiny">Preparación · 10 s entre ejercicios</div><div style="font-weight:700">Calentamiento articular</div><div class="tiny">'+d.warmup.map(x=>esc(x.name)).join(' · ')+'</div></div><div style="display:flex;align-items:center;gap:6px;flex-shrink:0"><span class="mono tiny">'+Math.round(d.warmup.reduce((s,x)=>s+x.durationSec,0)/60)+' min</span><button class="btn" style="min-height:36px;padding:0 10px;font-size:12px;color:var(--ac)" data-act="openguided" data-v="warmup">Ver guía</button></div></div>'
      +d.exercises.map((pe,i)=>{
        const ex = getEx(pe.exerciseId), last = lastLog(ex.id), baseW = last&&ex.isWeighted?last.maxWeight:pe.suggestedWeight;
        const w = state.deloadMode && ex.isWeighted && last ? Math.max(1, Math.round(baseW*0.8*2)/2) : baseW;
        return '<div class="row-div"><div><div class="tiny mono">0'+(i+1)+' · '+ex.primaryMuscles.map(m=>MUSCLE_LABELS[m]||m).join(', ')+'</div><div style="font-weight:700">'+esc(ex.name)+'</div><div class="tiny mono">'+pe.sets+' × '+pe.targetMin+'–'+pe.targetMax+(pe.unit==='seg'?' s':' reps')+(ex.isWeighted?' · '+w+' kg':'')+' · Desc. '+pe.restSec+'s</div></div>'
          +'<div style="display:flex;gap:6px;flex-shrink:0"><button class="btn" style="min-height:40px;padding:0 10px;font-size:12px;color:var(--ac)" data-act="opendemo" data-ex="'+ex.id+'">Ver</button><button class="btn" style="min-height:40px;padding:0 10px;font-size:12px" data-act="openswap" data-dn="'+d.dayNumber+'" data-sl="'+pe.slotId+'" data-ex="'+ex.id+'">Cambiar</button></div></div>';
      }).join('')
      +(d.hasRopeRule?'<div class="row-div"><div><div class="tiny">Después de los ejercicios · Cardio</div><div style="font-weight:700">Mi rutina de cuerda</div>'+(d.ropeMinutes>0?'<div class="tiny">Temporizador integrado de 10 minutos al finalizar los ejercicios.</div>':'<div style="font-size:12px;color:var(--wn);margin-top:4px">'+esc(d.ropeOmittedReason)+'</div>')+'</div><span class="mono tiny">'+(d.ropeMinutes>0?'10 min':'Omitida')+'</span></div>':'')
      +'<div class="row-div" style="border:none"><div><div class="tiny">Cierre · 10 s entre ejercicios</div><div style="font-weight:700">Estiramientos finales</div><div class="tiny">'+d.stretches.map(x=>esc(x.name)).join(' · ')+'</div></div><div style="display:flex;align-items:center;gap:6px;flex-shrink:0"><span class="mono tiny">'+Math.round(d.stretches.reduce((s,x)=>s+x.durationSec,0)/60)+' min</span><button class="btn" style="min-height:36px;padding:0 10px;font-size:12px;color:var(--ac)" data-act="openguided" data-v="stretches">Ver guía</button></div></div>'
      +'</div></div>'
      +'<div class="card"><div class="tiny" style="margin-bottom:4px">Músculos del día '+d.dayNumber+'</div><h3 class="disp" style="font-size:22px;margin:0 0 10px">Zonas activadas</h3>'+muscleSvg(prim,sec,160)+'</div></div>';
  }
  function renderWorkout(){
    const rawDay = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
    const d = effectiveDay(rawDay);
    const steps = buildSteps(d);
    const cur = steps[workoutState.stepIndex] || steps[0];
    let body = '';
    if (cur.kind==='warmup'||cur.kind==='stretch') {
      const fid = 'flow-'+d.dayNumber+'-'+cur.kind;
      const usePrep = !!(workoutState.autoFlow && (flowTimer && flowTimer.id===fid ? flowTimer.withPrep : true));
      if (!flowTimer || flowTimer.id !== fid) {
        const go0 = guidedOffsets(cur.moves, usePrep);
        flowTimer = {id:fid, elapsed:0, total:go0.total, running:false, finished:false, lastIdx:0, lastHalf:null, withPrep:usePrep, kind:cur.kind};
      }
      const go = guidedOffsets(cur.moves, !!flowTimer.withPrep);
      const sIdx = findGuidedSegIdx(go.segs, flowTimer.elapsed);
      const seg = go.segs[sIdx] || go.segs[0];
      const isPrep = seg.kind==='prep' && !flowTimer.finished;
      const isRest = seg.kind==='rest' && !flowTimer.finished;
      const isPause = isPrep || isRest;
      const activeIdx = seg.kind==='work' ? seg.moveIdx : seg.nextMoveIdx;
      const m = cur.moves[activeIdx] || cur.moves[0];
      const segEl = Math.max(0, flowTimer.elapsed - seg.start);
      const segRem = Math.max(0, seg.duration - segEl);
      const totRem = Math.max(0, flowTimer.total - flowTimer.elapsed);
      const isSecond = !isPause && !!m.isPerSide && segEl >= Math.floor(m.durationSec/2) && !flowTimer.finished;
      const nxt = !isPause && activeIdx < cur.moves.length-1 ? cur.moves[activeIdx+1] : null;
      const pct = flowTimer.total>0 ? Math.min(100, Math.round(flowTimer.elapsed/flowTimer.total*100)) : 0;
      body = '<div class="tiny" style="color:var(--ac)">'+cur.moves.length+' ejercicios ('+Math.round(go.workTotal/60)+' min activos) · 10 s de descanso entre cada uno</div>'
        +'<h1 class="disp" style="font-size:36px;margin:2px 0 12px">'+esc(cur.title)+'</h1>'
        +'<div class="card" style="margin-bottom:12px;padding:12px 14px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px"><span class="muted">Restante total</span><span class="mono" style="color:'+(isPause?'var(--wn)':'var(--ac)')+';font-weight:700">'+(flowTimer.finished?'Completado':fmt(totRem)+' / '+fmt(flowTimer.total))+'</span></div><div class="progbar"><i style="width:'+pct+'%;background:'+(isPause?'var(--wn)':'var(--ac)')+'"></i></div></div>'
        +'<div class="card" style="margin-bottom:12px;'+(isPause?'border-color:var(--wn)':'')+'">'
        +'<div style="text-align:center;margin-bottom:12px"><div class="tiny" style="color:'+(isPause?'var(--wn)':'var(--ac)')+'">'+(flowTimer.finished?'Bloque completado':isPrep?'Prepárate · Empezamos en segundos':isRest?'Descanso · Prepárate para ejercicio '+(activeIdx+1)+' / '+cur.moves.length:'Ahora · '+(activeIdx+1)+' / '+cur.moves.length+(!isPause&&m.isPerSide?' · '+(isSecond?'Lado 2':'Lado 1'):''))+'</div><h2 class="disp" style="font-size:24px;margin:2px 0">'+(isPrep?'Primero: ':isRest?'Siguiente: ':'')+esc(m.name)+'</h2>'
        +'<div class="mono" style="font-size:48px;font-weight:800;color:'+(flowTimer.finished?'#B8F02E':isPause?'#F5B731':'#F4F6F8')+'">'+(flowTimer.finished?'00:00':fmt(segRem))+'</div>'
        +(isPause?'<div class="tiny">Revisa la guía abajo y colócate en posición.</div>':'')
        +(isSecond?'<div class="tiny" style="color:var(--wn);font-weight:700">Cambia al otro lado ahora</div>':'')
        +(nxt&&!flowTimer.finished?'<div class="tiny">Luego 10 s de descanso → '+esc(nxt.name)+'</div>':'')
        +'<div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="btn mono" data-act="fadj" data-v="-15">-15s</button><button class="btn btn-p" style="min-width:140px" data-act="ftog">'+(flowTimer.running?'Pausar':flowTimer.finished?'Repetir':flowTimer.elapsed>0?'Reanudar':'Iniciar ('+fmt(flowTimer.total)+')')+'</button><button class="btn mono" data-act="fadj" data-v="15">+15s</button></div>'
        +'<div style="display:flex;gap:14px;justify-content:center;margin-top:6px">'
        +((isPause||nxt)&&!flowTimer.finished?'<button class="btn" style="background:none;border:none;color:'+(isPause?'var(--wn)':'var(--mu)')+';font-size:12px;min-height:32px;padding:0 6px" data-act="fjump" data-v="'+(isPause?activeIdx:activeIdx+1)+'">'+(isPrep?'Empezar ya':isRest?'Saltar descanso':'Saltar al siguiente')+'</button>':'')
        +'<button class="btn" style="background:none;border:none;color:var(--mu);font-size:12px;min-height:32px;padding:0 6px" data-act="frst">Reiniciar bloque</button></div></div>'
        +'<div style="border-top:1px solid #232830;padding-top:12px">'+(isPause?'<div class="tiny" style="color:var(--wn);font-weight:700;margin-bottom:6px">'+(isPrep?'Vista previa del primer ejercicio':'Vista previa del siguiente ejercicio')+'</div>':'')+renderGuidedDetails(m,false)+'</div></div>'
        +'<div>'+cur.moves.map((mv,i)=>{
          const act = !isPause && i===activeIdx && !flowTimer.finished;
          const upc = isPause && i===activeIdx;
          const dn = flowTimer.finished || flowTimer.elapsed >= go.starts[i]+mv.durationSec;
          return '<button class="opt '+(act?'sel':'')+'" data-act="fjump" data-v="'+i+'" style="'+(upc?'border-color:var(--wn);background:#211C12':dn&&!act?'opacity:.75;border-color:#3F531B':'')+'"><div><b><span class="mono" style="color:'+(upc?'var(--wn)':'var(--ac)')+'">0'+(i+1)+'</span> '+esc(mv.name)+'</b><div class="tiny">'+esc(mv.cue)+'</div></div><span class="mono tiny" style="'+(upc?'color:var(--wn)':'')+'">'+(upc?'En '+segRem+'s':fmt(mv.durationSec))+'</span></button>';
        }).join('')+'</div>';
    } else if (cur.kind==='rope') {
      body = '<div style="text-align:center"><div style="color:var(--wn);font-size:13px;font-weight:600">En pausa para tu rutina aparte · Días 1, 3 y 5</div><h1 class="disp" style="font-size:42px;margin:6px 0 12px">Mi rutina de cuerda</h1><p class="muted" style="margin-bottom:16px">El modo automático queda en pausa aquí para que hagas tu rutina a tu ritmo. Usa el reloj si quieres o pasa directo a estiramientos.</p><div class="card" style="border-color:rgba(245,183,49,.5)">'+renderTimerBlock('rope-'+d.dayNumber, cur.dur, 'Mi rutina de cuerda', 30)+'<button class="btn btn-p btn-full" style="margin-top:14px" data-act="wnext">Terminé la cuerda · Ir a estiramientos →</button></div></div>';
    } else {
      const pe = cur.pe, ex = getEx(pe.exerciseId), sets = ensureSets(pe), adv = adviceFor(ex, pe, state.profile);
      const exLogs = state.history.filter(h=>h.exerciseId===ex.id);
      const last = exLogs.length?exLogs[exLogs.length-1]:null;
      const skipped = (workoutState.skippedSlotIds||[]).includes(pe.slotId);
      body = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">'
        +'<div><div class="tiny mono">Ejercicio '+(cur.i+1)+' de '+cur.total+(workoutState.deloadSession?' · Descarga':'')+'</div><h1 class="disp" style="font-size:34px;margin:4px 0">'+esc(ex.name)+'</h1><div class="muted mono">'+pe.sets+' × '+pe.targetMin+'–'+pe.targetMax+(pe.unit==='seg'?' s':' reps')+' · Desc. '+pe.restSec+'s</div></div>'
        +'<div style="display:flex;gap:6px"><button class="btn" style="min-height:40px;padding:0 12px;font-size:12px;color:'+(skipped?'var(--wn)':'var(--mu)')+'" data-act="wskip" data-sl="'+pe.slotId+'">'+(skipped?'Omitido ✓':'Omitir hoy')+'</button><button class="btn" style="min-height:40px;padding:0 12px;font-size:12px" data-act="openswap" data-dn="'+d.dayNumber+'" data-sl="'+pe.slotId+'" data-ex="'+ex.id+'">Cambiar</button></div></div>'
        +(skipped?'<div class="warn-box" style="margin:12px 0">Omitiste este ejercicio por hoy. No se guardará en tu historial ni cambia tu plan semanal.</div>':'')
        +(cur.i===0&&!skipped?'<div class="card" style="margin:12px 0;padding:12px 14px;font-size:13px"><b style="color:var(--ac)">Serie de activación.</b> <span class="muted">'+(ex.isWeighted?'Haz 1 serie suave de 8 reps con la mitad del peso antes de empezar.':'Haz 5–6 reps lentas para preparar el movimiento.')+'</span></div>':'')
        +'<div class="card" style="margin:12px 0;padding:12px 14px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><b style="color:var(--ac)">'+esc(adv.h)+'.</b> <span style="color:var(--mu)">'+esc(adv.d)+'</span></div>'
        +(adv.swapId?'<button class="btn btn-p" style="min-height:36px;padding:0 12px;font-size:12px" data-act="quickswap" data-dn="'+d.dayNumber+'" data-sl="'+pe.slotId+'" data-ex="'+adv.swapId+'">Subir variante</button>':'')+'</div>'
        +'<div class="tabs" style="margin-bottom:14px">'
        +[['reg','Series'],['tec','Técnica'],['err','Errores'],['ant','Anterior']].map(([k,l])=>'<button class="'+(workoutState.tab===k?'act':'')+'" data-act="wtab" data-v="'+k+'">'+l+'</button>').join('')
        +'</div>';
      if (workoutState.tab==='reg') {
        body += sets.map((s,i)=>'<div class="card" style="margin-bottom:10px;'+(s.done?'border-color:#5D7920;background:#171E12':'')+'">'
          +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="tiny mono">Serie '+(i+1)+(last&&last.sets[i]?' · Ant: '+(ex.isWeighted?last.sets[i].weight+'kg×':'')+last.sets[i].reps:'')+'</span>'
          +'<button class="btn '+(s.done?'btn-p':'')+'" style="min-height:40px;padding:0 14px;font-size:12px" data-act="wdone" data-sl="'+pe.slotId+'" data-i="'+i+'" data-rest="'+pe.restSec+'">'+(s.done?'✓ Hecha':'Marcar')+'</button></div>'
          +'<div style="display:grid;grid-template-columns:'+(ex.isWeighted?'1fr 1fr':'1fr')+';gap:10px">'
          +(ex.isWeighted?'<div><div class="tiny">Peso kg (máx 10)</div><div class="stepper"><button data-act="wstep" data-sl="'+pe.slotId+'" data-i="'+i+'" data-f="weight" data-d="-0.5">−</button><span class="val mono">'+s.weight+'</span><button data-act="wstep" data-sl="'+pe.slotId+'" data-i="'+i+'" data-f="weight" data-d="0.5">+</button></div></div>':'')
          +'<div><div class="tiny">'+(pe.unit==='seg'?'Segundos':'Repeticiones')+'</div><div class="stepper"><button data-act="wstep" data-sl="'+pe.slotId+'" data-i="'+i+'" data-f="reps" data-d="'+(pe.unit==='seg'?-5:-1)+'">−</button><span class="val mono">'+s.reps+'</span><button data-act="wstep" data-sl="'+pe.slotId+'" data-i="'+i+'" data-f="reps" data-d="'+(pe.unit==='seg'?5:1)+'">+</button></div></div>'
          +'</div>'
          +'<div style="margin-top:10px"><div class="tiny" style="margin-bottom:5px">Esfuerzo (RIR)</div><div class="seg3">'
          +'<button class="seg-btn '+(s.rir==='easy'?'sel':'')+'" data-act="wrir" data-sl="'+pe.slotId+'" data-i="'+i+'" data-v="easy">Sobrado</button>'
          +'<button class="seg-btn '+(s.rir==='solid'?'sel':'')+'" data-act="wrir" data-sl="'+pe.slotId+'" data-i="'+i+'" data-v="solid">Justo 1–2</button>'
          +'<button class="seg-btn '+(s.rir==='failure'?'sel-dg':'')+'" data-act="wrir" data-sl="'+pe.slotId+'" data-i="'+i+'" data-v="failure">Al fallo</button>'
          +'</div></div></div>').join('')
          +'<button class="btn btn-full" style="font-size:13px" data-act="openrest" data-v="'+pe.restSec+'">Abrir temporizador de descanso ('+pe.restSec+'s)</button>';
      } else if (workoutState.tab==='tec') {
        body += renderDemoBox(ex)
          +(ex.breathingCue?'<div class="card" style="margin-top:12px;padding:12px 14px"><div class="tiny" style="color:var(--ac)">Respiración guiada</div><div style="font-size:14px;margin-top:2px">'+esc(ex.breathingCue)+'</div></div>':'')
          +'<div class="card" style="margin-top:12px"><ol style="margin:0;padding-left:18px;font-size:14px;color:#E5E7EB">'+ex.technique.map(c=>'<li style="margin-bottom:8px">'+esc(c)+'</li>').join('')+'</ol></div>';
      } else if (workoutState.tab==='err') {
        body += '<div class="card"><ul style="margin:0;padding-left:18px;font-size:14px;color:#E5E7EB">'+ex.commonErrors.map(c=>'<li style="margin-bottom:8px">'+esc(c)+'</li>').join('')+'</ul></div>';
      } else {
        body += '<div class="card">'+chartSvg(exLogs, ex.isWeighted, 'weight')+'</div>';
      }
      body += '<div class="card" style="margin-top:14px">'+muscleSvg(ex.primaryMuscles, ex.secondaryMuscles, 126)+'</div>';
    }
    let rest = '';
    if (workoutState.restOpen) {
      const isTr = workoutState.restMode==='block_transition' && typeof workoutState.restTarget==='number';
      const nxtStep = isTr ? steps[workoutState.restTarget] : null;
      const prevEx = workoutState.restFromEx ? getEx(workoutState.restFromEx) : null;
      const nxtEx = nxtStep && nxtStep.kind==='ex' ? getEx(nxtStep.pe.exerciseId) : null;
      const nxtW = nxtStep && nxtStep.kind==='ex' && nxtEx && nxtEx.isWeighted ? (ensureSets(nxtStep.pe)[0]?.weight ?? nxtStep.pe.suggestedWeight) : 0;
      const gear = isTr && nxtEx ? gearNote(prevEx, workoutState.restFromW ?? null, nxtEx, nxtW) : null;
      const head = isTr ? (nxtEx ? nxtEx.name : nxtStep?.kind==='rope' ? 'Mi rutina de cuerda' : 'Estiramientos finales') : 'Descansa y respira';
      const sub = isTr ? (nxtStep?.kind==='rope' ? 'Sigue tu cuerda (en pausa)' : nxtStep?.kind==='stretch' ? 'Siguen estiramientos finales' : 'Siguiente ejercicio automático') : ('Serie '+(workoutState.nextSetNum||'')+' de '+(workoutState.totalSets||''));
      rest = '<div class="overlay"><div class="sheet" style="max-height:92vh;overflow-y:auto">'
        +'<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;gap:8px"><div><div class="tiny" style="color:'+(gear?'var(--wn)':'var(--ac)')+'">'+esc(sub)+'</div><h3 class="disp" style="font-size:24px;margin:2px 0 0">'+esc(head)+'</h3></div><button class="btn" style="min-height:38px;padding:0 12px" data-act="closerest">✕</button></div>'
        +(gear?'<div class="warn-box" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>'+esc(gear.label)+'</b><div>'+esc(gear.detail)+'</div></div><button class="btn" style="min-height:34px;padding:0 10px;font-size:11px;color:var(--wn);border-color:var(--wn)" data-act="ttog">'+(activeTimer&&activeTimer.running?'Pausar cambio':'Ya cambié')+'</button></div>':'')
        +renderTimerBlock('rest', workoutState.restSec, isTr?'Empieza en':'Descanso', 15)
        +(isTr && nxtStep?.kind==='ex' && nxtEx ? '<div class="card" style="margin-top:10px;padding:10px"><div class="tiny" style="margin-bottom:6px">Vista previa: '+nxtStep.pe.sets+' × '+nxtStep.pe.targetMin+'–'+nxtStep.pe.targetMax+(nxtStep.pe.unit==='seg'?' s':' reps')+(nxtEx.isWeighted?' · '+nxtW+' kg':'')+'</div>'+renderGuidedDetails({demoId:'breathing_rest', name:nxtEx.name, steps:nxtEx.technique, breathingCue:nxtEx.breathingCue||'', tip:nxtEx.commonErrors[0]||''}, true)+'</div>' : '')
        +(isTr && nxtStep?.kind==='stretch' && nxtStep.moves[0] ? '<div class="card" style="margin-top:10px;padding:10px"><div class="tiny" style="margin-bottom:6px">Primer estiramiento: '+esc(nxtStep.moves[0].name)+'</div>'+renderGuidedDetails(nxtStep.moves[0], true)+'</div>' : '')
        +(isTr && nxtStep?.kind==='rope' ? '<div class="warn-box" style="margin-top:10px">Al terminar esta cuenta regresiva quedará en pausa en «Mi rutina de cuerda» para tu rutina aparte.</div>' : '')
        +'<button class="btn btn-p btn-full" style="margin-top:10px" data-act="'+(isTr?'restgo':'closerest')+'">'+(isTr?(nxtStep?.kind==='rope'?'Ir a la cuerda (en pausa)':'Empezar ahora'):'Saltar descanso y seguir')+'</button>'
        +'</div></div>';
    }
    syncMusicPhase(cur.kind);
    return '<header class="topbar"><div class="topbar-in"><button class="btn" style="min-height:38px;padding:0 12px;font-size:13px" data-act="wexit">Salir</button><div class="tiny mono">Día '+d.dayNumber+' · Paso '+(workoutState.stepIndex+1)+'/'+steps.length+'</div><div style="display:flex;gap:6px"><button class="btn" style="min-height:34px;padding:0 10px;font-size:11px;'+(musicPlaying?'border-color:#5D7920;background:#1C2312;color:var(--ac)':'')+'" data-act="openmusic">'+(musicPlaying?'♪ ON':'♪ Música')+'</button><button class="btn" style="min-height:34px;padding:0 10px;font-size:11px;'+(workoutState.autoFlow?'border-color:#5D7920;background:#1C2312;color:var(--ac)':'')+'" data-act="toggleauto">Auto '+(workoutState.autoFlow?'ON':'OFF')+'</button></div></div><div class="progbar"><i style="width:'+Math.round((workoutState.stepIndex+1)/steps.length*100)+'%"></i></div></header>'
      +'<main class="wrap">'+body+'</main>'
      +'<div class="wfoot"><div class="wfoot-in"><button class="btn" data-act="wprev">← Anterior</button><button class="btn btn-p" style="flex:1" data-act="wnext">'+(workoutState.stepIndex===steps.length-1?'Finalizar entrenamiento ✓':cur.kind==='rope'?'Ir a estiramientos →':'Siguiente →')+'</button></div></div>'+rest;
  }
  function renderProgress(){
    const ids = [...new Set([...state.history.map(h=>h.exerciseId), ...state.plan.days.flatMap(d=>d.exercises.map(e=>e.exerciseId))])];
    const exId = ids.includes(progressExId) ? progressExId : ids[0];
    progressExId = exId;
    const ex = getEx(exId);
    const logs = state.history.filter(h=>h.exerciseId===exId);
    const wk = weekNumber(state.startDate);
    const vol = weeklyMuscleSets();
    const maxV = Math.max(10, ...vol.map(v=>v.sets));
    return '<div class="tiny">Inicio: '+esc(state.startDate)+' · Semana '+wk+'</div>'
      +'<h1 class="disp" style="font-size:38px;margin:2px 0 14px">Progreso y marcas</h1>'
      +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px">'
      +'<div class="card"><div class="tiny">Días</div><div class="disp mono" style="font-size:28px">'+state.weekly.completedDays.length+'/5</div></div>'
      +'<div class="card"><div class="tiny">Semanas</div><div class="disp mono" style="font-size:28px">'+state.weekly.completedWeeks+'</div></div>'
      +'<div class="card"><div class="tiny">Registros</div><div class="disp mono" style="font-size:28px">'+state.history.length+'</div></div></div>'
      +'<div class="card" style="margin-bottom:16px"><h2 class="disp" style="font-size:22px;margin:0 0 4px">Series efectivas (últimos 7 días)</h2><div class="tiny" style="margin-bottom:12px">Primario = 1 serie · Secundario = 0.5 serie</div>'
      +vol.map(v=>'<div class="vol-row"><div style="display:flex;justify-content:space-between;font-size:13px"><span>'+v.label+'</span><span class="mono" style="color:var(--ac)">'+v.sets+'</span></div><div class="vol-track"><i style="width:'+Math.min(100,Math.round(v.sets/maxV*100))+'%"></i></div></div>').join('')
      +'</div>'
      +'<div class="card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:14px">'
      +'<select id="psel" class="inp" style="max-width:300px">'+ids.map(id=>'<option value="'+id+'" '+(id===exId?'selected':'')+'>'+esc(getEx(id).name)+'</option>').join('')+'</select>'
      +(ex.isWeighted?'<div style="display:flex;gap:6px"><button class="btn '+(progressMetric==='weight'?'btn-p':'')+'" style="min-height:38px;font-size:12px" data-act="pmet" data-v="weight">Peso</button><button class="btn '+(progressMetric==='volume'?'btn-p':'')+'" style="min-height:38px;font-size:12px" data-act="pmet" data-v="volume">Volumen</button></div>':'')
      +'</div>'+chartSvg(logs, ex.isWeighted, progressMetric)
      +(logs.length?'<div style="margin-top:14px">'+[...logs].reverse().slice(0,8).map(l=>'<div class="row-div"><span class="tiny">'+esc(l.date.slice(0,10))+'</span><span class="mono tiny">'+l.sets.map(s=>ex.isWeighted?s.weight+'×'+s.reps:s.reps).join(' · ')+'</span></div>').join('')+'</div>':'')
      +'</div>';
  }
  function renderSettings(){
    return '<h1 class="disp" style="font-size:38px;margin:0 0 14px">Ajustes</h1>'
      +'<div class="card" style="margin-bottom:14px"><h2 class="disp" style="font-size:24px;margin:0 0 8px">Fecha de inicio y descarga</h2>'
      +'<label class="tiny" for="setstart">Fecha de inicio (Semana '+weekNumber(state.startDate)+')</label>'
      +'<input id="setstart" type="date" class="inp" style="margin:6px 0 12px" value="'+esc(state.startDate)+'"/>'
      +'<label style="display:flex;justify-content:space-between;align-items:center;padding:6px 0"><span>Modo semana de descarga (−1 serie, −20% peso)</span><input type="checkbox" id="setdeload" '+(state.deloadMode?'checked':'')+'/></label></div>'
      +'<div class="card" style="margin-bottom:14px"><h2 class="disp" style="font-size:24px;margin:0 0 8px">Repetir preguntas</h2><p class="muted" style="margin:0 0 12px">Actualiza tu rutina sin borrar el historial de pesos ni sesiones.</p><button class="btn btn-p" data-act="retake">Repetir cuestionario</button></div>'
      +'<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px"><div><div class="tiny" style="color:var(--ac)">Audio integrado · Sin conexión</div><h2 class="disp" style="font-size:24px;margin:0">Música de entrenamiento</h2></div><button class="btn '+(musicPlaying?'':'btn-p')+'" style="min-height:42px;'+(musicPlaying?'border-color:var(--ac);color:var(--ac)':'')+'" data-act="mtog">'+(musicPlaying?'Pausar música':'Probar música')+'</button></div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
      +[['auto','Auto','Según la fase'],['chill','Chill','100 BPM · Calentar'],['fuerza','Fuerza','122 BPM · Entrenar'],['calma','Calma','68 BPM · Estirar']].map(([k,l,ds])=>'<button class="opt '+(musicTrack===k?'sel':'')+'" style="margin:0;padding:10px" data-act="mtrack" data-v="'+k+'"><div><b style="font-size:13px">'+l+'</b><div class="tiny" style="font-size:10px">'+ds+'</div></div></button>').join('')
      +'</div>'
      +'<div class="tiny" style="display:flex;justify-content:space-between;margin-bottom:4px"><span>Volumen</span><span id="smvolpct" class="mono">'+Math.round(musicVol*100)+'%</span></div>'
      +'<input id="smvol" type="range" min="0" max="100" step="5" value="'+Math.round(musicVol*100)+'" style="width:100%;accent-color:#B8F02E"/></div>'
      +'<div class="card" style="margin-bottom:14px"><h2 class="disp" style="font-size:24px;margin:0 0 10px">Alertas de temporizador</h2>'
      +'<label style="display:flex;justify-content:space-between;align-items:center;padding:8px 0"><span>Sonido al terminar</span><input type="checkbox" id="setsnd" '+(state.settings.soundEnabled?'checked':'')+'/></label>'
      +'<label style="display:flex;justify-content:space-between;align-items:center;padding:8px 0"><span>Vibración al terminar</span><input type="checkbox" id="setvib" '+(state.settings.vibrationEnabled?'checked':'')+'/></label>'
      +'<button class="btn" style="margin-top:8px;min-height:40px;font-size:12px" data-act="testalert">Probar alerta</button></div>'
      +'<div class="card" style="margin-bottom:14px"><div class="tiny">Versión HTML autónoma sin servidor: todos los datos se guardan localmente en este navegador (sin sincronización en la nube).</div></div>'
      +'<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><b>Borrar todos los datos</b><div class="tiny">Elimina rutina e historial de este navegador.</div></div>'
      +(confirmClearAll?'<div style="display:flex;gap:8px"><button class="btn" style="background:var(--dg);color:#0E1012" data-act="clearyes">Sí, borrar</button><button class="btn" data-act="clearno">Cancelar</button></div>':'<button class="btn" style="color:var(--dg)" data-act="clearask">Borrar todo</button>')
      +'</div></div>';
  }
  function renderSwap(){
    const cur = getEx(swapCtx.exerciseId);
    const d = state.plan.days.find(x=>x.dayNumber===swapCtx.dayNumber);
    const inDay = d.exercises.map(e=>e.exerciseId);
    let cands = EXERCISES.filter(e=>e.id!==cur.id && e.swapGroup===cur.swapGroup && isSafe(e, state.profile));
    if (!cands.length) cands = EXERCISES.filter(e=>e.id!==cur.id && isSafe(e, state.profile) && e.primaryMuscles.some(m=>cur.primaryMuscles.includes(m)));
    return '<div class="overlay" data-act="closeswap"><div class="sheet" onclick="event.stopPropagation()">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div><div class="tiny">Cambiar equivalente</div><h3 class="disp" style="font-size:24px;margin:0">'+esc(cur.name)+'</h3></div><button class="btn" style="min-height:38px;padding:0 12px" data-act="closeswap">✕</button></div>'
      +(cands.length?cands.map(e=>'<button class="opt" data-act="doswap" data-ex="'+e.id+'"><div><b>'+esc(e.name)+'</b><div class="tiny">'+e.primaryMuscles.map(m=>MUSCLE_LABELS[m]||m).join(', ')+(inDay.includes(e.id)?' · Ya en este día':'')+'</div></div><span style="color:var(--ac)">⇄</span></button>').join(''):'<p class="muted">Sin alternativas seguras disponibles.</p>')
      +'</div></div>';
  }
  function bind(){
    const mvol=document.getElementById('mvol'); if(mvol) mvol.oninput=()=>{ musicVol=Number(mvol.value)/100; if(musicGain&&musicCtx) musicGain.gain.setTargetAtTime(musicVol*0.65,musicCtx.currentTime,0.04); const lbl=document.getElementById('mvolpct'); if(lbl) lbl.textContent=Math.round(musicVol*100)+'%'; const lbl2=document.getElementById('smvolpct'); if(lbl2) lbl2.textContent=Math.round(musicVol*100)+'%'; };
    const smvol=document.getElementById('smvol'); if(smvol) smvol.oninput=()=>{ musicVol=Number(smvol.value)/100; if(musicGain&&musicCtx) musicGain.gain.setTargetAtTime(musicVol*0.65,musicCtx.currentTime,0.04); const lbl=document.getElementById('smvolpct'); if(lbl) lbl.textContent=Math.round(musicVol*100)+'%'; const lbl2=document.getElementById('mvolpct'); if(lbl2) lbl2.textContent=Math.round(musicVol*100)+'%'; };
    document.querySelectorAll('[data-nav]').forEach(el=>el.onclick=()=>{ stopTimer(); stopFlow(); activeTimer=null; flowTimer=null; view=el.dataset.nav; render(); window.scrollTo(0,0); });
    document.querySelectorAll('[data-qset]').forEach(el=>el.onclick=()=>{
      const f=el.dataset.qset, v=el.dataset.v, multi=el.dataset.multi==='1';
      if (multi) {
        if (v==='ninguna') quizDraft.injuries=['ninguna'];
        else {
          let arr = quizDraft.injuries.filter(x=>x!=='ninguna');
          arr = arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
          quizDraft.injuries = arr;
        }
      } else {
        quizDraft[f] = f==='sessionMinutes'?Number(v):v;
      }
      render();
    });
    const qo=document.getElementById('qother'); if(qo) qo.oninput=()=>{ quizDraft.otherInjuryNote=qo.value; };
    const qr=document.getElementById('qorope'); if(qr) qr.onchange=()=>{ quizDraft.omitRopeForOther=qr.checked; };
    const qs=document.getElementById('qstart'); if(qs) qs.onchange=()=>{ if(isValidIso(qs.value)) quizDraft.startDate=qs.value; };
    const ps=document.getElementById('psel'); if(ps) ps.onchange=()=>{ progressExId=ps.value; render(); };
    const ss=document.getElementById('setsnd'); if(ss) ss.onchange=()=>{ state.settings.soundEnabled=ss.checked; saveState(); };
    const sv=document.getElementById('setvib'); if(sv) sv.onchange=()=>{ state.settings.vibrationEnabled=sv.checked; saveState(); };
    const sdt=document.getElementById('setstart'); if(sdt) sdt.onchange=()=>{ if(isValidIso(sdt.value)){ state.startDate=sdt.value; saveState(); render(); } };
    const sdl=document.getElementById('setdeload'); if(sdl) sdl.onchange=()=>{ state.deloadMode=sdl.checked; saveState(); notify(state.deloadMode?'Semana de descarga activada.':'Semana normal restaurada.'); };
    const dr=document.getElementById('demorange'); if(dr) dr.oninput=()=>{
      demoPlaying=false; stopDemoAnim(); demoPhase=Number(dr.value)/100;
      const dex = demoExId ? getEx(demoExId) : (workoutState && buildSteps(effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber)))[workoutState.stepIndex]?.pe ? getEx(buildSteps(effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber)))[workoutState.stepIndex].pe.exerciseId) : null);
      const svg=document.getElementById('demosvg');
      if(dex && svg) svg.innerHTML = demoSvgInner(dex, demoPhase);
      const cue=document.getElementById('democue');
      if(dex && cue){ const ci=demoPhase<0.25?0:demoPhase<0.72?Math.min(1,dex.technique.length-1):Math.min(2,dex.technique.length-1); cue.innerHTML='<b style="color:var(--ac)">0'+(ci+1)+'</b> '+esc(dex.technique[ci]||dex.technique[0])+(dex.breathingCue?'<div class="tiny" style="margin-top:4px;color:var(--mu)">Respiración: '+esc(dex.breathingCue)+'</div>':''); }
    };

    document.querySelectorAll('[data-act]').forEach(el=>el.onclick=(ev)=>{
      const a=el.dataset.act;
      if (a==='opendemo') { demoExId=el.dataset.ex; demoPhase=0; demoPlaying=true; render(); }
      else if (a==='closedemo') { if(ev.target===el || el.tagName==='BUTTON'){ stopDemoAnim(); demoExId=null; render(); } }
      else if (a==='demotog') { demoPlaying=!demoPlaying; render(); }
      else if (a==='demop') { demoPlaying=false; stopDemoAnim(); demoPhase=Number(el.dataset.v); render(); }
      else if (a==='qgo') { quizStep=Number(el.dataset.v); render(); }
      else if (a==='qback') { if(quizStep===(isRetake?1:0)){ if(isRetake){view='settings';isRetake=false;} } else quizStep--; render(); }
      else if (a==='qcancel') { view='settings'; isRetake=false; render(); }
      else if (a==='qnext') {
        if (quizStep<6) { quizStep++; render(); }
        else {
          if (isValidIso(quizDraft.startDate)) state.startDate = quizDraft.startDate;
          state.profile = {
            level:quizDraft.level, goal:quizDraft.goal, sessionMinutes:quizDraft.sessionMinutes,
            focusZone:quizDraft.focusZone, injuries:quizDraft.injuries,
            injurySeverity:quizDraft.injurySeverity||'leve', otherInjuryNote:quizDraft.otherInjuryNote||'',
            omitRopeForOther:!!quizDraft.omitRopeForOther, wheelExperience:quizDraft.wheelExperience,
            updatedAt:new Date().toISOString()
          };
          state.plan = generatePlan(state.profile);
          if (!isRetake) state.weekly = {completedDays:[], completedWeeks:0, lastResetAt:new Date().toISOString()};
          saveState(); isRetake=false; view='plan'; notify('Rutina actualizada. Historial conservado.');
        }
      }
      else if (a==='selday') { selectedDay=Number(el.dataset.v); render(); }
      else if (a==='toggledeload') { state.deloadMode=!state.deloadMode; saveState(); notify(state.deloadMode?'Semana de descarga activada.':'Semana normal restaurada.'); }
      else if (a==='setready') {
        const v=el.dataset.v;
        state.readiness = {date:todayIso(), level:v};
        saveState(); render();
      }
      else if (a==='togday') {
        const dn=Number(el.dataset.v);
        if (state.weekly.completedDays.includes(dn)) state.weekly.completedDays=state.weekly.completedDays.filter(x=>x!==dn);
        else state.weekly.completedDays.push(dn);
        saveState(); render();
      }
      else if (a==='resetask') { confirmResetWeek=true; render(); }
      else if (a==='resetno') { confirmResetWeek=false; render(); }
      else if (a==='resetyes') {
        if (state.weekly.completedDays.length===5) state.weekly.completedWeeks++;
        state.weekly.completedDays=[]; state.weekly.lastResetAt=new Date().toISOString();
        confirmResetWeek=false; saveState(); notify('Semana reiniciada.');
      }
      else if (a==='openguided') { guidedModal=el.dataset.v; render(); }
      else if (a==='closeguided') { if(ev.target===el || el.tagName==='BUTTON'){ guidedModal=null; render(); } }
      else if (a==='ftog') {
        const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
        const cur = buildSteps(d)[workoutState.stepIndex];
        if (flowTimer && cur && (cur.kind==='warmup'||cur.kind==='stretch')) {
          if (flowTimer.running) { stopFlow(); flowTimer.running=false; }
          else { if (flowTimer.finished) { flowTimer.elapsed=0; flowTimer.finished=false; flowTimer.lastIdx=0; flowTimer.lastHalf=null; } runFlowTick(cur.moves); }
          render();
        }
      }
      else if (a==='frst') { stopFlow(); if(flowTimer){ flowTimer.elapsed=0; flowTimer.running=false; flowTimer.finished=false; flowTimer.lastIdx=0; flowTimer.lastHalf=null; } render(); }
      else if (a==='fadj') {
        const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
        const cur = buildSteps(d)[workoutState.stepIndex];
        if (flowTimer && cur && (cur.kind==='warmup'||cur.kind==='stretch')) {
          const go=guidedOffsets(cur.moves, !!flowTimer.withPrep);
          flowTimer.finished=false;
          flowTimer.elapsed=Math.max(0,Math.min(flowTimer.total, flowTimer.elapsed - Number(el.dataset.v)));
          flowTimer.lastIdx=findGuidedSegIdx(go.segs, flowTimer.elapsed);
          flowTimer.lastHalf=null;
        }
        render();
      }
      else if (a==='fjump') {
        const idx=Number(el.dataset.v);
        const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
        const cur = buildSteps(d)[workoutState.stepIndex];
        if (flowTimer && cur && (cur.kind==='warmup'||cur.kind==='stretch')) {
          const go=guidedOffsets(cur.moves, !!flowTimer.withPrep);
          const target=go.starts[idx]||0;
          flowTimer.finished=false; flowTimer.elapsed=target;
          flowTimer.lastIdx=findGuidedSegIdx(go.segs, target); flowTimer.lastHalf=null;
          render();
        }
      }
      else if (a==='openmusic') { musicOpen=true; render(); }
      else if (a==='closemusic') { if(ev.target===el || el.tagName==='BUTTON'){ musicOpen=false; render(); } }
      else if (a==='mtog') { if(musicPlaying) stopMusic(); else { const phase = (view==='workout' && workoutState && state.plan) ? (buildSteps(ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber),state.profile))[workoutState.stepIndex]?.kind || 'ex') : 'ex'; startMusic(phase); } render(); }
      else if (a==='mtrack') { musicTrack=el.dataset.v; const phase = (view==='workout' && workoutState && state.plan) ? (buildSteps(ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber),state.profile))[workoutState.stepIndex]?.kind || 'ex') : 'ex'; syncMusicPhase(phase); render(); }
      else if (a==='toggleauto') { if(workoutState){ workoutState.autoFlow=!workoutState.autoFlow; render(); } }
      else if (a==='restgo') {
        if (workoutState && typeof workoutState.restTarget==='number') {
          const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber), state.profile);
          const targetStep = buildSteps(d)[workoutState.restTarget];
          goToWorkoutStep(workoutState.restTarget, !!(workoutState.autoFlow && targetStep && targetStep.kind==='stretch'));
        }
      }
      else if (a==='startday') {
        const dn=Number(el.dataset.v);
        const d = ensureGuidedDay(state.plan.days.find(x=>x.dayNumber===dn), state.profile);
        const steps = buildSteps(d);
        stopTimer(); stopFlow(); activeTimer=null; flowTimer=null;
        workoutState = {dayNumber:dn, stepIndex:0, tab:'reg', moveIdx:0, setsBySlot:{}, restOpen:false, restMode:'set_rest', restTarget:null, restFromEx:null, restFromW:null, restSec:60, skippedSlotIds:[], deloadSession:!!state.deloadMode, autoFlow:true};
        view='workout';
        if (steps[0] && steps[0].kind==='warmup') {
          const go = guidedOffsets(steps[0].moves, true);
          flowTimer = {id:'flow-'+dn+'-warmup', elapsed:0, total:go.total, running:true, finished:false, lastIdx:0, lastHalf:null, withPrep:true, kind:'warmup'};
          runFlowTick(steps[0].moves);
        }
        render(); window.scrollTo(0,0);
      }
      else if (a==='wexit') { stopTimer(); stopFlow(); activeTimer=null; flowTimer=null; view='plan'; render(); }
      else if (a==='wmove') { stopTimer(); activeTimer=null; workoutState.moveIdx=Number(el.dataset.v); render(); }
      else if (a==='wtab') { workoutState.tab=el.dataset.v; render(); }
      else if (a==='wskip') {
        const sl=el.dataset.sl;
        const arr=workoutState.skippedSlotIds||[];
        workoutState.skippedSlotIds = arr.includes(sl)?arr.filter(x=>x!==sl):[...arr,sl];
        render();
      }
      else if (a==='wrir') {
        const sl=el.dataset.sl, i=Number(el.dataset.i), v=el.dataset.v;
        const d=effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
        const pe=d.exercises.find(x=>x.slotId===sl);
        const arr=ensureSets(pe);
        arr[i].rir = arr[i].rir===v ? null : v;
        render();
      }
      else if (a==='quickswap') {
        const dn=Number(el.dataset.dn), sl=el.dataset.sl, newId=el.dataset.ex;
        const d=state.plan.days.find(x=>x.dayNumber===dn);
        const pe=d.exercises.find(x=>x.slotId===sl);
        const nex=getEx(newId);
        if (pe && nex) {
          pe.exerciseId=newId; pe.unit=nex.unit; pe.suggestedWeight=calcW(nex,state.profile.level,state.profile.goal);
          if (workoutState && workoutState.setsBySlot[pe.slotId]) delete workoutState.setsBySlot[pe.slotId];
          saveState(); notify('Subiste a '+nex.name+'.');
        }
      }
      else if (a==='wprev') { stopTimer(); stopFlow(); activeTimer=null; flowTimer=null; if(workoutState.stepIndex===0){view='plan';}else workoutState.stepIndex--; render(); window.scrollTo(0,0); }
      else if (a==='wnext') {
        const d = effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
        const steps = buildSteps(d);
        if (workoutState.stepIndex < steps.length-1) {
          const nextStep = steps[workoutState.stepIndex+1];
          goToWorkoutStep(workoutState.stepIndex+1, !!(workoutState.autoFlow && nextStep && nextStep.kind==='stretch'));
        } else {
          finishWorkoutSession();
        }
      }
      else if (a==='wstep') {
        const sl=el.dataset.sl, i=Number(el.dataset.i), f=el.dataset.f, dl=Number(el.dataset.d);
        const d=effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
        const pe=d.exercises.find(x=>x.slotId===sl);
        const arr=ensureSets(pe);
        arr[i][f] = f==='weight'?Math.min(10,Math.max(0,Math.round((arr[i][f]+dl)*2)/2)):Math.max(1,arr[i][f]+dl);
        render();
      }
      else if (a==='wdone') {
        const sl=el.dataset.sl, i=Number(el.dataset.i), rs=Number(el.dataset.rest);
        const d=effectiveDay(state.plan.days.find(x=>x.dayNumber===workoutState.dayNumber));
        const steps=buildSteps(d);
        const pe=d.exercises.find(x=>x.slotId===sl);
        const ex=getEx(pe.exerciseId);
        const arr=ensureSets(pe);
        arr[i].done = !arr[i].done;
        if (arr[i].done) {
          const allDone = arr.every(s=>s.done);
          const nextIdx = workoutState.stepIndex+1;
          if (allDone && workoutState.autoFlow && nextIdx < steps.length) {
            const nxtStep = steps[nextIdx];
            const dur = nxtStep.kind==='rope' ? Math.min(rs, 20) : rs;
            workoutState.restOpen=true; workoutState.restMode='block_transition'; workoutState.restSec=dur;
            workoutState.restTarget=nextIdx; workoutState.restFromEx=ex.id;
            workoutState.restFromW=ex.isWeighted ? arr[i].weight : null;
            startTimer('rest',dur,'Empieza en',true);
          } else {
            const nu = arr.findIndex(s=>!s.done);
            workoutState.restOpen=true; workoutState.restMode='set_rest'; workoutState.restSec=rs;
            workoutState.restTarget=null; workoutState.nextSetNum=nu>=0?nu+1:arr.length; workoutState.totalSets=arr.length;
            startTimer('rest',rs,'Descanso',true);
          }
        }
        render();
      }
      else if (a==='openrest') { const rs=Number(el.dataset.v); workoutState.restOpen=true; workoutState.restMode='set_rest'; workoutState.restSec=rs; startTimer('rest',rs,'Descanso',true); render(); }
      else if (a==='closerest') { stopTimer(); activeTimer=null; workoutState.restOpen=false; workoutState.restMode='set_rest'; workoutState.restTarget=null; render(); }
      else if (a==='ttog') { if(activeTimer){ if(activeTimer.running){stopTimer();activeTimer.running=false;}else{if(activeTimer.remaining===0)activeTimer.remaining=activeTimer.total;runTick();} render(); } }
      else if (a==='trst') { stopTimer(); const s=Number(el.dataset.v); if(activeTimer){activeTimer.remaining=s;activeTimer.total=s;activeTimer.running=false;} render(); }
      else if (a==='tadj') { if(activeTimer){activeTimer.remaining=Math.max(0,activeTimer.remaining+Number(el.dataset.v));activeTimer.total=Math.max(activeTimer.total,activeTimer.remaining);} render(); }
      else if (a==='openswap') { swapCtx={dayNumber:Number(el.dataset.dn),slotId:el.dataset.sl,exerciseId:el.dataset.ex}; render(); }
      else if (a==='closeswap') { if(ev.target===el || el.tagName==='BUTTON'){ swapCtx=null; render(); } }
      else if (a==='doswap') {
        const newId=el.dataset.ex, d=state.plan.days.find(x=>x.dayNumber===swapCtx.dayNumber);
        const pe=d.exercises.find(x=>x.slotId===swapCtx.slotId);
        const nex=getEx(newId);
        pe.exerciseId=newId; pe.unit=nex.unit; pe.suggestedWeight=calcW(nex,state.profile.level,state.profile.goal);
        if (workoutState && workoutState.setsBySlot[pe.slotId]) delete workoutState.setsBySlot[pe.slotId];
        swapCtx=null; saveState(); notify('Ejercicio cambiado por '+nex.name+'.');
      }
      else if (a==='pmet') { progressMetric=el.dataset.v; render(); }
      else if (a==='retake') { isRetake=true; quizDraft=Object.assign({injurySeverity:'leve',startDate:state.startDate||todayIso()}, JSON.parse(JSON.stringify(state.profile))); quizStep=1; view='quiz'; render(); }
      else if (a==='testalert') { chime(); notify('Alerta probada.'); }
      else if (a==='clearask') { confirmClearAll=true; render(); }
      else if (a==='clearno') { confirmClearAll=false; render(); }
      else if (a==='clearyes') { stopTimer(); stopFlow(); stopMusic(); activeTimer=null; flowTimer=null; localStorage.removeItem(STORAGE_KEY); state={profile:null,plan:null,startDate:todayIso(),weekly:{completedDays:[],completedWeeks:0,lastResetAt:new Date().toISOString()},history:[],draft:null,deloadMode:false,readiness:null,settings:{soundEnabled:true,vibrationEnabled:true}}; confirmClearAll=false; quizStep=0; isRetake=false; view='quiz'; render(); }
    });
  }
  render();
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(state: AppState): void {
  const html = buildStandaloneHtml(state);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'forja-5d.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
