import { EXERCISES, SESSIONS, PHASES } from './data.js';

const WORK_SEC = 45;
const SETUP_SEC = 75;

export function baseRest(exId, prio) {
  const ex = EXERCISES[exId];
  const m = ex.muscles;
  if (ex.type === 'compound') return prio === 1 ? 150 : 120;
  if (['deltLat', 'deltPost', 'abdos', 'obliques', 'mollets', 'moyenFessier', 'adducteurs'].some(x => m.includes(x))) return 60;
  return 75;
}

function phaseSets(item, phase) {
  const ex = EXERCISES[item.ex];
  if (phase === 'seche') return Math.max(2, item.sets - 1);
  if (phase === 'maintien' && ex.type === 'iso' && item.prio >= 3 && item.sets >= 3) return item.sets - 1;
  return item.sets;
}

export function buildItems(session, phase, withApproach = true) {
  const seen = new Set();
  let first = true;
  return session.items.map((it, idx) => {
    const ex = EXERCISES[it.ex];
    let approach = 0;
    if (ex.type === 'compound') {
      const fresh = ex.muscles.some(m => !seen.has(m));
      if (!withApproach) approach = 0;
      else if (first) { approach = 3; first = false; }
      else if (fresh) approach = 1;
      ex.muscles.forEach(m => seen.add(m));
    }
    return {
      key: it.ex + '-' + idx,
      ex: it.ex,
      origEx: it.ex,
      baseSets: phaseSets(it, phase),
      sets: phaseSets(it, phase),
      reps: it.reps.slice(),
      prio: it.prio,
      rest: baseRest(it.ex, it.prio),
      tech: it.tech || null,
      approach,
      status: 'todo',
      done: []
    };
  });
}

export function itemSeconds(it) {
  const work = EXERCISES[it.ex].uni ? WORK_SEC * 2 : WORK_SEC;
  const remaining = it.sets - it.done.length;
  if (remaining <= 0) return 0;
  const approachSec = it.done.length === 0 ? it.approach * 75 : 0;
  const setup = it.done.length === 0 ? SETUP_SEC : 0;
  return setup + approachSec + remaining * work + Math.max(0, remaining - 1) * it.rest + it.rest * 0.5;
}

export function warmupSeconds(settings) {
  return settings.warmupCardio * 60;
}

export function estimate(items, withWarmup, settings) {
  const active = items.filter(i => i.status !== 'dropped' && i.status !== 'done');
  let s = active.reduce((a, i) => a + itemSeconds(i), 0);
  if (withWarmup) s += warmupSeconds(settings);
  return s;
}

function pending(items) {
  return items.filter(i => i.status === 'todo' || i.status === 'active');
}

function cutSteps(items) {
  const steps = [];
  const byPrioDesc = p => pending(items).filter(i => i.prio === p).reverse();
  steps.push(() => {
    const t = byPrioDesc(4).find(i => i.status === 'todo');
    if (!t) return null;
    t.status = 'dropped';
    return 'Retiré : ' + EXERCISES[t.ex].name;
  });
  steps.push(() => {
    const cand = pending(items).filter(i => {
      const min = EXERCISES[i.ex].type === 'compound' ? 105 : 50;
      return i.rest > min;
    });
    if (!cand.length) return null;
    cand.forEach(i => {
      const ex = EXERCISES[i.ex];
      i.rest = ex.type === 'compound' ? Math.max(105, i.rest - 30) : Math.max(50, i.rest - 15);
    });
    return 'Récupérations raccourcies';
  });
  for (const p of [3, 2]) {
    steps.push(() => {
      const t = byPrioDesc(p).find(i => i.sets > Math.max(2, i.done.length + 1));
      if (!t) return null;
      t.sets -= 1;
      return '1 série en moins : ' + EXERCISES[t.ex].name;
    });
  }
  steps.push(() => {
    const t = byPrioDesc(3).find(i => i.status === 'todo');
    if (!t) return null;
    t.status = 'dropped';
    return 'Retiré : ' + EXERCISES[t.ex].name;
  });
  steps.push(() => {
    const t = byPrioDesc(1).find(i => i.sets > Math.max(2, i.done.length + 1));
    if (!t) return null;
    t.sets -= 1;
    return '1 série en moins : ' + EXERCISES[t.ex].name;
  });
  steps.push(() => {
    const t = byPrioDesc(2).find(i => i.status === 'todo');
    if (!t) return null;
    t.status = 'dropped';
    return 'Retiré : ' + EXERCISES[t.ex].name;
  });
  steps.push(() => {
    const t = pending(items).find(i => i.approach > 2 && i.done.length === 0);
    if (!t) return null;
    t.approach = 2;
    return 'Échauffement spécifique raccourci';
  });
  return steps;
}

export function shrinkToFit(items, budgetSec, withWarmup, settings) {
  const notes = [];
  const steps = cutSteps(items);
  for (const step of steps) {
    let guard = 0;
    while (estimate(items, withWarmup, settings) > budgetSec && guard < 30) {
      const n = step();
      if (!n) break;
      if (!notes.includes(n)) notes.push(n);
      guard++;
    }
    if (estimate(items, withWarmup, settings) <= budgetSec) break;
  }
  return notes;
}

