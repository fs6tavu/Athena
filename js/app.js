import { EXERCISES, SESSIONS, PHASES, EQUIP, MUSCLES, VOLUME_GROUPS, SIDE, CARDIO } from './data.js';
import * as store from './store.js';
import {
  planSession, estimate, shrinkToFit, nextSetLoad, nextSessionLoad, approachSets,
  clampLoad, incFor, targetRir, e1rm, weeklySets, baseRest
} from './engine.js';
import { bodySvg } from './body.js';
import { unlockAudio, tick, done as doneSound } from './audio.js';
import { lineChart, bindChartTips, volumeBars } from './charts.js';
import { FEEL, PAIN } from './rundata.js';
import {
  planState, buildPlan, weekLogs, zoneInfo, hrMax, sessionMin, fmtMin, fmtPace, fmtDur,
  adaptPace, refFrom, weeklyKm, startOfDay
} from './run.js';
import { FLEX_EX, FLEX_PHASES } from './flexdata.js';
import { buildRoutine, tightSideFrom, nextIntense, pnfCues, SWITCH_SEC } from './flex.js';

let S = store.load();
let view = S.current ? 'workout' : 'home';
let preview = null;
let pickSession = null;
let sheet = null;
let toast = null;
let progressEx = null;
let libDetail = null;
let wakeLock = null;
let lastBeep = null;
let flexIntense = null;
let flexShowHome = false;
let flexExplainOpen = null;
let flexLastSec = null;
let flexLastPnf = null;
let flexMSel = 'lg';

const app = document.getElementById('app');
const save = () => store.save(S);

