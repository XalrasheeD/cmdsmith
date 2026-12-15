import { SAFE_DEFAULTS } from './config.js';

export const state = {
  vars: { ...SAFE_DEFAULTS },
  filtered: [],
  rendered: 0,
  lastRenderedPhase: null,
  query: '',
  phase: 'all',
  tool: 'all',
  opsec: 'all'
};

export const cmdById = new Map();

export function readVars() {
  Object.keys(SAFE_DEFAULTS).forEach(k => {
    const el = document.getElementById('v-' + k);
    state.vars[k] = el ? el.value.trim() : '';
  });
}