export function growToFit(items, budgetSec, withWarmup, settings) {
  const notes = [];
  const order = pending(items)
    .filter(i => i.prio <= 2)
    .sort((a, b) => {
      const glute = id => EXERCISES[id].muscles.some(m => m === 'fessiers' || m === 'moyenFessier') ? 0 : 1;
      const la = glute(a.ex);
      const lb = glute(b.ex);
      return la - lb || a.prio - b.prio;
    });
  for (const it of order) {
    if (it.sets >= it.baseSets + 1 || it.sets >= 5) continue;
    it.sets += 1;
    if (estimate(items, withWarmup, settings) > budgetSec) { it.sets -= 1; continue; }
    notes.push('+1 série : ' + EXERCISES[it.ex].name);
  }
  return notes;
}

export function planSession(sessionIndex, minutes, settings) {
  const session = SESSIONS[sessionIndex];
  const items = buildItems(session, settings.phase, !!settings.approach);
  const budget = minutes * 60;
  let notes = shrinkToFit(items, budget, true, settings);
  if (!notes.length && settings.phase !== 'seche' && estimate(items, true, settings) < budget - 6 * 60) {
    notes = growToFit(items, budget - 2 * 60, true, settings);
  }
  return { sessionIndex, sessionId: session.id, name: session.name, minutes, items, notes };
}

export function roundTo(w, inc) {
  if (!inc) return Math.round(w * 2) / 2;
  return Math.max(0, Math.round(w / inc) * inc);
}

export function incFor(exId, settings) {
  return settings.increments[EXERCISES[exId].equip] || 2.5;
}

export function clampLoad(exId, w, settings) {
  const ex = EXERCISES[exId];
  let v = roundTo(w, incFor(exId, settings));
  if (ex.equip === 'haltere') v = Math.min(v, settings.maxDumbbell);
  return Math.max(0, Math.round(v * 100) / 100);
}

export function e1rm(w, reps, rir = 0) {
  return w * (1 + (reps + rir) / 30);
}

export function targetRir(settings, exId) {
  const ph = PHASES[settings.phase];
  const ex = EXERCISES[exId];
  if (ex.type === 'iso') return Math.max(0, ph.rir - 1);
  return ph.rir;
}

export function nextSetLoad(item, set, calibrating, settings) {
  const ex = EXERCISES[item.ex];
  const inc = incFor(item.ex, settings);
  const [lo, hi] = item.reps;
  const tr = targetRir(settings, item.ex);
  if (calibrating && !ex.bw && set.w > 0) {
    const mid = Math.round((lo + hi) / 2);
    const est = e1rm(set.w, set.reps, set.rir);
    return clampLoad(item.ex, est / (1 + (mid + tr) / 30), settings);
  }
  const capacity = set.reps + set.rir;
  if (capacity >= hi + tr + 6) return clampLoad(item.ex, set.w + 2 * inc, settings);
  if (capacity >= hi + tr + 3) return clampLoad(item.ex, set.w + inc, settings);
  if (set.reps < lo - 1 && set.rir <= 1) return clampLoad(item.ex, set.w - inc, settings);
  return set.w;
}

export function nextSessionLoad(item, settings) {
  const sets = item.done;
  if (!sets.length) return null;
  const ex = EXERCISES[item.ex];
  const inc = incFor(item.ex, settings);
  const [lo, hi] = item.reps;
  const tr = targetRir(settings, item.ex);
  const ref = sets.reduce((a, s) => (e1rm(s.w, s.reps, s.rir) > e1rm(a.w, a.reps, a.rir) ? s : a), sets[0]);
  const capacity = ref.reps + ref.rir;
  let w = ref.w;
  if (capacity >= hi + tr + 4) w += 2 * inc;
  else if (capacity >= hi + tr) w += inc;
  else if (ref.reps < lo) w -= inc;
  if (ex.bw) w = Math.max(0, w);
  return { w: clampLoad(item.ex, w, settings), reps: ref.reps, rir: ref.rir, date: Date.now() };
}

export function approachSets(item, workW, settings) {
  if (!item.approach) return [];
  if (EXERCISES[item.ex].bw) {
    return item.approach >= 2
      ? [{ txt: '1 série facile de 5 reps sans lest', w: null }]
      : [];
  }
  if (!workW) {
    return [{ txt: item.approach >= 2 ? '2 à 3 séries légères de 8 → 3 reps en montant la charge' : '1 série légère de 5 reps', w: null }];
  }
  const scheme = item.approach >= 3
    ? [[0.5, 8], [0.7, 5], [0.85, 2]]
    : item.approach === 2 ? [[0.55, 6], [0.8, 3]] : [[0.7, 4]];
  return scheme.map(([p, r]) => ({ w: clampLoad(item.ex, workW * p, settings), reps: r }));
}

export function weeklySets(history, sinceTs) {
  const counts = {};
  history.filter(h => h.date >= sinceTs).forEach(h => {
    h.exercises.forEach(e => {
      const ex = EXERCISES[e.ex];
      if (!ex) return;
      ex.muscles.forEach(m => { counts[m] = (counts[m] || 0) + e.sets.length; });
      ex.secondary.forEach(m => { counts[m] = (counts[m] || 0) + e.sets.length * 0.5; });
    });
  });
  return counts;
}
