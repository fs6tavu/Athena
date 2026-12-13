import { DEFAULT_SETTINGS } from './data.js';
import { RUN_DEFAULT } from './rundata.js';
import { FLEX_DEFAULT } from './flexdata.js';

const KEY = 'athena-v1';

function fresh() {
  return { settings: structuredClone(DEFAULT_SETTINGS), rotation: 0, loads: {}, history: [], current: null, run: structuredClone(RUN_DEFAULT), flex: structuredClone(FLEX_DEFAULT), flexCur: null };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    const base = fresh();
    s.settings = { ...base.settings, ...s.settings, increments: { ...base.settings.increments, ...(s.settings || {}).increments } };
    s.run = { ...base.run, ...(s.run || {}) };
    s.flex = { ...base.flex, ...(s.flex || {}) };
    return { ...base, ...s };
  } catch (e) {
    return fresh();
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function reset() {
  localStorage.removeItem(KEY);
  return fresh();
}
