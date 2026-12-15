import { VAR_DEBOUNCE, SEARCH_DEBOUNCE } from './config.js';
import { state, readVars } from './state.js';
import { debounce, copyText, toast } from './utils.js';
import { applyFilters, phaseFromHash } from './filters.js';
import { renderNextPage, updateVisibleCommands, setActivePhaseTag } from './render.js';
import { wipeInputs, copyVisibleAsScript } from './actions.js';

export function bindEvents() {
  const searchEl = document.getElementById('search');

  // variable inputs — debounced, targeted updates only
  const onVarInput = debounce(() => {
    readVars();
    updateVisibleCommands();
  }, VAR_DEBOUNCE);
  Object.keys(state.vars).forEach(k => {
    const el = document.getElementById('v-' + k);
    if (el) el.addEventListener('input', onVarInput);
  });

  // search
  searchEl.addEventListener('input', debounce(() => {
    state.query = searchEl.value.trim().toLowerCase();
    applyFilters();
  }, SEARCH_DEBOUNCE));

  // phase tag clicks
  document.getElementById('phaseTags').addEventListener('click', e => {
    const btn = e.target.closest('.phase-tag');
    if (!btn) return;
    state.phase = btn.dataset.phase;
    setActivePhaseTag(state.phase);
    history.replaceState(null, '', state.phase === 'all'
      ? location.pathname + location.search
      : '#' + state.phase);
    applyFilters();
  });

  // browser back / hash change
  window.addEventListener('hashchange', () => {
    const h = phaseFromHash();
    if (h) {
      state.phase = h;
      setActivePhaseTag(state.phase);
      applyFilters();
    }
  });

  // tool / opsec
  document.getElementById('toolFilter').addEventListener('change', e => {
    state.tool = e.target.value;
    applyFilters();
  });
  document.getElementById('opsecFilter').addEventListener('change', e => {
    state.opsec = e.target.value;
    applyFilters();
  });

  // pagination
  document.getElementById('loadMore').addEventListener('click', renderNextPage);

  // grid click delegation — copy + tag chip
  document.getElementById('grid').addEventListener('click', e => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const line = copyBtn.parentElement.querySelector('.cmd-line');
      if (!line) return;
      copyText(line.textContent).then(ok => {
        if (ok) {
          copyBtn.classList.add('copied');
          copyBtn.textContent = 'copied';
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.textContent = 'copy';
          }, 1200);
        } else {
          toast('copy failed');
        }
      });
      return;
    }

    const tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      const tag = tagBtn.dataset.tag;
      const tokens = state.query.split(/\s+/).filter(Boolean);
      const idx = tokens.indexOf(tag);
      if (idx !== -1) tokens.splice(idx, 1);
      else tokens.push(tag);
      state.query = tokens.join(' ');
      searchEl.value = state.query;
      applyFilters();
    }
  });

  // header actions
  document.getElementById('wipeBtn').addEventListener('click', wipeInputs);
  document.getElementById('copyVisibleBtn').addEventListener('click', copyVisibleAsScript);

  // keyboard: / focuses search, Esc clears it
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ae = document.activeElement;
      const tag = ae ? ae.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
          (ae && ae.isContentEditable)) return;
      e.preventDefault();
      searchEl.focus();
      searchEl.select();
      return;
    }
    if (e.key === 'Escape' && document.activeElement === searchEl) {
      if (searchEl.value) {
        searchEl.value = '';
        state.query = '';
        applyFilters();
      } else {
        searchEl.blur();
      }
    }
  });

  // before printing, load every remaining page so the sheet has all commands
  window.addEventListener('beforeprint', () => {
    while (state.rendered < state.filtered.length) {
      renderNextPage();
    }
  });
}