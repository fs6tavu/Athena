export const ZONES = {
  ef: { label: 'Endurance', talk: 'tu parles facilement', hr: [0.66, 0.75] },
  tempo: { label: 'Tempo', talk: 'quelques mots seulement', hr: [0.8, 0.88] },
  rapide: { label: 'Rapide', talk: 'tu ne peux plus parler', hr: [0.88, 0.95] },
  cote: { label: 'Côte', talk: 'soutenu mais régulier, sans t’arrêter', hr: [0.82, 0.93] },
  trot: { label: 'Trot', talk: 'très lent, tu récupères', hr: null },
  marche: { label: 'Marche', talk: 'tu récupères', hr: null }
};

export const FEEL = { facile: 'Facile', correct: 'Correct', dur: 'Dur' };
export const PAIN = { aucune: 'Aucune', legere: 'Légère', oui: 'Oui, ça a fait mal' };

const ef = min => ({ z: 'ef', min });
const rep = (n, on, off) => ({ rep: n, on, off });
const acc = n => ({ acc: n });

const Q = (title, place, steps) => ({ kind: 'qualite', title, place, steps });
const L = min => ({ kind: 'longue', title: 'Sortie longue', place: 'dehors', steps: [ef(min)] });

export const RUN_WEEKS = [
  { phase: 'Reprise', sessions: [Q('Footing de reprise', 'dehors', [ef(30)]), L(35)] },
  { phase: 'Reprise', sessions: [Q('Footing + accélérations', 'dehors', [ef(30), acc(4)]), L(40)] },
  { phase: 'Reprise', sessions: [Q('Découverte de la côte au tapis', 'tapis', [ef(10), { z: 'cote', min: 15, pct: '6 %', note: 'marche rapide ou petite course' }, ef(5)]), L(45)] },
  { phase: 'Reprise', light: true, sessions: [Q('Footing tranquille', 'dehors', [ef(30)]), L(40)] },
  { phase: 'Endurance et côtes', sessions: [Q('Fractions courtes', 'dehors', [ef(10), rep(6, { z: 'rapide', min: 1 }, { z: 'trot', min: 1 }), ef(10)]), L(50)] },
  { phase: 'Endurance et côtes', sessions: [Q('Côtes au tapis', 'tapis', [ef(10), rep(6, { z: 'cote', min: 2, pct: '8 %' }, { z: 'marche', min: 2, pct: '1 %' }), ef(5)]), L(55)] },
  { phase: 'Endurance et côtes', sessions: [Q('Tempo', 'dehors', [ef(10), rep(3, { z: 'tempo', min: 6 }, { z: 'trot', min: 2 }), ef(10)]), L(60)] },
  { phase: 'Endurance et côtes', light: true, sessions: [Q('Montée continue au tapis', 'tapis', [ef(10), { z: 'cote', min: 15, pct: '6 à 8 %', note: 'marche rapide et course en alternance' }, ef(5)]), L(50)] },
  { phase: 'Spécifique trail', sessions: [Q('Tempo long', 'dehors', [ef(15), rep(3, { z: 'tempo', min: 8 }, { z: 'trot', min: 2 }), ef(10)]), L(65)] },
  { phase: 'Spécifique trail', sessions: [Q('Côtes longues au tapis', 'tapis', [ef(10), rep(8, { z: 'cote', min: 2, pct: '10 %' }, { z: 'marche', min: 2, pct: '1 %' }), ef(5)]), L(75)] },
  { phase: 'Spécifique trail', sessions: [Q('Tempo en 2 blocs', 'dehors', [ef(15), rep(2, { z: 'tempo', min: 12 }, { z: 'trot', min: 3 }), ef(10)]), L(85)] },
  { phase: 'Spécifique trail', light: true, sessions: [Q('Footing + accélérations', 'dehors', [ef(40), acc(4)]), L(60)] },
  { phase: 'Affûtage', sessions: [Q('Côtes de rappel au tapis', 'tapis', [ef(10), rep(6, { z: 'cote', min: 3, pct: '10 %' }, { z: 'marche', min: 2, pct: '1 %' }), ef(5)]), L(90)] },
  { phase: 'Semaine du trail', race: true, sessions: [Q('Footing de veille de course', 'dehors', [ef(30), acc(4)]), { kind: 'longue', title: 'Ton trail 🏁', place: 'course', steps: [{ race: true }] }] }
];

export const RUN_EXTRA = [
  { phase: 'Consolidation', sessions: [Q('Côtes courtes au tapis', 'tapis', [ef(10), rep(10, { z: 'cote', min: 1.5, pct: '10 %' }, { z: 'marche', min: 1.5, pct: '1 %' }), ef(5)]), L(80)] },
  { phase: 'Consolidation', sessions: [Q('Fractions courtes', 'dehors', [ef(15), rep(10, { z: 'rapide', min: 1 }, { z: 'trot', min: 1 }), ef(10)]), L(85)] },
  { phase: 'Consolidation', light: true, sessions: [Q('Footing + accélérations', 'dehors', [ef(40), acc(4)]), L(60)] }
];

export const RUN_MAINT = [
  { phase: 'Entretien', sessions: [Q('Footing + accélérations', 'dehors', [ef(40), acc(6)]), L(55)] },
  { phase: 'Entretien', sessions: [Q('Côtes au tapis', 'tapis', [ef(10), rep(6, { z: 'cote', min: 2, pct: '8 %' }, { z: 'marche', min: 2, pct: '1 %' }), ef(5)]), L(60)] }
];

export const RUN_DEFAULT = {
  resumeDate: null,
  raceDate: null,
  offset: 0,
  age: 37,
  hrMax: null,
  refPace: 367,
  logs: []
};
