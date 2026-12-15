import {
  TOOLS, OPSEC_LABEL, PHASE_LABEL, DEFAULT_PHASE, PHASE_ORDER
} from './config.js';
import { BASE_COMMANDS } from './commands/index.js';
import { state } from './state.js';
import { esc } from './utils.js';
import { renderNextPage } from './render.js';

// central filter — every other filter-aware code path goes through here
export function filterCommands(f) {
  return BASE_COMMANDS.filter(c => {
    if (f.phase && f.phase !== 'all' && c.phase !== f.phase) return false;
    if (f.tool && f.tool !== 'all' && c.tool !== f.tool) return false;
    if (f.opsec && f.opsec !== 'all' && c.opsec !== f.opsec) return false;
    if (f.query) {
      const hay = (c.title + ' ' + c.template + ' ' + (c.templateHash || '') + ' ' +
        (c.telemetry || '') + ' ' + (c.tags || []).join(' ') + ' ' +
        (PHASE_LABEL[c.phase] || '')).toLowerCase();
      const tokens = f.query.split(/\s+/).filter(Boolean);
      for (let i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) === -1) return false;
      }
    }
    return true;
  });
}

export function applyFilters() {
  state.filtered = filterCommands({
    phase: state.phase,
    tool: state.tool,
    opsec: state.opsec,
    query: state.query
  });

  // stable sort by phase order so section headers group cleanly
  state.filtered.sort((a, b) =>
    PHASE_ORDER.indexOf(a.phase) - PHASE_ORDER.indexOf(b.phase));

  state.rendered = 0;
  state.lastRenderedPhase = null;
  document.getElementById('grid').innerHTML = '';
  renderNextPage();

  updateToolCounts();
  updateOpsecCounts();
  updatePhaseCounts();
}

// counts in each dropdown reflect the OTHER active filters — "if you pick
// this, how many will you get". so picking NetExec shows phase totals within
// NetExec, picking a phase shows tool totals within that phase, etc.
function updateToolCounts() {
  const narrow = filterCommands({
    phase: state.phase, opsec: state.opsec, query: state.query
  });
  const counts = {};
  narrow.forEach(c => { counts[c.tool] = (counts[c.tool] || 0) + 1; });

  const sel = document.getElementById('toolFilter');
  sel.innerHTML =
    '<option value="all">All tools (' + narrow.length + ')</option>' +
    Object.keys(TOOLS).map(k =>
      '<option value="' + esc(k) + '">' + esc(TOOLS[k].label) +
      ' (' + (counts[k] || 0) + ')</option>'
    ).join('');
  sel.value = state.tool;
}

function updateOpsecCounts() {
  const narrow = filterCommands({
    phase: state.phase, tool: state.tool, query: state.query
  });
  const counts = {};
  narrow.forEach(c => { counts[c.opsec] = (counts[c.opsec] || 0) + 1; });

  const sel = document.getElementById('opsecFilter');
  sel.innerHTML =
    '<option value="all">All OPSEC (' + narrow.length + ')</option>' +
    Object.keys(OPSEC_LABEL).map(k =>
      '<option value="' + esc(k) + '">' + esc(OPSEC_LABEL[k]) +
      ' (' + (counts[k] || 0) + ')</option>'
    ).join('');
  sel.value = state.opsec;
}

function updatePhaseCounts() {
  const narrow = filterCommands({
    tool: state.tool, opsec: state.opsec, query: state.query
  });
  const counts = { all: narrow.length };
  narrow.forEach(c => {
    const p = c.phase || DEFAULT_PHASE;
    counts[p] = (counts[p] || 0) + 1;
  });
  document.querySelectorAll('.phase-tag').forEach(btn => {
    const countEl = btn.querySelector('.count');
    if (countEl) countEl.textContent = counts[btn.dataset.phase] || 0;
  });
}

export function phaseFromHash() {
  const h = location.hash.slice(1);
  if (h === 'all' || PHASE_LABEL[h]) return h;
  return null;
}