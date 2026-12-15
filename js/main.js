import { SAFE_DEFAULTS, PHASE_ORDER, TOOLS } from './config.js';
import { BASE_COMMANDS } from './commands/index.js';
import { state, cmdById, readVars } from './state.js';
import { renderPhaseTags, setActivePhaseTag } from './render.js';
import { applyFilters, phaseFromHash } from './filters.js';
import { bindEvents } from './events.js';

function init() {
  // safe lab defaults
  Object.keys(SAFE_DEFAULTS).forEach(k => {
    const el = document.getElementById('v-' + k);
    if (el && SAFE_DEFAULTS[k]) el.value = SAFE_DEFAULTS[k];
  });
  readVars();

  // build id → command map
  cmdById.clear();
  BASE_COMMANDS.forEach(c => cmdById.set(c.id, c));

  // restore phase from URL hash
  const h = phaseFromHash();
  if (h) state.phase = h;

  // phase tag row (creates buttons + zeroed counts), then applyFilters
  // which populates the counts and dropdowns and renders the first page
  renderPhaseTags();
  setActivePhaseTag(state.phase);
  applyFilters();
  bindEvents();

  // live counts in the tagline
  const tagline = document.querySelector('.tagline');
  if (tagline) {
    tagline.textContent =
      'client-side · ' + BASE_COMMANDS.length + ' commands · ' +
      Object.keys(TOOLS).length + ' tools · ' +
      PHASE_ORDER.length + ' phases · no backend, no analytics';
  }
}

init();