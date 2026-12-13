import { FLEX_EX, FLEX_PHASES } from './flexdata.js';

export const SWITCH_SEC = 5;
const CHANGE_SEC = 10;

const round5 = v => Math.round(v / 5) * 5;

function prepItems(phase, intense) {
  return FLEX_PHASES[phase].items.map(it => {
    const hold = it.fixed || intense ? it.hold : Math.max(20, round5(it.hold * 0.7));
    return { ...it, base: hold, hold, sets: it.sets || 1, pnf: intense && !!it.pnf, on: true, bonus: !!it.tight };
  });
}

function stepsOf(items, tightSide) {
  const steps = [];
  items.filter(i => i.on).forEach(it => {
    const ex = FLEX_EX[it.ex];
    for (let s = 0; s < it.sets; s++) {
      if (ex.sides) {
        steps.push({ ex: it.ex, side: 'droit', dur: it.hold, pnf: it.pnf, set: s + 1, sets: it.sets });
        steps.push({ ex: it.ex, side: 'gauche', dur: it.hold, pnf: it.pnf, set: s + 1, sets: it.sets });
      } else {
        steps.push({ ex: it.ex, side: null, dur: it.hold, pnf: it.pnf, set: s + 1, sets: it.sets });
      }
    }
    if (it.bonus && tightSide && ex.sides) {
      steps.push({ ex: it.ex, side: tightSide, dur: it.hold, pnf: it.pnf, bonus: true });
    }
  });
  return steps;
}

export function estimateSec(steps) {
  const exCount = steps.reduce((a, s, i) => a + (i === 0 || steps[i - 1].ex !== s.ex ? 1 : 0), 0);
  return steps.reduce((a, s) => a + s.dur + SWITCH_SEC, 0) + exCount * CHANGE_SEC;
}

function scale(items, f, min, filter = () => true) {
  let changed = false;
  items.filter(i => i.on && !i.fixed && filter(i)).forEach(i => {
    const lo = i.min || min;
    const v = Math.max(lo, round5(i.base * f));
    if (v < i.hold) { i.hold = v; changed = true; }
  });
  return changed;
}

export function buildRoutine(phase, minutes, intense, tightSide) {
  const items = prepItems(phase, intense);
  const side = phase === 'lateral' ? tightSide : null;
  const budget = minutes * 60;
  const est = () => estimateSec(stepsOf(items, side));
  const notes = [];
  const drop = p => () => {
    const t = items.filter(i => i.on && i.prio === p).pop();
    if (!t) return false;
    t.on = false;
    notes.push('Retiré : ' + FLEX_EX[t.ex].name);
    return true;
  };
  const steps = [
    drop(4),
    drop(3),
    () => scale(items, 0.85, 25) && (notes.push('Maintiens raccourcis'), true),
    () => scale(items, 0.7, 25) && (notes.push('Maintiens raccourcis'), true),
    () => { const t = items.find(i => i.on && i.bonus); if (!t) return false; t.bonus = false; return true; },
    () => { const t = items.find(i => i.on && i.sets > 1); if (!t) return false; t.sets -= 1; return true; },
    drop(2),
    () => scale(items, 0.55, 20) && (notes.push('Maintiens raccourcis'), true)
  ];
  for (const st of steps) {
    let guard = 0;
    while (est() > budget && guard++ < 20) if (!st()) break;
    if (est() <= budget) break;
  }
  if (est() < budget - 90) {
    const cap = intense ? 90 : 60;
    let grewAny = false;
    for (let round = 0; round < 6; round++) {
      let grew = false;
      items.filter(i => i.on && !i.fixed && i.prio <= 2 && i.ex !== 'echauffement').forEach(i => {
        const prev = i.hold;
        i.hold = Math.min(Math.max(cap, i.base), round5(i.hold * 1.15) + (round5(i.hold * 1.15) === i.hold ? 5 : 0));
        if (est() > budget) i.hold = prev;
        if (i.hold > prev) { grew = true; grewAny = true; }
      });
      if (!grew) break;
    }
    const t = items.find(i => i.on && i.pnf && i.sets === 1);
    if (t) {
      t.sets = 2;
      if (est() > budget) t.sets = 1;
    }
    if (grewAny) notes.push('Maintiens allongés pour profiter de ton temps');
    if (!intense && est() < budget - 60) notes.push('Jour doux : routine volontairement plus légère');
  }
  const out = stepsOf(items, side);
  return { phase, minutes, intense, steps: out, est: estimateSec(out), notes: [...new Set(notes)] };
}

export function tightSideFrom(measure) {
  if (!measure || measure.lg == null || measure.ld == null) return null;
  if (measure.lg - measure.ld >= 2) return 'gauche';
  if (measure.ld - measure.lg >= 2) return 'droit';
  return null;
}

export function nextIntense(logs) {
  const last = logs[0];
  if (!last) return true;
  const sameDay = new Date(last.date).toDateString() === new Date().toDateString();
  return sameDay ? last.intense : !last.intense;
}

export function pnfCues(dur) {
  if (dur < 40) return [Math.round(dur / 2) - 3];
  return [Math.round(dur / 3), Math.round((2 * dur) / 3)];
}