const fmtKg = v => (Math.round(v * 100) / 100).toString().replace('.', ',');
const mmss = s => {
  s = Math.max(0, Math.round(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const mins = s => Math.round(s / 60);
const dateFr = ts => {
  const t = new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const ytUrl = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

function loadLabel(exId, w) {
  const ex = EXERCISES[exId];
  if (ex.bw) return w > 0 ? '+' + fmtKg(w) + ' kg de lest' : 'Poids du corps';
  if (w == null) return 'À trouver';
  return fmtKg(w) + ' kg' + (ex.perHand ? ' / haltère' : '');
}

const SIDE_HINT = {
  jambe: 'Toutes les reps d’une jambe, puis l’autre jambe.',
  bras: 'Toutes les reps d’un bras, puis l’autre bras.',
  cote: 'Compte les reps d’un seul côté.'
};

function repsHint(exId) {
  const ex = EXERCISES[exId];
  if (ex.uni) return SIDE_HINT[ex.uni];
  if (ex.perHand) return 'Un haltère dans chaque main.';
  return '';
}

function sideTag(exId) {
  const ex = EXERCISES[exId];
  return ex.uni ? `<p class="perside">${SIDE[ex.uni].toUpperCase()}</p>` : '';
}

function cardioName() {
  return (CARDIO[S.settings.cardioType] || CARDIO.elliptique).toLowerCase();
}

function rirText(r) {
  if (r <= 0) return 'jusqu’à l’échec (plus aucune rep possible)';
  if (r === 1) return 'il doit te rester ~1 rep en réserve';
  return 'il doit te rester ~' + r + ' reps en réserve';
}

function flash(msg) {
  toast = msg;
  render();
  clearTimeout(flash.t);
  flash.t = setTimeout(() => { toast = null; render(); }, 3500);
}

async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) {
    wakeLock = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (S.current || S.flexCur)) keepAwake(true);
  if (document.visibilityState === 'visible') render();
});

function nav() {
  const tabs = [['home', 'Muscu', 'M4 12h16M4 6h16M4 18h10'], ['run', 'Course', 'M14 4.5a1.5 1.5 0 1 0 0 .1M7 21l3-6 3 2v4M5 12l3-3 4 1 3 3 3 1'], ['flex', 'Souplesse', 'M12 4.5a1.5 1.5 0 1 0 0 .1M3 20l5-6h8l5 6M9 14l3-6 3 6'], ['history', 'Historique', 'M12 7v5l3 3M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'], ['progress', 'Progrès', 'M4 19l5-6 4 3 7-9'], ['settings', 'Réglages', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12l2-1-2-4-2 1-2-2V4h-4v2L9 8 7 7l-2 4 2 1v0l-2 1 2 4 2-1 2 2v2h4v-2l2-2 2 1 2-4z']];
  const cur = view === 'workout' || view === 'preview' ? 'home' : view === 'library' ? 'settings' : view;
  return `<nav class="tabs">${tabs.map(([v, l, d]) => `<button data-a="nav" data-v="${v}" class="${cur === v ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${l}</span></button>`).join('')}</nav>`;
}

function homeView() {
  const st = S.settings;
  const idx = pickSession ?? (S.rotation % SESSIONS.length);
  const sess = SESSIONS[idx];
  const ph = PHASES[st.phase];
  const last = S.history[0];
  const resume = S.current ? `<div class="card accent"><h3>Séance en cours</h3><p>${S.current.name}</p><button class="btn primary" data-a="resume">Reprendre</button></div>` : '';
  return `
    <header class="top"><h1 class="brand"><img src="icons/icon-192.png" alt="">ATHÉNA</h1><button class="chip" data-a="nav" data-v="settings">${ph.short}</button></header>
    ${resume}
    <section class="card">
      <p class="label">${pickSession != null ? 'Séance choisie' : 'Prochaine séance'}</p>
      <h2>Séance ${sess.id} · ${sess.name}</h2>
      <p class="muted small">Rotation A → B → C → D, sans jours fixes.${last ? ' Dernière : ' + last.sessionId + ', ' + dateFr(last.date).toLowerCase() + '.' : ''}</p>
      <div class="seg">${SESSIONS.map((s, i) => `<button data-a="pick" data-i="${i}" class="${i === idx ? 'on' : ''}">${s.id}</button>`).join('')}</div>
    </section>
    <section class="card">
      <p class="label">Temps disponible</p>
      <div class="timepick">
        <button class="round" data-a="time" data-d="-5">−</button>
        <div class="big">${st.lastTime}<small> min</small></div>
        <button class="round" data-a="time" data-d="5">+</button>
      </div>
      <div class="chips">${[45, 60, 75, 90, 105].map(m => `<button class="chip ${st.lastTime === m ? 'on' : ''}" data-a="timeset" data-m="${m}">${m}</button>`).join('')}</div>
    </section>
    <button class="btn primary big-btn" data-a="prepare">Préparer la séance</button>
  `;
}

function planRow(it) {
  const ex = EXERCISES[it.ex];
  const l = S.loads[it.ex];
  const dropped = it.status === 'dropped';
  return `<li class="${dropped ? 'dropped' : ''}">
    <div><strong>${ex.name}</strong><span class="muted small">${dropped ? 'retiré pour tenir le temps' : `${it.sets} × ${it.reps[0]}–${it.reps[1]}${ex.uni ? ' ' + SIDE[ex.uni] : ''} · récup ${mmss(it.rest)}`}</span></div>
    <span class="load">${dropped ? '' : loadLabel(it.ex, l ? l.w : (ex.bw ? 0 : null))}</span>
  </li>`;
}

function previewView() {
  const p = preview;
  const est = estimate(p.items, true, S.settings);
  return `
    <header class="top"><button class="back" data-a="nav" data-v="home">‹</button><h1>Séance ${p.sessionId}</h1><span></span></header>
    <section class="card">
      <h2>${p.name}</h2>
      <p class="muted">Durée estimée : <strong>${mins(est)} min</strong> pour ${p.minutes} min disponibles · ${PHASES[S.settings.phase].label}</p>
      ${p.notes.length ? `<div class="notes"><p class="label">Ajustements</p><ul>${p.notes.map(n => `<li>${n}</li>`).join('')}</ul></div>` : ''}
    </section>
    <section class="card">
      <p class="label">Échauffement · ${S.settings.warmupCardio} min</p>
      <p class="small">${S.settings.warmupCardio} min de cardio léger, au choix : elliptique, rameur ou montée de marches.${S.settings.approach ? ' Les séries d’approche sont calculées avant les gros exercices.' : ' Fais la 1re série du 1er exercice un peu plus prudemment.'}</p>
    </section>
    <section class="card"><ul class="plan">${p.items.map(planRow).join('')}</ul></section>
    <button class="btn primary big-btn" data-a="start">Commencer</button>
  `;
}

function curItem() {
  const c = S.current;
  return c.items.find(i => i.key === c.activeKey);
}

function nextTodoKey() {
  const c = S.current;
  const k = c.order.find(key => {
    const it = c.items.find(i => i.key === key);
    return it.status === 'todo' || it.status === 'active';
  });
  return k || null;
}

function curLoadFor(it) {
  const c = S.current;
  if (c.curLoad[it.key] !== undefined) return c.curLoad[it.key];
  const l = S.loads[it.ex];
  if (l) return l.w;
  return EXERCISES[it.ex].bw ? 0 : null;
}

function isCalibrating(it) {
  return !S.loads[it.ex] && !EXERCISES[it.ex].bw && it.done.length === 0;
}

function elapsed() {
  return (Date.now() - S.current.startedAt) / 1000;
}

function warmupView() {
  const c = S.current;
  const w = c.warmup;
  const cardioRunning = c.rest && c.rest.kind === 'cardio';
  return `
    <section class="card">
      <p class="label">${S.settings.approach ? "Étape 1 · " : ""}Cardio léger</p>
      <h2>${S.settings.warmupCardio} min de ${cardioName()}</h2>
      <div class="chips">${Object.entries(CARDIO).map(([k, l]) => `<button class="chip ${S.settings.cardioType === k ? 'on' : ''}" data-a="cardioType" data-v="${k}">${l}</button>`).join('')}</div>
      <p class="small muted">Rythme modéré : tu dois pouvoir parler. Le but est de faire monter la température du corps, pas de te fatiguer.${S.settings.cardioType === 'rameur' ? ' Au rameur, garde le dos droit et ne tire pas trop fort avec les bras (épaule gauche).' : ''}</p>
      ${w.cardio ? '<p class="ok">✓ Fait</p>' : cardioRunning ? '<p class="small">Chrono en cours…</p>' : `<div class="row"><button class="btn" data-a="cardio">Lancer le chrono</button><button class="btn ghost" data-a="cardioDone">Déjà fait</button></div>`}
    </section>
    ${S.settings.approach ? `<section class="card">
      <p class="label">Étape 2 · Séries d’approche</p>
      <p class="small">Elles s’affichent au début de chaque gros exercice, avec les charges calculées.</p>
    </section>` : ''}
    <button class="btn primary big-btn" data-a="warmupDone">Échauffement terminé</button>
  `;
}

function explainBlock(exId, forceOpen) {
  const ex = exId.startsWith('f:') ? FLEX_EX[exId.slice(2)] : EXERCISES[exId];
  const known = S.settings.known[exId];
  if (known && !forceOpen) {
    return `<button class="link" data-a="explain" data-ex="${exId}">Afficher l’explication</button>`;
  }
  return `<div class="explain">
    ${ex.alias ? `<p class="alias">${ex.alias}</p>` : ''}
    <ol class="cues">${ex.cues.map(c => `<li>${c}</li>`).join('')}</ol>
    <div class="bodywrap">${bodySvg(ex.muscles, ex.secondary)}
      <p class="legend"><span class="sw main"></span>Muscle principal <span class="sw sec"></span>Secondaire</p>
    </div>
    <div class="row">
      <a class="btn ghost" href="${ytUrl(ex.yt)}" target="_blank" rel="noopener">▶ Voir une vidéo</a>
      <button class="btn ghost" data-a="known" data-ex="${exId}">${known ? 'Masquer à nouveau' : 'Je connais, masquer'}</button>
    </div>
  </div>`;
}

function exerciseView() {
  const c = S.current;
  const it = curItem();
  if (!it) return '';
  const ex = EXERCISES[it.ex];
  const w = curLoadFor(it);
  const setNo = it.done.length + 1;
  const tr = targetRir(S.settings, it.ex);
  const lastSet = setNo === it.sets;
  const calib = isCalibrating(it);
  const appr = it.done.length === 0 ? approachSets(it, w, S.settings) : [];
  const inc = incFor(it.ex, S.settings);
  const tech = it.tech && lastSet && !calib && S.settings.phase !== 'seche' && !ex.bw
    ? `<div class="tech"><strong>Dernière série en dégressive</strong> : va jusqu’à l’échec, puis baisse à ~${loadLabel(it.ex, clampLoad(it.ex, (w || 0) * 0.75, S.settings))} et continue jusqu’à l’échec, sans repos.</div>` : '';
  const prev = S.loads[it.ex];
  return `
    <section class="card ex">
      <div class="exhead">
        <div>
          <p class="label">${EQUIP[ex.equip]} · ${ex.muscles.map(m => MUSCLES[m]).join(', ')}</p>
          <h2>${ex.name}</h2>
        </div>
        <div class="setcount"><span>${setNo}</span>/${it.sets}<small>série</small></div>
      </div>
      <div class="dots">${Array.from({ length: it.sets }, (_, i) => `<i class="${i < it.done.length ? 'd' : i === it.done.length ? 'c' : ''}"></i>`).join('')}</div>
      <div class="target">
        <div><p class="label">Objectif</p><p class="tv">${it.reps[0]}–${it.reps[1]} reps</p>${sideTag(it.ex)}${repsHint(it.ex) ? `<p class="small hint">${repsHint(it.ex)}</p>` : ''}<p class="small muted">${rirText(lastSet && tr > 0 && ex.type === 'iso' ? 0 : tr)}</p></div>
        <div class="loadbox">
          <p class="label">Charge</p>
          <div class="loadctl">
            <button class="round sm" data-a="load" data-d="-1">−</button>
            <button class="tv loadval" data-a="loadEdit">${loadLabel(it.ex, w)}</button>
            <button class="round sm" data-a="load" data-d="1">+</button>
          </div>
          <p class="small muted">${prev && prev.reps != null ? 'Dernière fois : ' + loadLabel(it.ex, prev.lastW ?? prev.w) + ' × ' + prev.reps : 'Pas : ' + fmtKg(inc) + ' kg'}</p>
        </div>
      </div>
      ${calib ? `<div class="calib"><strong>Calibrage</strong> : on ne connaît pas encore ta charge. Choisis-en une avec laquelle tu ferais ~${it.reps[1]} reps sans forcer. Après la 1re série, l’appli calcule la bonne charge.</div>` : ''}
      ${appr.length ? `<div class="appr"><p class="label">Séries d’approche · 45 s de repos entre chaque</p><ul>${appr.map((a, i) => `<li><label><input type="checkbox" data-a="appr" data-i="${i}" ${(c.apprDone[it.key] || [])[i] ? 'checked' : ''}><span>${a.w != null ? a.reps + ' reps à ' + loadLabel(it.ex, a.w) : a.txt}</span></label></li>`).join('')}</ul></div>` : ''}
      ${tech}
      <button class="btn primary big-btn" data-a="setDone">Série ${setNo} terminée</button>
      <div class="row three">
        <button class="btn ghost sm" data-a="later">Machine prise</button>
        <button class="btn ghost sm" data-a="swap">Remplacer</button>
        <button class="btn ghost sm" data-a="skip">Passer</button>
      </div>
      ${explainBlock(it.ex, c.showExplain === it.ex)}
    </section>
  `;
}

function listBlock() {
  const c = S.current;
  const rows = c.order.map(k => c.items.find(i => i.key === k)).map(it => {
    const ex = EXERCISES[it.ex];
    const st = it.key === c.activeKey ? 'en cours' : it.status === 'done' ? '✓' : it.status === 'dropped' ? 'retiré' : `${it.sets} séries`;
    const can = it.status === 'todo' && it.key !== c.activeKey;
    return `<li class="${it.status}${it.key === c.activeKey ? ' active' : ''}"><button ${can ? `data-a="jump" data-k="${it.key}"` : 'disabled'}><span>${ex.name}</span><em>${st}</em></button></li>`;
  }).join('');
  return `<section class="card"><p class="label">Toute la séance</p><ul class="olist">${rows}</ul><p class="small muted">Touche un exercice pour le faire maintenant.</p></section>`;
}

function workoutView() {
  const c = S.current;
  const el = elapsed();
  const remaining = estimate(c.items, !c.warmup.done, S.settings);
  const left = c.minutes * 60 - el;
  const late = remaining > left + 60;
  const body = !c.warmup.done ? warmupView() : c.activeKey ? exerciseView() + listBlock() : finishView();
  return `
    <header class="top wk">
      <button class="back" data-a="nav" data-v="home">‹</button>
      <div class="clock"><span id="elapsed">${mmss(el)}</span><small>${c.name}</small></div>
      <button class="chip" data-a="endEarly">Finir</button>
    </header>
    <div class="budget ${late ? 'late' : ''}" id="budget">${budgetText(remaining, left)}</div>
    ${c.rest ? restOverlay() : ''}
    ${body}
  `;
}

function budgetText(remaining, left) {
  return `Reste ~${mins(remaining)} min de programme · ${left >= 0 ? mins(left) + ' min disponibles' : 'temps dépassé de ' + mins(-left) + ' min'}`;
}

function finishView() {
  const c = S.current;
  const sets = c.items.reduce((a, i) => a + i.done.length, 0);
  const progs = c.items.filter(i => i.done.length).map(i => {
    const n = nextSessionLoad(i, S.settings);
    const before = i.done[0].w;
    return { it: i, n, before };
  });
  return `
    <section class="card accent">
      <h2>Séance terminée 💪</h2>
      <p>${mins(elapsed())} min · ${sets} séries de travail</p>
    </section>
    <section class="card">
      <p class="label">Prochaine fois</p>
      <ul class="plan">${progs.map(p => {
        const up = p.n.w > p.before ? 'up' : p.n.w < p.before ? 'down' : '';
        return `<li><div><strong>${EXERCISES[p.it.ex].name}</strong><span class="muted small">${p.it.done.map(s => s.reps).join(' · ')} reps</span></div><span class="load ${up}">${loadLabel(p.it.ex, p.n.w)}${up === 'up' ? ' ↑' : up === 'down' ? ' ↓' : ''}</span></li>`;
      }).join('') || '<li>Aucune série enregistrée.</li>'}</ul>
    </section>
    <button class="btn primary big-btn" data-a="finish">Enregistrer et terminer</button>
  `;
}

function restOverlay() {
  const c = S.current;
  if (!c || !c.rest) return '';
  const r = c.rest;
  const left = (r.endAt - Date.now()) / 1000;
  const over = left <= 0;
  const frac = over ? 1 : Math.max(0, Math.min(1, left / r.duration));
  const C = 2 * Math.PI * 88;
  const title = r.kind === 'cardio' ? 'Cardio' : 'Récupération';
  return `<div class="minirest ${over ? 'go' : ''}" id="overlay">
    <div class="mr-main">
      <span class="mr-ring"><svg viewBox="0 0 200 200"><circle class="track" cx="100" cy="100" r="88"/><circle id="ringFill" class="fill" cx="100" cy="100" r="88" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg></span>
      <span class="mr-txt"><b id="ringTxt">${over ? 'GO' : mmss(left)}</b><small>${over ? (r.kind === 'cardio' ? 'Cardio terminé' : 'C’est reparti !') : title}</small>${r.note && !over ? `<small class="mr-note">${r.note}</small>` : ''}</span>
    </div>
    ${over ? '' : '<button class="btn ghost sm" data-a="restAdj" data-d="15">+15 s</button>'}
    <button class="btn primary sm" data-a="restEnd">${over ? 'OK' : 'Passer'}</button>
  </div>`;
}

function sheetView() {
  if (!sheet) return '';
  if (sheet.type === 'set') {
    const it = curItem();
    return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet">
      <p class="label">Série ${it.done.length + 1} · ${loadLabel(it.ex, sheet.w)}</p>
      <h3>${EXERCISES[it.ex].uni ? 'Combien de reps ' + SIDE[EXERCISES[it.ex].uni] + ' ?' : 'Combien de reps ?'}</h3>${EXERCISES[it.ex].uni ? '<p class="small muted">Si les deux côtés n’en ont pas fait autant, note le chiffre du côté le plus faible.</p>' : ''}
      <div class="timepick">
        <button class="round" data-a="reps" data-d="-1">−</button>
        <div class="big" id="repsVal">${sheet.reps}</div>
        <button class="round" data-a="reps" data-d="1">+</button>
      </div>
      <h3>Il t’en restait combien en réserve ?</h3>
      <div class="rir">
        <button data-a="rir" data-v="0"><strong>0</strong><span>Échec, impossible d’en faire 1 de plus</span></button>
        <button data-a="rir" data-v="1"><strong>1–2</strong><span>Dur, mais encore 1 ou 2</span></button>
        <button data-a="rir" data-v="3"><strong>3+</strong><span>Trop facile</span></button>
      </div>
    </div>`;
  }
  if (sheet.type === 'swap') {
    const it = curItem();
    const ex = EXERCISES[it.origEx];
    const opts = [it.origEx, ...ex.alts].filter(id => id !== it.ex);
    return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet">
      <h3>Remplacer ${EXERCISES[it.ex].name} par…</h3>
      <ul class="opts">${opts.map(id => `<li><button data-a="swapTo" data-ex="${id}"><strong>${EXERCISES[id].name}</strong><span>${EQUIP[EXERCISES[id].equip]} · ${loadLabel(id, S.loads[id] ? S.loads[id].w : (EXERCISES[id].bw ? 0 : null))}</span></button></li>`).join('') || '<li class="muted">Pas d’équivalent prévu.</li>'}</ul>
      <button class="btn ghost" data-a="closeSheet">Annuler</button>
    </div>`;
  }
  if (sheet.type === 'loadEdit') {
    return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet">
      <h3>${sheet.title}</h3>
      <input id="loadInput" type="number" inputmode="decimal" step="0.5" min="0" value="${sheet.value ?? ''}" placeholder="kg">
      <p class="small muted">${sheet.hint || ''}</p>
      <div class="row"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn primary" data-a="loadSave">Valider</button></div>
    </div>`;
  }
  if (sheet.type === 'runLog') return runLogSheet();
  if (sheet.type === 'flexMeasure') return flexMeasureSheet();
  if (sheet.type === 'runRef') return runRefSheet();
  if (sheet.type === 'confirm') {
    return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet">
      <h3>${sheet.title}</h3><p class="small">${sheet.text}</p>
      <div class="row"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn primary" data-a="confirmYes">${sheet.yes}</button></div>
    </div>`;
  }
  return '';
}

function historyView() {
  if (!S.history.length) return `<header class="top"><h1>Historique</h1></header><section class="card"><p class="muted">Aucune séance enregistrée pour l’instant.</p></section>`;
  return `<header class="top"><h1>Historique</h1></header>
    ${S.history.map((h, hi) => `<details class="card hist">
      <summary><div><strong>Séance ${h.sessionId}</strong><span>${dateFr(h.date)}</span><span class="muted small">${h.name}</span><span class="muted small">${h.minutes} min · ${((n) => n + (n > 1 ? ' séries' : ' série'))(h.exercises.reduce((a, e) => a + e.sets.length, 0))} · ${PHASES[h.phase] ? PHASES[h.phase].short : ''}</span></div></summary>
      <ul class="plan">${h.exercises.map(e => `<li><div><strong>${EXERCISES[e.ex] ? EXERCISES[e.ex].name : e.ex}</strong><span class="muted small">${e.sets.map(s => (EXERCISES[e.ex] && EXERCISES[e.ex].bw ? (s.w ? '+' + fmtKg(s.w) : 'PDC') : fmtKg(s.w)) + '×' + s.reps).join(' · ')}</span></div></li>`).join('')}</ul>
      <button class="link danger" data-a="delHist" data-i="${hi}">Supprimer cette séance</button>
    </details>`).join('')}`;
}

function progressView() {
  const done = {};
  S.history.forEach(h => h.exercises.forEach(e => { done[e.ex] = (done[e.ex] || 0) + 1; }));
  const ids = Object.keys(done).filter(id => EXERCISES[id]);
  const since = Date.now() - 7 * 86400000;
  const counts = weeklySets(S.history, since);
  const k = S.settings.phase === 'seche' ? 0.7 : 1;
  const rows = Object.entries(VOLUME_GROUPS).map(([name, g]) => ({
    name,
    lo: Math.round(g.lo * k),
    hi: Math.round(g.hi * k),
    v: Math.round(g.m.reduce((a, m) => Math.max(a, counts[m] || 0), 0) * 10) / 10
  }));
  if (!progressEx || !ids.includes(progressEx)) progressEx = ids[0] || null;
  let chart = '<p class="muted">Termine une séance pour voir tes courbes.</p>';
  let table = '';
  if (progressEx) {
    const ex = EXERCISES[progressEx];
    const pts = S.history.slice().reverse().map(h => {
      const e = h.exercises.find(x => x.ex === progressEx);
      if (!e || !e.sets.length) return null;
      const best = e.sets.reduce((a, s) => (e1rm(s.w, s.reps) > e1rm(a.w, a.reps) ? s : a), e.sets[0]);
      if (ex.bw) {
        const tot = e.sets.reduce((a, s) => a + s.reps, 0);
        return { t: h.date, y: tot, label: tot + ' reps au total', best };
      }
      return { t: h.date, y: e1rm(best.w, best.reps), label: Math.round(e1rm(best.w, best.reps)) + ' kg (' + fmtKg(best.w) + ' × ' + best.reps + ')', best };
    }).filter(Boolean);
    chart = `<p class="small muted">${ex.bw ? 'Total de reps sur toutes les séries.' : 'Force estimée : la charge que tu pourrais soulever une seule fois, calculée à partir de ta meilleure série. Elle monte quand tu progresses en charge ou en reps.'}</p>${lineChart(pts, ex.bw ? 'reps' : 'kg')}`;
    table = `<details><summary class="small">Voir les données en tableau</summary><table class="tbl"><tr><th>Date</th><th>Meilleure série</th><th>${ex.bw ? 'Reps' : 'Force est.'}</th></tr>${pts.slice().reverse().map(p => `<tr><td>${dateFr(p.t)}</td><td>${fmtKg(p.best.w)} kg × ${p.best.reps}</td><td>${Math.round(p.y)}</td></tr>`).join('')}</table></details>`;
  }
  return `<header class="top"><h1>Progrès</h1></header>
    <section class="card">
      <p class="label">Progression par exercice</p>
      ${ids.length ? `<select data-a="progSel">${ids.map(id => `<option value="${id}" ${id === progressEx ? 'selected' : ''}>${EXERCISES[id].name}</option>`).join('')}</select>` : ''}
      ${chart}${table}
    </section>
    <section class="card">
      <p class="label">Séries par muscle · 7 derniers jours</p>
      ${volumeBars(rows)}
    </section>
    ${runProgress()}
    ${flexProgress()}`;
}

function settingsView() {
  const st = S.settings;
  return `<header class="top"><h1>Réglages</h1></header>
    <section class="card">
      <p class="label">Phase actuelle</p>
      <div class="phases">${Object.entries(PHASES).map(([k, p]) => `<button data-a="phase" data-v="${k}" class="${st.phase === k ? 'on' : ''}"><strong>${p.label}</strong><span>${p.desc}</span></button>`).join('')}</div>
    </section>
    <section class="card">
      <p class="label">Séance</p>
      <div class="setting"><span>Séries d’approche<small class="muted">Séries légères avant les gros exercices</small></span><button class="toggle ${st.approach ? 'on' : ''}" data-a="approachT"><i></i></button></div>
      <div class="setting"><span>Bip de fin de récup</span><button class="toggle ${st.sound ? 'on' : ''}" data-a="sound"><i></i></button></div>
      <div class="setting"><span>Cardio préféré</span><div class="seg sm">${Object.entries(CARDIO).map(([k, l]) => `<button data-a="cardioType" data-v="${k}" class="${st.cardioType === k ? 'on' : ''}">${k === 'marches' ? 'Marches' : l}</button>`).join('')}</div></div>
      <div class="setting"><span>Durée du cardio</span><div class="mini"><button class="round sm" data-a="cardioMin" data-d="-1">−</button><b>${st.warmupCardio} min</b><button class="round sm" data-a="cardioMin" data-d="1">+</button></div></div>
      <div class="setting"><span>Prochaine séance de la rotation</span><div class="seg sm">${SESSIONS.map((s, i) => `<button data-a="rot" data-i="${i}" class="${S.rotation % SESSIONS.length === i ? 'on' : ''}">${s.id}</button>`).join('')}</div></div>
    </section>
    <section class="card">
      <p class="label">Matériel · écart entre deux charges</p>
      ${Object.entries(EQUIP).filter(([k]) => k !== 'pdc').map(([k, l]) => `<div class="setting"><span>${l}</span><div class="mini"><button class="round sm" data-a="incr" data-k="${k}" data-d="-1">−</button><b>${fmtKg(st.increments[k])} kg</b><button class="round sm" data-a="incr" data-k="${k}" data-d="1">+</button></div></div>`).join('')}
      <div class="setting"><span>Haltères les plus lourds</span><div class="mini"><button class="round sm" data-a="maxDb" data-d="-2">−</button><b>${st.maxDumbbell} kg</b><button class="round sm" data-a="maxDb" data-d="2">+</button></div></div>
    </section>
    <section class="card">
      <p class="label">Exercices</p>
      <button class="btn ghost" data-a="nav" data-v="library">Explications et charges de départ</button>
    </section>
    <section class="card">
      <p class="label">Installer sur l’iPhone</p>
      <p class="small">Dans Chrome : bouton Partager (le carré avec une flèche, en haut à droite de la barre d’adresse) → « Ajouter à l’écran d’accueil ». Dans Safari : Partager → « Sur l’écran d’accueil ». L’appli s’ouvre alors en plein écran et fonctionne sans réseau. Pense à désactiver le mode silencieux pour entendre le bip.</p>
    </section>
    <section class="card">
      <button class="link danger" data-a="wipe">Effacer toutes mes données</button>
    </section>`;
}

function libraryView() {
  if (libDetail) {
    const ex = EXERCISES[libDetail];
    const l = S.loads[libDetail];
    return `<header class="top"><button class="back" data-a="libBack">‹</button><h1 class="small-h">${ex.name}</h1><span></span></header>
      <section class="card">
        <p class="label">${EQUIP[ex.equip]} · ${ex.muscles.map(m => MUSCLES[m]).join(', ')}</p>
        <div class="setting"><span>Charge de travail</span><button class="btn ghost sm" data-a="libLoad" data-ex="${libDetail}">${ex.bw ? loadLabel(libDetail, l ? l.w : 0) : l ? loadLabel(libDetail, l.w) : 'Saisir'}</button></div>
        ${explainBlock(libDetail, true)}
      </section>`;
  }
  const groups = {};
  Object.entries(EXERCISES).forEach(([id, ex]) => {
    const g = MUSCLES[ex.muscles[0]];
    (groups[g] = groups[g] || []).push(id);
  });
  return `<header class="top"><button class="back" data-a="nav" data-v="settings">‹</button><h1>Exercices</h1><span></span></header>
    <p class="small muted pad">Touche un exercice pour lire l’explication ou saisir ta charge de travail actuelle (celle avec laquelle tu fais tes séries). Sans charge saisie, l’appli calibre à la première séance.</p>
    ${Object.entries(groups).map(([g, ids]) => `<section class="card"><p class="label">${g}</p><ul class="lib">${ids.map(id => `<li><button data-a="libOpen" data-ex="${id}"><span>${EXERCISES[id].name}${S.settings.known[id] ? ' <em>✓ connu</em>' : ''}</span><b>${S.loads[id] ? loadLabel(id, S.loads[id].w) : EXERCISES[id].bw ? '' : '—'}</b></button></li>`).join('')}</ul></section>`).join('')}`;
}

const PLACE = { dehors: 'Dehors', tapis: 'À la salle, sur le tapis', course: 'Jour J' };
const KIND = { qualite: 'Séance qualité', longue: 'Sortie longue', libre: 'Sortie libre' };
const DAYS_BACK = ['Aujourd’hui', 'Hier', 'Avant-hier'];

function segText(s) {
  const z = zoneInfo(S.run, s.z);
  const where = s.pct ? ` <span class="muted">· tapis à ${s.pct}${s.note ? ', ' + s.note : ''}</span>` : '';
  const pace = z.pace && !s.pct ? ` <span class="pace">${z.pace}</span>` : '';
  return `${fmtMin(s.min)} <strong>${z.label.toLowerCase()}</strong>${pace}${where}`;
}

function stepLine(s) {
  if (s.race) return '<li>Pars <strong>en endurance</strong>, marche dans les montées raides, bois régulièrement et profite : l’objectif est de finir avec le sourire.</li>';
  if (s.acc) return `<li>${s.acc} accélérations de 20 s, progressives, avec 40 s de marche entre chacune</li>`;
  if (s.rep) return `<li><strong>${s.rep} ×</strong> ( ${segText(s.on)} <span class="muted">puis</span> ${segText(s.off)} )</li>`;
  return `<li>${segText(s)}</li>`;
}

function usedZones(week) {
  const set = new Set();
  week.sessions.forEach(se => se.steps.forEach(st => {
    if (st.z) set.add(st.z);
    if (st.rep) { set.add(st.on.z); set.add(st.off.z); }
    if (st.race) set.add('ef');
  }));
  return ['ef', 'tempo', 'rapide', 'cote'].filter(z => set.has(z));
}

function zonesCard(zs) {
  return `<section class="card"><p class="label">Tes allures</p>
    <ul class="zones">${zs.map(z => {
      const i = zoneInfo(S.run, z);
      return `<li><strong>${i.label}</strong><span>${i.pace || 'à l’effort'}${i.hr ? ' · ' + i.hr : ''}</span><em>${i.talk}</em></li>`;
    }).join('')}</ul>
    <p class="small muted">Allure, cœur et ressenti disent la même chose : en cas de doute, fie-toi au ressenti.</p>
  </section>`;
}

function logLine(l) {
  const pace = l.dist ? fmtPace(l.dur / l.dist) + ' /km' : '';
  const extra = [l.dplus ? 'D+ ' + l.dplus + ' m' : '', l.hr ? l.hr + ' bpm' : ''].filter(Boolean).join(' · ');
  return `${fmtKg(l.dist)} km en ${fmtDur(l.dur)} · ${pace}${extra ? ' · ' + extra : ''}`;
}

function sessionCard(se, log) {
  return `<section class="card runs ${log ? 'done' : ''}">
    <p class="label">${KIND[se.kind]} · ${PLACE[se.place]}</p>
    <h2>${se.title}</h2>
    ${se.steps[0].race ? '' : `<p class="small muted">≈ ${fmtMin(sessionMin(se))} au total</p>`}
    <ul class="steps">${se.steps.map(stepLine).join('')}</ul>
    ${log ? `<p class="ok">✓ Faite ${dateFr(log.date).toLowerCase()}</p><p class="small muted">${logLine(log)}</p>` : `<button class="btn primary" data-a="runLog" data-k="${se.kind}">Saisir ma sortie</button>`}
  </section>`;
}

function planList(st) {
  const weeks = st.plan;
  return `<details class="card"><summary class="small"><strong>Voir tout le plan</strong></summary>
    <ol class="planweeks">${weeks.map((w, i) => `<li class="${i === st.idx && !st.after ? 'cur' : ''}"><strong>S${i + 1} · ${w.phase}${w.light ? ' (légère)' : ''}</strong><span>${w.sessions.map(se => se.steps[0].race ? 'Trail' : se.title + ' (' + fmtMin(sessionMin(se)) + ')').join(' · ')}</span></li>`).join('')}</ol>
    ${st.total ? '' : '<p class="small muted">Sans date de trail, le plan continue en consolidation après la semaine 13.</p>'}
  </details>`;
}

function runSettingsCard() {
  const r = S.run;
  const auto = !r.hrMax;
  return `<section class="card">
    <p class="label">Réglages course</p>
    <div class="setting"><span>Date du trail</span><input type="date" class="dateinp" data-f="raceDate" value="${r.raceDate ? new Date(r.raceDate - new Date(r.raceDate).getTimezoneOffset() * 60000).toISOString().slice(0, 10) : ''}"></div>
    <div class="setting"><span>Âge</span><div class="mini"><button class="round sm" data-a="runAge" data-d="-1">−</button><b>${r.age} ans</b><button class="round sm" data-a="runAge" data-d="1">+</button></div></div>
    <div class="setting"><span>FC max<small class="muted">${auto ? 'estimée d’après ton âge' : 'saisie à la main'}</small></span><div class="mini"><button class="round sm" data-a="runHr" data-d="-1">−</button><b>${hrMax(r)}</b><button class="round sm" data-a="runHr" data-d="1">+</button></div></div>
    ${auto ? '' : '<button class="link" data-a="runHrAuto">Revenir à l’estimation</button>'}
    <div class="setting"><span>Allure endurance<small class="muted">calculée d’après ta meilleure course récente</small></span><b>${zoneInfo(r, 'ef').pace}</b></div>
    <button class="btn ghost" data-a="runRef">J’ai fait une nouvelle course chronométrée</button>
    ${r.resumeDate ? '<button class="link danger" data-a="runPause">Mettre la course en pause</button>' : ''}
  </section>`;
}

function runHistory() {
  const logs = S.run.logs;
  if (!logs.length) return '';
  return `<section class="card"><p class="label">Mes sorties</p>
    <ul class="plan">${logs.map(l => `<li><div><strong>${dateFr(l.date)}</strong><span class="muted small">${KIND[l.kind]}${l.title ? ' · ' + l.title : ''}</span><span class="small">${logLine(l)}</span><span class="muted small">${FEEL[l.feel]} · douleur : ${PAIN[l.pain].toLowerCase()}</span></div><button class="link danger" data-a="runDel" data-id="${l.id}">✕</button></li>`).join('')}</ul>
  </section>`;
}

function runView() {
  const r = S.run;
  const st = planState(r);
  const head = `<header class="top"><h1>Course</h1>${r.raceDate ? `<span class="chip">${countdown(r)}</span>` : '<span></span>'}</header>`;
  if (!st) {
    return `${head}
      <section class="card accent">
        <p class="label">Course en pause</p>
        <h2>On soigne d’abord 💗</h2>
        <p class="small">Pas de course pour l’instant. Si ça ne fait pas mal, garde le cardio avec 20 à 30 min d’elliptique ou de vélo, tranquillement.</p>
        <p class="small">Tu pourras reprendre quand tu marches vite et sautilles 1 min sans aucune douleur, idéalement avec le feu vert de ton kiné ou de ton médecin.</p>
        <button class="btn primary big-btn" data-a="runResume">Je reprends la course</button>
      </section>
      <section class="card"><p class="label">Le plan qui t’attend</p><p class="small">2 séances par semaine : une séance qualité (fractions ou tempo dehors, côtes au tapis une semaine sur deux) et une sortie longue. Reprise douce sur 4 semaines, puis endurance et côtes, spécifique trail et affûtage.</p></section>
      ${planList({ plan: buildPlan(null), idx: -1, total: null })}
      ${runSettingsCard()}
      ${runHistory()}`;
  }
  const w = st.week;
  const logs = weekLogs(r, st.weekStart);
  const byKind = k => logs.find(l => l.kind === k);
  const pain = logs.some(l => l.pain === 'oui');
  const label = st.after ? 'Après le trail · entretien' : `Semaine ${st.idx + 1}${st.total ? ' / ' + st.total : ''}`;
  return `${head}
    <section class="card">
      <p class="label">${label}</p>
      <h2>${w.phase}${w.light ? ' · semaine légère' : ''}</h2>
      <p class="small muted">${w.light ? 'Semaine plus courte pour assimiler le travail. ' : ''}${r.raceDate ? '' : 'Ajoute la date de ton trail dans les réglages en bas pour caler l’affûtage. '}Évite la séance qualité et la sortie longue le lendemain d’une séance jambes (A, C ou D). La séance au tapis peut se faire juste après la séance B.</p>
    </section>
    ${pain && r.repeatWeek !== st.weekStart ? `<section class="card warn"><p><strong>Tu as noté une douleur cette semaine.</strong> Mieux vaut ne pas augmenter : refais cette semaine la semaine prochaine. Si la douleur persiste, fais une pause et consulte.</p><button class="btn" data-a="runRepeat">Refaire cette semaine</button></section>` : ''}
    ${w.sessions.map(se => sessionCard(se, byKind(se.kind))).join('')}
    ${zonesCard(usedZones(w))}
    <button class="btn ghost" data-a="runLog" data-k="libre">+ Saisir une sortie libre</button>
    ${planList(st)}
    ${runSettingsCard()}
    ${runHistory()}`;
}

function countdown(r) {
  const d = Math.ceil((startOfDay(r.raceDate) - startOfDay(Date.now())) / 86400000);
  if (d > 1) return 'Trail dans ' + d + ' j';
  if (d === 1) return 'Trail demain';
  if (d === 0) return 'Trail aujourd’hui !';
  return 'Trail fait ✓';
}

function runLogSheet() {
  const f = sheet;
  return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet runsheet">
    <h3>${KIND[f.kind]}${f.title ? ' · ' + f.title : ''}</h3>
    <div class="chips">${DAYS_BACK.map((d, i) => `<button class="chip ${f.back === i ? 'on' : ''}" data-a="runBack" data-v="${i}">${d}</button>`).join('')}</div>
    <div class="fields">
      <label><span>Distance</span><input type="text" inputmode="decimal" data-f="dist" value="${f.dist}" placeholder="km"></label>
      <label><span>Durée</span><span class="dur"><input type="number" inputmode="numeric" data-f="min" value="${f.min}" placeholder="min"><b>:</b><input type="number" inputmode="numeric" data-f="sec" value="${f.sec}" placeholder="s"></span></label>
      <label><span>Dénivelé + <small>facultatif</small></span><input type="number" inputmode="numeric" data-f="dplus" value="${f.dplus}" placeholder="m"></label>
      <label><span>Cœur moyen <small>facultatif</small></span><input type="number" inputmode="numeric" data-f="hr" value="${f.hr}" placeholder="bpm"></label>
    </div>
    <p class="label">Ressenti</p>
    <div class="seg">${Object.entries(FEEL).map(([k, l]) => `<button data-a="runFeel" data-v="${k}" class="${f.feel === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <p class="label">Douleur</p>
    <div class="seg">${Object.entries(PAIN).map(([k, l]) => `<button data-a="runPain" data-v="${k}" class="${f.pain === k ? 'on' : ''}">${k === 'oui' ? 'Oui' : l}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn primary" data-a="runSave">Enregistrer</button></div>
  </div>`;
}

function runRefSheet() {
  const f = sheet;
  return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet runsheet">
    <h3>Ta course chronométrée</h3>
    <p class="small muted">Une sortie de 5 à 12 km courue à fond ou presque. Tes allures seront recalculées.</p>
    <div class="fields">
      <label><span>Distance</span><input type="text" inputmode="decimal" data-f="dist" value="${f.dist}" placeholder="km"></label>
      <label><span>Durée</span><span class="dur"><input type="number" inputmode="numeric" data-f="min" value="${f.min}" placeholder="min"><b>:</b><input type="number" inputmode="numeric" data-f="sec" value="${f.sec}" placeholder="s"></span></label>
    </div>
    <div class="row"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn primary" data-a="runRefSave">Valider</button></div>
  </div>`;
}

function runProgress() {
  const logs = S.run.logs.slice().reverse();
  if (!logs.length) return '';
  const easy = logs.filter(l => l.easy && l.dist).map(l => ({ t: l.date, y: l.dur / l.dist, label: fmtPace(l.dur / l.dist) + ' /km sur ' + fmtKg(l.dist) + ' km' }));
  const longs = logs.filter(l => l.kind === 'longue' && l.dist).map(l => ({ t: l.date, y: l.dist, label: fmtKg(l.dist) + ' km en ' + fmtDur(l.dur) }));
  const km = weeklyKm(S.run, 12);
  return `<section class="card">
      <p class="label">Course · allure en endurance</p>
      <p class="small muted">Sorties longues et footings. Plus la courbe descend, plus tu cours vite pour le même effort.</p>
      ${lineChart(easy, '/km', v => fmtPace(v))}
    </section>
    <section class="card">
      <p class="label">Course · sortie longue</p>
      ${lineChart(longs, 'km')}
    </section>
    <section class="card">
      <p class="label">Course · kilomètres par semaine</p>
      ${lineChart(km, 'km')}
    </section>`;
}

function readFields() {
  document.querySelectorAll('.sheet [data-f]').forEach(el => { sheet[el.dataset.f] = el.value; });
}

function num(v) {
  const n = parseFloat(String(v || '').replace(',', '.'));
  return isFinite(n) ? n : 0;
}

const SIDE_TXT = { droit: 'Côté droit', gauche: 'Côté gauche' };
const FLEX_FEEL = { facile: 'Facile', correct: 'Correct', dur: 'Difficile' };
const MKEYS = { lg: 'Latéral jambe gauche devant', ld: 'Latéral jambe droite devant', fa: 'Facial' };

function flexIntenseToday() {
  return flexIntense ?? nextIntense(S.flex.logs);
}

function flexPlan() {
  const F = S.flex;
  return buildRoutine(F.phase, F.lastTime, flexIntenseToday(), tightSideFrom(F.measures[0]));
}

function groupSteps(steps) {
  const groups = [];
  steps.forEach((s, i) => {
    const g = groups[groups.length - 1];
    if (g && g.ex === s.ex && !s.bonus) { g.steps.push(i); return; }
    if (g && g.ex === s.ex && s.bonus) { g.bonus = i; g.steps.push(i); return; }
    groups.push({ ex: s.ex, steps: [i], bonus: null });
  });
  return groups;
}

function groupText(g, steps) {
  const first = steps[g.steps[0]];
  const ex = FLEX_EX[g.ex];
  const normal = g.steps.filter(i => !steps[i].bonus);
  const sets = first.sets || 1;
  let t;
  if (g.ex === 'jambeLevee') t = '8 levées par côté';
  else if (g.ex === 'cosaque') t = '6 descentes par côté';
  else if (ex.sides) t = (sets > 1 ? sets + ' × ' : '') + mmss(first.dur) + ' par côté';
  else t = (normal.length > 1 ? normal.length + ' × ' : '') + mmss(first.dur);
  if (g.bonus != null) t += ` · +1 ${SIDE_TXT[steps[g.bonus].side].toLowerCase()} (le plus raide)`;
  if (first.pnf) t += ' · contracter-relâcher';
  return t;
}

function flexProgress() {
  const ms = S.flex.measures.slice().reverse();
  if (!ms.length) return '';
  const pts = ms.filter(m => m[flexMSel] != null).map(m => ({ t: m.date, y: m[flexMSel], label: m[flexMSel] + ' cm du sol' }));
  return `<section class="card">
    <p class="label">Souplesse · distance au sol</p>
    <div class="seg sm">${Object.entries(MKEYS).map(([k, l]) => `<button data-a="flexMSel" data-v="${k}" class="${flexMSel === k ? 'on' : ''}">${k === 'fa' ? 'Facial' : k === 'lg' ? 'Latéral G' : 'Latéral D'}</button>`).join('')}</div>
    <p class="small muted">${MKEYS[flexMSel]} : distance entre ton bassin et le sol. Objectif : 0 cm.</p>
    ${lineChart(pts, 'cm')}
  </section>`;
}

function flexHome() {
  const F = S.flex;
  const ph = FLEX_PHASES[F.phase];
  const intense = flexIntenseToday();
  const r = flexPlan();
  const lastM = F.measures[0];
  const due = !lastM || Date.now() - lastM.date > 6.5 * 86400000;
  const ready2 = F.phase === 'lateral' && lastM && lastM.lg != null && lastM.ld != null && lastM.lg <= 5 && lastM.ld <= 5;
  const week = F.logs.filter(l => l.date > Date.now() - 7 * 86400000).length;
  const groups = groupSteps(r.steps);
  return `
    <header class="top"><h1>Souplesse</h1><button class="chip" data-a="flexPhaseOpen">${ph.short}</button></header>
    ${S.flexCur ? `<div class="card accent"><h3>Routine en cours</h3><button class="btn primary" data-a="flexResume">Reprendre</button></div>` : ''}
    <section class="card">
      <p class="label">Objectif · phase ${F.phase === 'lateral' ? '1' : '2'}</p>
      <h2>${ph.label}</h2>
      <p class="small muted">${week ? week + (week > 1 ? ' routines' : ' routine') + ' ces 7 derniers jours. ' : ''}Règle d’or : ça doit tirer, jamais faire mal. Ne force jamais à froid et ne rebondis jamais.</p>
    </section>
    ${ready2 ? `<section class="card accent"><h3>Bravo, tu es à 5 cm du sol ou moins des deux côtés ! 🎉</h3><p class="small">Tu peux passer au grand écart facial. Le latéral sera entretenu dans chaque routine.</p><button class="btn primary" data-a="flexPhase" data-v="facial">Passer au facial</button></section>` : ''}
    ${due ? `<section class="card"><p class="label">Mesure de la semaine</p><p class="small">${lastM ? 'Une semaine est passée : mesure où tu en es.' : 'Commence par mesurer ton point de départ.'} De préférence en fin de routine, quand tu es bien échauffée.</p><button class="btn" data-a="flexMeasure">Mesurer</button></section>` : ''}
    <section class="card">
      <p class="label">Aujourd’hui</p>
      <div class="seg"><button data-a="flexIntense" data-v="1" class="${intense ? 'on' : ''}">Jour intense</button><button data-a="flexIntense" data-v="0" class="${intense ? '' : 'on'}">Jour doux</button></div>
      <p class="small muted">${intense ? 'Maintiens longs et contracter-relâcher sur les étirements clés.' : 'Maintiens plus courts, sans forcer : tu récupères tout en gardant ta souplesse.'} L’appli alterne toute seule un jour intense et un jour doux.</p>
    </section>
    <section class="card">
      <p class="label">Temps disponible</p>
      <div class="timepick">
        <button class="round" data-a="flexTime" data-d="-1">−</button>
        <div class="big">${F.lastTime}<small> min</small></div>
        <button class="round" data-a="flexTime" data-d="1">+</button>
      </div>
      <div class="chips">${[5, 10, 15, 20].map(m => `<button class="chip ${F.lastTime === m ? 'on' : ''}" data-a="flexTimeSet" data-m="${m}">${m}</button>`).join('')}</div>
    </section>
    <section class="card">
      <p class="label">Ta routine · ≈ ${Math.round(r.est / 60)} min</p>
      ${r.notes.length ? `<div class="notes"><ul>${r.notes.map(n => `<li>${n}</li>`).join('')}</ul></div>` : ''}
      <ul class="plan">${groups.map(g => `<li><div><strong>${FLEX_EX[g.ex].name}</strong><span class="muted small">${groupText(g, r.steps)}</span></div></li>`).join('')}</ul>
    </section>
    <button class="btn primary big-btn" data-a="flexStart">Commencer</button>
    ${flexProgress()}
    <section class="card">
      <p class="label">Phase</p>
      <div class="seg">${Object.entries(FLEX_PHASES).map(([k, p]) => `<button data-a="flexPhase" data-v="${k}" class="${F.phase === k ? 'on' : ''}">${p.label.replace('Grand écart ', '')}</button>`).join('')}</div>
      <p class="small muted">Latéral : une jambe devant, une derrière. Facial : jambes écartées sur les côtés.</p>
      <button class="btn ghost" data-a="flexMeasure">Saisir une mesure</button>
    </section>
    ${F.logs.length ? `<section class="card"><p class="label">Mes routines</p><ul class="plan">${F.logs.slice(0, 15).map(l => `<li><div><strong>${dateFr(l.date)}</strong><span class="muted small">${FLEX_PHASES[l.phase] ? FLEX_PHASES[l.phase].short : ''} · ${l.minutes} min · ${l.intense ? 'intense' : 'doux'} · ${FLEX_FEEL[l.feel] || ''}</span></div></li>`).join('')}</ul></section>` : ''}
  `;
}

function pnfState(step, elapsedSec) {
  if (!step.pnf) return null;
  for (const c of pnfCues(step.dur)) {
    if (elapsedSec >= c && elapsedSec < c + 5) return 'push';
    if (elapsedSec >= c + 5 && elapsedSec < c + 10) return 'relax';
  }
  return null;
}

function pnfBanner(st) {
  if (st === 'push') return '<div class="pnf push">POUSSE 5 s contre le sol</div>';
  if (st === 'relax') return '<div class="pnf relax">RELÂCHE et descends un peu</div>';
  return '';
}

function flexLeft(f) {
  return f.paused ? f.remain : (f.endAt - Date.now()) / 1000;
}

function flexRunView() {
  const f = S.flexCur;
  const C = 2 * Math.PI * 88;
  const head = `<header class="top wk">
      <button class="back" data-a="flexHide">‹</button>
      <div class="clock"><span id="flexElapsed">${mmss((Date.now() - f.startedAt) / 1000)}</span><small>Souplesse · ${f.intense ? 'jour intense' : 'jour doux'}</small></div>
      ${f.mode === 'done' ? '<span></span>' : '<button class="chip" data-a="flexEnd">Finir</button>'}
    </header>`;
  if (f.mode === 'done') {
    return `${head}
      <section class="card accent"><h2>Routine terminée 🎉</h2><p>${mmss(((f.doneAt || Date.now()) - f.startedAt) / 1000)} · bravo pour ta régularité !</p></section>
      <section class="card"><p class="label">Comment c’était ?</p>
        <div class="seg">${Object.entries(FLEX_FEEL).map(([k, l]) => `<button data-a="flexFeel" data-v="${k}" class="${f.feel === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      </section>
      ${S.flex.measures[0] && Date.now() - S.flex.measures[0].date < 6.5 * 86400000 ? '' : '<section class="card"><p class="small">Tu es bien échauffée : c’est le bon moment pour la mesure de la semaine.</p><button class="btn" data-a="flexMeasure">Mesurer</button></section>'}
      <button class="btn primary big-btn" data-a="flexSave">Enregistrer</button>`;
  }
  const step = f.steps[f.idx];
  const ex = FLEX_EX[step.ex];
  const left = flexLeft(f);
  const total = f.mode === 'switch' ? SWITCH_SEC : step.dur;
  const frac = Math.max(0, Math.min(1, left / total));
  const pnf = f.mode === 'hold' ? pnfState(step, step.dur - left) : null;
  const groups = groupSteps(f.steps);
  const sideTxt = step.side ? SIDE_TXT[step.side] + (step.bonus ? ' · maintien en plus (côté le plus raide)' : '') : (step.sets > 1 ? 'Série ' + step.set + ' / ' + step.sets : '');
  return `${head}
    <section class="card flexstep ${f.mode}">
      <p class="label">${f.mode === 'switch' ? 'Prépare-toi · ' : ''}Étape ${f.idx + 1} / ${f.steps.length}</p>
      <h2>${ex.name}</h2>
      ${sideTxt ? `<p class="flexside">${sideTxt}</p>` : ''}
      <div class="flexring">
        <svg viewBox="0 0 200 200"><circle class="track" cx="100" cy="100" r="88"/><circle id="flexFill" class="fill" cx="100" cy="100" r="88" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg>
        <div><b id="flexTxt">${mmss(Math.ceil(left))}</b><small>${f.paused ? 'En pause' : f.mode === 'switch' ? 'Installe-toi' : step.ex === 'jambeLevee' ? '8 levées lentes' : step.ex === 'cosaque' ? '6 descentes lentes' : step.ex === 'echauffement' ? 'Échauffe-toi' : 'Tiens et respire'}</small></div>
      </div>
      <div id="pnfBox">${pnfBanner(pnf)}</div>
      ${step.pnf && f.mode === 'hold' ? '<p class="small muted">Contracter-relâcher : au signal, pousse 5 s contre le sol avec la jambe étirée, sans bouger, puis relâche et descends un peu plus bas.</p>' : ''}
      <div class="row three">
        <button class="btn ghost sm" data-a="flexPause">${f.paused ? 'Reprendre' : 'Pause'}</button>
        <button class="btn ghost sm" data-a="flexAdd">+15 s</button>
        <button class="btn ghost sm" data-a="flexSkip">Passer</button>
      </div>
      ${explainBlock('f:' + step.ex, flexExplainOpen === 'f:' + step.ex)}
    </section>
    <section class="card"><p class="label">Toute la routine</p>
      <ul class="olist">${groups.map(g => {
        const cur = g.steps.includes(f.idx);
        const done = g.steps[g.steps.length - 1] < f.idx;
        return `<li class="${done ? 'done' : ''}${cur ? ' active' : ''}"><button ${!cur && !done ? `data-a="flexJump" data-i="${g.steps[0]}"` : 'disabled'}><span>${FLEX_EX[g.ex].name}</span><em>${cur ? 'en cours' : done ? '✓' : groupText(g, f.steps).split(' · ')[0]}</em></button></li>`;
      }).join('')}</ul>
      <p class="small muted">Touche un exercice pour le faire maintenant.</p>
    </section>`;
}

function flexView() {
  if (S.flexCur && !flexShowHome) return flexRunView();
  return flexHome();
}

function flexMeasureSheet() {
  const f = sheet;
  return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet runsheet">
    <h3>Mesure de la semaine</h3>
    <p class="small muted">Descends au maximum sans douleur, mains en appui, et mesure avec un mètre la distance entre le bas de ton bassin (l’entrejambe) et le sol. Laisse vide ce que tu ne mesures pas.</p>
    <div class="fields one">
      ${Object.entries(MKEYS).map(([k, l]) => `<label><span>${l}</span><input type="number" inputmode="decimal" data-f="${k}" value="${f[k]}" placeholder="cm"></label>`).join('')}
    </div>
    <div class="row"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn primary" data-a="flexMeasureSave">Enregistrer</button></div>
  </div>`;
}

function flexAdvance() {
  const f = S.flexCur;
  if (f.mode === 'switch') {
    f.mode = 'hold';
    f.endAt = Date.now() + f.steps[f.idx].dur * 1000;
  } else {
    f.idx += 1;
    if (f.idx >= f.steps.length) {
      f.mode = 'done';
      f.doneAt = Date.now();
      keepAwake(!!S.current);
    } else {
      f.mode = 'switch';
      f.endAt = Date.now() + SWITCH_SEC * 1000;
    }
  }
  flexLastSec = null;
  flexLastPnf = null;
  save();
}

function flexTick() {
  const f = S.flexCur;
  if (!f) return;
  const onView = view === 'flex' && !flexShowHome;
  const el = document.getElementById('flexElapsed');
  if (el && onView && f.mode !== 'done') el.textContent = mmss((Date.now() - f.startedAt) / 1000);
  if (f.mode === 'done' || f.paused) return;
  const left = (f.endAt - Date.now()) / 1000;
  const sec = Math.ceil(left);
  if (S.settings.sound && sec !== flexLastSec) {
    if (f.mode === 'switch' && sec <= 3 && sec >= 1) tick();
    if (f.mode === 'hold' && sec === 0) doneSound();
  }
  flexLastSec = sec;
  if (left <= 0) {
    flexAdvance();
    if (onView) render();
    return;
  }
  if (!onView) return;
  const step = f.steps[f.idx];
  if (f.mode === 'hold') {
    const st = pnfState(step, step.dur - left);
    if (st !== flexLastPnf) {
      if (st && S.settings.sound) tick();
      flexLastPnf = st;
      const box = document.getElementById('pnfBox');
      if (box) box.innerHTML = pnfBanner(st);
    }
  }
  const total = f.mode === 'switch' ? SWITCH_SEC : step.dur;
  const C = 2 * Math.PI * 88;
  const fill = document.getElementById('flexFill');
  if (fill) fill.setAttribute('stroke-dashoffset', C * (1 - Math.max(0, Math.min(1, left / total))));
  const t = document.getElementById('flexTxt');
  if (t) t.textContent = mmss(sec);
}

function render() {
  let html = '';
  if (view === 'home') html = homeView();
  else if (view === 'preview' && preview) html = previewView();
  else if (view === 'workout' && S.current) html = workoutView();
  else if (view === 'history') html = historyView();
  else if (view === 'progress') html = progressView();
  else if (view === 'settings') html = settingsView();
  else if (view === 'library') html = libraryView();
  else if (view === 'run') html = runView();
  else if (view === 'flex') html = flexView();
  else { view = 'home'; html = homeView(); }
  const showNav = !(view === 'workout' && S.current) && !(view === 'flex' && S.flexCur && !flexShowHome);
  app.innerHTML = `<main class="${showNav ? 'withnav' : ''}">${html}</main>${showNav ? nav() : ''}${sheetView()}${toast ? `<div class="toast">${toast}</div>` : ''}`;
  bindChartTips(app);
}

function startRest(duration, kind, next, note) {
  const c = S.current;
  c.rest = { endAt: Date.now() + duration * 1000, duration, kind, next, note };
  lastBeep = null;
  save();
  window.scrollTo(0, 0);
}

function startWorkout() {
  const p = preview;
  S.current = {
    sessionIndex: p.sessionIndex,
    sessionId: p.sessionId,
    name: p.name,
    minutes: p.minutes,
    phase: S.settings.phase,
    startedAt: Date.now(),
    items: p.items,
    order: p.items.map(i => i.key),
    activeKey: null,
    warmup: { done: false, cardio: false, mob: [] },
    curLoad: {},
    apprDone: {},
    rest: null,
    showExplain: null,
    adjustNotes: []
  };
  S.current.activeKey = nextTodoKey();
  preview = null;
  pickSession = null;
  view = 'workout';
  save();
  keepAwake(true);
}

function activate(key) {
  const c = S.current;
  c.items.forEach(i => { if (i.status === 'active' && i.key !== key) i.status = 'todo'; });
  c.activeKey = key;
  if (key) c.items.find(i => i.key === key).status = 'active';
}

function replanAfterExercise() {
  const c = S.current;
  const left = c.minutes * 60 - elapsed();
  const notes = shrinkToFit(c.items, left + 120, false, S.settings);
  if (notes.length) flash('Séance ajustée au temps restant : ' + notes.join(' · '));
}

function finishItem(it) {
  it.status = 'done';
  replanAfterExercise();
  activate(nextTodoKey());
}

function logSet(rir) {
  const c = S.current;
  const it = curItem();
  const w = sheet.w ?? 0;
  const set = { w, reps: sheet.reps, rir };
  const calib = isCalibrating(it);
  it.done.push(set);
  sheet = null;
  const nextW = nextSetLoad(it, set, calib, S.settings);
  let note = '';
  if (nextW !== w) {
    note = nextW > w ? 'Charge augmentée : tu avais de la marge.' : 'Charge baissée pour rester dans la bonne zone de reps.';
    if (calib) note = 'Charge calculée d’après ta série de calibrage.';
  }
  c.curLoad[it.key] = nextW;
  if (it.done.length >= it.sets) {
    const n = nextSessionLoad(it, S.settings);
    if (n) S.loads[it.ex] = { ...n, lastW: it.done[0].w };
    finishItem(it);
    const nx = curItem();
    const nextTxt = nx ? EXERCISES[nx.ex].name + ' · ' + loadLabel(nx.ex, curLoadFor(nx)) : 'Fin de séance';
    startRest(nx ? Math.max(90, it.rest) : 0, 'rest', nextTxt, '');
    if (!nx) c.rest = null;
  } else {
    startRest(it.rest, 'rest', `Série ${it.done.length + 1}/${it.sets} · ${loadLabel(it.ex, nextW)}`, note);
  }
  save();
}

function finishWorkout() {
  const c = S.current;
  c.items.filter(i => i.done.length && i.status !== 'done').forEach(i => {
    const n = nextSessionLoad(i, S.settings);
    if (n) S.loads[i.ex] = { ...n, lastW: i.done[0].w };
  });
  const entry = {
    date: c.startedAt,
    sessionId: c.sessionId,
    name: c.name,
    phase: c.phase,
    minutes: mins(elapsed()),
    exercises: c.items.filter(i => i.done.length).map(i => ({ ex: i.ex, sets: i.done }))
  };
  if (entry.exercises.length) S.history.unshift(entry);
  S.rotation = (c.sessionIndex + 1) % SESSIONS.length;
  S.current = null;
  view = 'home';
  save();
  keepAwake(false);
}

const actions = {
  nav: d => { view = d.v; libDetail = null; sheet = null; },
  resume: () => { view = 'workout'; keepAwake(true); },
  pick: d => { pickSession = +d.i === S.rotation % SESSIONS.length ? null : +d.i; },
  time: d => { S.settings.lastTime = Math.max(20, Math.min(150, S.settings.lastTime + +d.d)); save(); },
  timeset: d => { S.settings.lastTime = +d.m; save(); },
  prepare: () => {
    const idx = pickSession ?? (S.rotation % SESSIONS.length);
    preview = planSession(idx, S.settings.lastTime, S.settings);
    view = 'preview';
  },
  start: () => {
    if (S.current) {
      sheet = { type: 'confirm', title: 'Une séance est déjà en cours', text: 'La commencer quand même ? La séance en cours sera perdue.', yes: 'Commencer', then: () => { S.current = null; startWorkout(); } };
      return;
    }
    startWorkout();
  },
  cardio: () => startRest(S.settings.warmupCardio * 60, 'cardio', 'Premier exercice', ''),
  cardioDone: () => { S.current.warmup.cardio = true; save(); },
  warmupDone: () => { S.current.warmup.done = true; S.current.warmup.cardio = true; activate(nextTodoKey()); save(); },
  appr: (d, el) => {
    const c = S.current;
    const arr = c.apprDone[c.activeKey] = c.apprDone[c.activeKey] || [];
    arr[+d.i] = el.checked;
    save();
    if (el.checked) startRest(45, 'rest', 'Série d’approche suivante ou 1re série', '');
  },
  load: d => {
    const it = curItem();
    const inc = incFor(it.ex, S.settings);
    const cur = curLoadFor(it);
    const base = cur == null ? 0 : cur;
    S.current.curLoad[it.key] = clampLoad(it.ex, base + inc * +d.d, S.settings);
    save();
  },
  loadEdit: () => {
    const it = curItem();
    sheet = { type: 'loadEdit', title: EXERCISES[it.ex].bw ? 'Lest (kg)' : 'Charge (kg)' + (EXERCISES[it.ex].perHand ? ' par haltère' : ''), value: curLoadFor(it), target: 'cur' };
  },
  libLoad: d => {
    const ex = EXERCISES[d.ex];
    sheet = { type: 'loadEdit', title: (ex.bw ? 'Lest' : 'Charge de travail') + ' · ' + ex.name, value: S.loads[d.ex] ? S.loads[d.ex].w : '', hint: 'La charge avec laquelle tu fais tes séries habituellement' + (ex.perHand ? ' (par haltère)' : '') + '. Laisse vide pour calibrer.', target: d.ex };
  },
  loadSave: () => {
    const v = document.getElementById('loadInput').value;
    const n = v === '' ? null : Math.max(0, parseFloat(v.replace(',', '.')));
    if (sheet.target === 'cur') {
      const it = curItem();
      S.current.curLoad[it.key] = n;
    } else if (n == null) {
      delete S.loads[sheet.target];
    } else {
      S.loads[sheet.target] = { w: n, reps: null, date: Date.now() };
    }
    sheet = null;
    save();
  },
  setDone: () => {
    unlockAudio();
    if (S.current.rest && S.current.rest.kind !== 'cardio') S.current.rest = null;
    const it = curItem();
    const w = curLoadFor(it);
    if (w == null && !EXERCISES[it.ex].bw) {
      sheet = { type: 'loadEdit', title: 'Quelle charge as-tu prise ?' + (EXERCISES[it.ex].perHand ? ' (par haltère)' : ''), value: '', target: 'cur' };
      return;
    }
    const prevReps = it.done.length ? it.done[it.done.length - 1].reps : Math.round((it.reps[0] + it.reps[1]) / 2);
    sheet = { type: 'set', reps: prevReps, w };
  },
  reps: d => { sheet.reps = Math.max(0, sheet.reps + +d.d); const e = document.getElementById('repsVal'); if (e) e.textContent = sheet.reps; return false; },
  rir: d => logSet(+d.v === 1 ? 1.5 : +d.v),
  closeSheet: () => { sheet = null; },
  confirmYes: () => { const f = sheet.then; sheet = null; f(); },
  restAdj: d => { const r = S.current.rest; r.endAt += +d.d * 1000; r.duration = Math.max(r.duration, (r.endAt - Date.now()) / 1000); save(); },
  restEnd: () => {
    const c = S.current;
    if (c.rest && c.rest.kind === 'cardio') c.warmup.cardio = true;
    c.rest = null;
    save();
  },
  later: () => {
    const c = S.current;
    const it = curItem();
    if (it.done.length) { flash('Termine cet exercice ou passe-le : tu as déjà commencé.'); return; }
    c.order = c.order.filter(k => k !== it.key).concat(it.key);
    it.status = 'todo';
    const nk = nextTodoKey();
    if (nk === it.key) { flash('C’est le dernier exercice restant.'); activate(it.key); return; }
    activate(nk);
    flash(EXERCISES[it.ex].name + ' déplacé en fin de séance.');
    save();
  },
  swap: () => { sheet = { type: 'swap' }; },
  swapTo: d => {
    const it = curItem();
    it.ex = d.ex;
    it.rest = baseRest(d.ex, it.prio);
    delete S.current.curLoad[it.key];
    sheet = null;
    save();
  },
  skip: () => {
    sheet = { type: 'confirm', title: 'Passer cet exercice ?', text: 'Les séries déjà faites sont gardées.', yes: 'Passer', then: () => {
      const it = curItem();
      if (it.done.length) {
        const n = nextSessionLoad(it, S.settings);
        if (n) S.loads[it.ex] = { ...n, lastW: it.done[0].w };
        it.status = 'done';
      } else it.status = 'dropped';
      activate(nextTodoKey());
      save();
    } };
  },
  jump: d => { activate(d.k); save(); window.scrollTo(0, 0); },
  explain: d => { if (d.ex.startsWith('f:')) flexExplainOpen = d.ex; else S.current.showExplain = d.ex; },
  known: d => {
    if (S.settings.known[d.ex]) delete S.settings.known[d.ex];
    else S.settings.known[d.ex] = true;
    if (S.current) S.current.showExplain = null;
    flexExplainOpen = null;
    save();
  },
  endEarly: () => {
    sheet = { type: 'confirm', title: 'Finir la séance maintenant ?', text: 'Les séries faites seront enregistrées et la prochaine séance de la rotation sera proposée.', yes: 'Finir', then: () => {
      const c = S.current;
      c.warmup.done = true;
      c.items.forEach(i => { if (i.status === 'todo' || i.status === 'active') i.status = i.done.length ? 'done' : 'dropped'; });
      c.activeKey = null;
      c.rest = null;
      save();
    } };
  },
  finish: () => finishWorkout(),
  delHist: d => {
    sheet = { type: 'confirm', title: 'Supprimer cette séance ?', text: 'Elle disparaîtra de l’historique et des courbes. Les charges prévues ne changent pas.', yes: 'Supprimer', then: () => { S.history.splice(+d.i, 1); save(); } };
  },
  phase: d => { S.settings.phase = d.v; save(); },
  approachT: () => { S.settings.approach = !S.settings.approach; save(); },
  sound: () => { S.settings.sound = !S.settings.sound; unlockAudio(); save(); },
  cardioType: d => { S.settings.cardioType = d.v; save(); },
  cardioMin: d => { S.settings.warmupCardio = Math.max(0, Math.min(15, S.settings.warmupCardio + +d.d)); save(); },
  rot: d => { S.rotation = +d.i; pickSession = null; save(); },
  incr: d => {
    const steps = [0.5, 1, 1.25, 2, 2.5, 5, 10];
    const cur = S.settings.increments[d.k];
    let i = steps.indexOf(cur);
    if (i < 0) i = 3;
    i = Math.max(0, Math.min(steps.length - 1, i + +d.d));
    S.settings.increments[d.k] = steps[i];
    save();
  },
  maxDb: d => { S.settings.maxDumbbell = Math.max(10, Math.min(80, S.settings.maxDumbbell + +d.d)); save(); },
  libOpen: d => { libDetail = d.ex; },
  flexTime: d => { S.flex.lastTime = Math.max(5, Math.min(20, S.flex.lastTime + +d.d)); save(); },
  flexTimeSet: d => { S.flex.lastTime = +d.m; save(); },
  flexIntense: d => { flexIntense = d.v === '1'; },
  flexPhaseOpen: () => { window.scrollTo(0, document.body.scrollHeight); return false; },
  flexPhase: d => { S.flex.phase = d.v; save(); flash(d.v === 'facial' ? 'Phase 2 : grand écart facial. Le latéral reste entretenu.' : 'Phase 1 : grand écart latéral.'); },
  flexMSel: d => { flexMSel = d.v; },
  flexStart: () => {
    unlockAudio();
    const r = flexPlan();
    S.flexCur = { steps: r.steps, idx: 0, mode: 'switch', endAt: Date.now() + SWITCH_SEC * 1000, paused: false, remain: 0, startedAt: Date.now(), minutes: r.minutes, intense: r.intense, phase: r.phase, feel: 'correct' };
    flexShowHome = false;
    flexIntense = null;
    flexLastSec = null;
    save();
    keepAwake(true);
    window.scrollTo(0, 0);
  },
  flexResume: () => { flexShowHome = false; keepAwake(true); },
  flexHide: () => { flexShowHome = true; },
  flexPause: () => {
    const f = S.flexCur;
    if (f.paused) { f.endAt = Date.now() + f.remain * 1000; f.paused = false; }
    else { f.remain = Math.max(0, (f.endAt - Date.now()) / 1000); f.paused = true; }
    save();
  },
  flexAdd: () => {
    const f = S.flexCur;
    if (f.paused) f.remain += 15; else f.endAt += 15000;
    if (f.mode === 'hold') f.steps[f.idx].dur += 15;
    save();
  },
  flexSkip: () => { const f = S.flexCur; f.paused = false; f.mode = 'hold'; flexAdvance(); },
  flexJump: d => {
    const f = S.flexCur;
    f.idx = +d.i;
    f.mode = 'switch';
    f.paused = false;
    f.endAt = Date.now() + SWITCH_SEC * 1000;
    save();
    window.scrollTo(0, 0);
  },
  flexEnd: () => {
    sheet = { type: 'confirm', title: 'Finir la routine maintenant ?', text: 'Elle sera enregistrée avec le temps déjà fait.', yes: 'Finir', then: () => {
      const f = S.flexCur;
      f.mode = 'done';
      f.doneAt = Date.now();
      save();
    } };
  },
  flexFeel: d => { S.flexCur.feel = d.v; save(); },
  flexSave: () => {
    const f = S.flexCur;
    S.flex.logs.unshift({ date: f.startedAt, minutes: Math.max(1, Math.round(((f.doneAt || Date.now()) - f.startedAt) / 60000)), planned: f.minutes, phase: f.phase, intense: f.intense, feel: f.feel });
    S.flexCur = null;
    flexShowHome = false;
    save();
    keepAwake(!!S.current);
    flash('Routine enregistrée. À demain !');
  },
  flexMeasure: () => { sheet = { type: 'flexMeasure', lg: '', ld: '', fa: '' }; },
  flexMeasureSave: () => {
    readFields();
    const val = k => (String(sheet[k]).trim() === '' ? null : Math.max(0, Math.round(num(sheet[k]) * 10) / 10));
    const m = { date: Date.now(), lg: val('lg'), ld: val('ld'), fa: val('fa') };
    if (m.lg == null && m.ld == null && m.fa == null) { flash('Saisis au moins une mesure.'); return false; }
    S.flex.measures.unshift(m);
    sheet = null;
    save();
    const t = tightSideFrom(m);
    flash(t ? 'Mesure enregistrée. Ton ' + SIDE_TXT[t].toLowerCase() + ' est plus raide : il aura un maintien en plus.' : 'Mesure enregistrée. Bravo !');
  },
  runResume: () => { S.run.resumeDate = Date.now(); S.run.offset = 0; S.run.repeatWeek = null; save(); window.scrollTo(0, 0); },
  runPause: () => {
    sheet = { type: 'confirm', title: 'Mettre la course en pause ?', text: 'Tes sorties restent enregistrées. À la reprise, le plan repartira de la semaine 1.', yes: 'Mettre en pause', then: () => { S.run.resumeDate = null; S.run.offset = 0; save(); } };
  },
  runAge: d => { S.run.age = Math.max(14, Math.min(80, S.run.age + +d.d)); save(); },
  runHr: d => { S.run.hrMax = Math.max(140, Math.min(220, hrMax(S.run) + +d.d)); save(); },
  runHrAuto: () => { S.run.hrMax = null; save(); },
  runRef: () => { sheet = { type: 'runRef', dist: '', min: '', sec: '' }; },
  runRefSave: () => {
    readFields();
    const dist = num(sheet.dist);
    const dur = num(sheet.min) * 60 + num(sheet.sec);
    if (dist < 3 || dist > 25 || dur < 600) { flash('Indique une distance entre 3 et 25 km et la durée.'); return false; }
    S.run.refPace = refFrom(dist, dur);
    sheet = null;
    save();
    flash('Allures mises à jour : endurance ' + zoneInfo(S.run, 'ef').pace + '.');
  },
  runLog: d => {
    const st = planState(S.run);
    const se = st && d.k !== 'libre' ? st.week.sessions.find(x => x.kind === d.k) : null;
    const easy = !!se && !se.steps[0].race && se.steps.every(x => x.z === 'ef' || x.acc);
    sheet = { type: 'runLog', kind: d.k, title: se && se.title !== KIND[se.kind] ? se.title : '', easy, back: 0, dist: '', min: '', sec: '', dplus: '', hr: '', feel: 'correct', pain: 'aucune' };
  },
  runBack: d => { readFields(); sheet.back = +d.v; },
  runFeel: d => { readFields(); sheet.feel = d.v; },
  runPain: d => { readFields(); sheet.pain = d.v; },
  runSave: () => {
    readFields();
    const f = sheet;
    const dist = num(f.dist);
    const dur = num(f.min) * 60 + num(f.sec);
    if (dist <= 0 || dur <= 0) { flash('Indique au moins la distance et la durée.'); return false; }
    const log = {
      id: Date.now(),
      date: Date.now() - f.back * 86400000,
      kind: f.kind,
      title: f.title,
      dist: Math.round(dist * 100) / 100,
      dur,
      dplus: Math.round(num(f.dplus)) || null,
      hr: Math.round(num(f.hr)) || null,
      feel: f.feel,
      pain: f.pain,
      easy: f.easy
    };
    S.run.logs.unshift(log);
    S.run.logs.sort((a, b) => b.date - a.date);
    sheet = null;
    const msg = adaptPace(S.run);
    save();
    if (log.pain === 'oui') flash('Douleur notée. Repose-toi et n’augmente pas la semaine prochaine.');
    else if (msg) flash(msg);
    else flash('Sortie enregistrée : ' + fmtPace(dur / dist) + ' /km. Bravo !');
  },
  runDel: d => {
    sheet = { type: 'confirm', title: 'Supprimer cette sortie ?', text: 'Elle disparaîtra de l’historique et des courbes.', yes: 'Supprimer', then: () => { S.run.logs = S.run.logs.filter(l => l.id !== +d.id); save(); } };
  },
  runRepeat: () => {
    const st = planState(S.run);
    S.run.offset += 1;
    S.run.repeatWeek = st.weekStart;
    save();
    flash('C’est noté : la semaine prochaine reprendra le même programme.');
  },
  libBack: () => { libDetail = null; },
  wipe: () => {
    sheet = { type: 'confirm', title: 'Tout effacer ?', text: 'Historique, charges et réglages seront supprimés définitivement de ce téléphone.', yes: 'Tout effacer', then: () => { S = store.reset(); view = 'home'; } };
  }
};

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.tagName === 'SELECT') return;
  const a = actions[el.dataset.a];
  if (!a) return;
  if (el.tagName === 'INPUT') {
    const r = a(el.dataset, el);
    if (r !== false) render();
    return;
  }
  e.preventDefault();
  const r = a(el.dataset, el);
  if (r !== false) render();
});

app.addEventListener('input', e => {
  const f = e.target.dataset.f;
  if (f && sheet && f in sheet) sheet[f] = e.target.value;
});

app.addEventListener('change', e => {
  if (e.target.dataset.f === 'raceDate') {
    S.run.raceDate = e.target.value ? new Date(e.target.value + 'T12:00').getTime() : null;
    save();
    render();
    return;
  }
  if (e.target.dataset.a === 'progSel') {
    progressEx = e.target.value;
    render();
  }
});

setInterval(() => {
  flexTick();
  const c = S.current;
  if (!c || view !== 'workout') return;
  const el = document.getElementById('elapsed');
  if (el) el.textContent = mmss(elapsed());
  const b = document.getElementById('budget');
  if (b) {
    const remaining = estimate(c.items, !c.warmup.done, S.settings);
    const left = c.minutes * 60 - elapsed();
    b.textContent = budgetText(remaining, left);
    b.classList.toggle('late', remaining > left + 60);
  }
  if (!c.rest) return;
  const left = (c.rest.endAt - Date.now()) / 1000;
  const sec = Math.ceil(left);
  if (S.settings.sound && sec !== lastBeep) {
    if (sec <= 3 && sec >= 1) tick();
    if (sec === 0) doneSound();
  }
  lastBeep = sec;
  const ov = document.getElementById('overlay');
  if (!ov) return;
  if (left <= 0) {
    if (!ov.classList.contains('go')) {
      ov.classList.add('go');
      if (c.rest.kind === 'cardio') c.warmup.cardio = true;
      render();
    }
    if (left < -8 && c.rest.kind !== 'cardio') { c.rest = null; save(); render(); }
    return;
  }
  const C = 2 * Math.PI * 88;
  const frac = Math.max(0, Math.min(1, left / c.rest.duration));
  const f = document.getElementById('ringFill');
  if (f) f.setAttribute('stroke-dashoffset', C * (1 - frac));
  const t = document.getElementById('ringTxt');
  if (t) t.textContent = mmss(left);
}, 250);

if (S.current || S.flexCur) keepAwake(true);
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
