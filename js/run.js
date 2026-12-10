import { ZONES, RUN_WEEKS, RUN_EXTRA, RUN_MAINT } from './rundata.js';

const DAY = 86400000;
const WEEK = 7 * DAY;

export function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function mondayOf(ts) {
  const d = new Date(startOfDay(ts));
  const wd = (d.getDay() + 6) % 7;
  return d.getTime() - wd * DAY;
}

export function fmtPace(sec) {
  if (!isFinite(sec) || sec <= 0) return '–';
  sec = Math.round(sec);
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

export function fmtDur(sec) {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h) return h + ' h ' + String(m).padStart(2, '0');
  return m + ' min' + (s ? ' ' + String(s).padStart(2, '0') : '');
}

export function fmtMin(min) {
  if (!Number.isInteger(min)) return Math.floor(min) + ' min ' + String(Math.round((min % 1) * 60)).padStart(2, '0');
  if (min < 60) return min + ' min';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '');
}

export function hrMax(run) {
  return run.hrMax || Math.round(208 - 0.7 * run.age);
}

export function paces(run) {
  const p = run.refPace;
  return {
    ef: [p + 70, p + 100],
    tempo: [p + 3, p + 18],
    rapide: [p - 42, p - 32]
  };
}

export function zoneInfo(run, z) {
  const Z = ZONES[z];
  const pc = paces(run)[z];
  const max = hrMax(run);
  return {
    label: Z.label,
    talk: Z.talk,
    pace: pc ? fmtPace(pc[0]) + ' – ' + fmtPace(pc[1]) + ' /km' : null,
    hr: Z.hr ? Math.round(max * Z.hr[0]) + ' – ' + Math.round(max * Z.hr[1]) + ' bpm' : null
  };
}

function stepsMin(steps) {
  return steps.reduce((a, s) => {
    if (s.rep) return a + s.rep * (s.on.min + s.off.min);
    if (s.acc) return a + s.acc * 0.75;
    return a + (s.min || 0);
  }, 0);
}

export function sessionMin(sess) {
  return Math.round(stepsMin(sess.steps));
}

function capLongs(weeks) {
  let max = 0;
  return weeks.map(w => {
    const i = w.sessions.findIndex(se => se.kind === 'longue' && se.steps[0].z === 'ef');
    if (i < 0) return w;
    const min = w.sessions[i].steps[0].min;
    const lim = max ? max + 15 : min;
    const v = Math.min(min, lim);
    max = Math.max(max, v);
    if (v === min) return w;
    const sessions = w.sessions.slice();
    sessions[i] = { ...sessions[i], steps: [{ z: 'ef', min: v }] };
    return { ...w, sessions };
  });
}

export function buildPlan(n) {
  return capLongs(rawPlan(n));
}

function rawPlan(n) {
  const base = RUN_WEEKS;
  if (!n) {
    const out = base.slice(0, 13);
    for (let i = 0; i < 12; i++) out.push(RUN_EXTRA[i % RUN_EXTRA.length]);
    return out;
  }
  if (n >= base.length) {
    const extra = n - base.length;
    const out = base.slice(0, 11);
    for (let i = 0; i < extra; i++) out.push(RUN_EXTRA[i % RUN_EXTRA.length]);
    return out.concat(base.slice(11));
  }
  if (n <= 5) return base.slice(0, Math.max(0, n - 2)).concat(base.slice(base.length - Math.min(2, n)));
  const middle = base.slice(3, base.length - 2);
  const m = n - 5;
  const picked = Array.from({ length: m }, (_, i) => middle[m === 1 ? 0 : Math.round(i * (middle.length - 1) / (m - 1))]);
  return base.slice(0, 3).concat(picked, base.slice(base.length - 2));
}

export function planState(run, now = Date.now()) {
  if (!run.resumeDate) return null;
  const start = mondayOf(run.resumeDate);
  const elapsed = Math.max(0, Math.floor((mondayOf(now) - start) / WEEK));
  let n = null;
  let raceIdx = null;
  if (run.raceDate) {
    raceIdx = Math.floor((mondayOf(run.raceDate) - start) / WEEK);
    if (raceIdx >= 1) n = raceIdx + 1;
  }
  const plan = buildPlan(n);
  let idx = elapsed - run.offset;
  let after = false;
  if (n) {
    const toRace = raceIdx - elapsed;
    if (toRace < 0) after = true;
    else if (toRace <= 1) idx = n - 1 - toRace;
    else idx = Math.min(idx, n - 3);
  }
  idx = Math.max(0, idx);
  let week;
  if (after) week = RUN_MAINT[(elapsed - raceIdx) % RUN_MAINT.length];
  else if (idx >= plan.length) week = RUN_MAINT[(idx - plan.length) % RUN_MAINT.length];
  else week = plan[idx];
  const weekStart = mondayOf(now);
  return {
    plan, idx, n, week, after, elapsed,
    total: n || null,
    weekStart,
    daysToRace: run.raceDate ? Math.ceil((startOfDay(run.raceDate) - startOfDay(now)) / DAY) : null
  };
}

export function weekLogs(run, weekStart) {
  return run.logs.filter(l => l.date >= weekStart && l.date < weekStart + WEEK);
}

export function adaptPace(run) {
  const ef = run.logs.filter(l => l.easy && !l.adapted).slice(0, 3);
  if (ef.length < 2) return null;
  if (ef.length === 3 && ef.every(l => l.feel === 'facile' && l.pain === 'aucune')) {
    run.refPace = Math.max(240, run.refPace - 5);
    ef.forEach(l => { l.adapted = true; });
    return 'Tes sorties en endurance sont faciles : allures accélérées de 5 s/km.';
  }
  const hard = ef.slice(0, 2);
  if (hard.length === 2 && hard.every(l => l.feel === 'dur')) {
    run.refPace = Math.min(600, run.refPace + 5);
    hard.forEach(l => { l.adapted = true; });
    return 'Tes sorties en endurance sont dures : allures ralenties de 5 s/km.';
  }
  return null;
}

export function refFrom(distKm, sec) {
  const p = sec / distKm;
  const t10 = sec * Math.pow(10 / distKm, 1.06);
  return Math.round((t10 / 10 + p) / 2);
}

export function weeklyKm(run, weeks = 12, now = Date.now()) {
  const start = mondayOf(now);
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const ws = start - i * WEEK;
    const km = weekLogs(run, ws).reduce((a, l) => a + (l.dist || 0), 0);
    out.push({ t: ws, y: Math.round(km * 10) / 10 });
  }
  return out;
}
