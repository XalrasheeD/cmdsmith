import {
  PAGE_SIZE, TOOLS, OPSEC_LABEL, PHASE_LABEL, DEFAULT_PHASE
} from './config.js';
import { state, cmdById } from './state.js';
import {
  esc, resolveTemplate, resolveTemplateHTML, pickTemplate
} from './utils.js';

export function cardHTML(c, activeTokens) {
  const toolInfo = TOOLS[c.tool] || { label: c.tool, url: null };
  const opsecLabel = OPSEC_LABEL[c.opsec] || c.opsec;
  const phaseLabel = PHASE_LABEL[c.phase] || c.phase || DEFAULT_PHASE;
  const tpl = pickTemplate(c, state.vars);
  const cmdHTML = resolveTemplateHTML(tpl, state.vars);
  const cmdPlain = resolveTemplate(tpl, state.vars);
  const osPart = (c.os && c.os !== 'any')
    ? ' · <span class="os">' + esc(c.os) + '</span>'
    : '';

  // Tool name becomes a link to the tool's repo/docs
  const toolHtml = toolInfo.url
    ? '<a class="tool-link" href="' + esc(toolInfo.url) +
      '" target="_blank" rel="noopener noreferrer" title="Open ' +
      esc(toolInfo.label) + ' docs">' + esc(toolInfo.label) + '</a>'
    : esc(toolInfo.label);

  const tagsHtml = (c.tags || []).map(t => {
    const active = activeTokens.has(t) ? ' active' : '';
    return '<button type="button" class="tag-chip' + active +
      '" data-tag="' + esc(t) + '">' + esc(t) + '</button>';
  }).join('');

  return (
    '<article class="card" data-id="' + esc(c.id) + '">' +
      '<div class="card-head"><span class="card-tool">' +
        esc(phaseLabel) + ' · ' + toolHtml + osPart + ' · ' +
        '<span class="opsec ' + esc(c.opsec) + '">' + esc(opsecLabel) + '</span>' +
      '</span></div>' +
      '<h3 class="card-title">' + esc(c.title) + '</h3>' +
      '<div class="cmd-box">' +
        '<code class="cmd-line" data-plain="' + esc(cmdPlain) + '">' + cmdHTML + '</code>' +
        '<button class="copy-btn" type="button" data-copy>copy</button>' +
      '</div>' +
      (tagsHtml ? '<div class="tag-row">' + tagsHtml + '</div>' : '') +
      (c.telemetry ? '<p class="telemetry">' + esc(c.telemetry) + '</p>' : '') +
    '</article>'
  );
}

export function renderNextPage() {
  const grid = document.getElementById('grid');
  const loadMore = document.getElementById('loadMore');

  if (state.filtered.length === 0) {
    grid.innerHTML = '<div class="empty">no matches</div>';
    loadMore.hidden = true;
    state.lastRenderedPhase = null;
    return;
  }

  const slice = state.filtered.slice(state.rendered, state.rendered + PAGE_SIZE);
  if (slice.length === 0) { updateLoadMore(); return; }

  const showHeaders = state.phase === 'all' && !state.query;
  const phaseCounts = {};
  if (showHeaders) {
    for (let k = 0; k < state.filtered.length; k++) {
      const p = state.filtered[k].phase;
      phaseCounts[p] = (phaseCounts[p] || 0) + 1;
    }
  }

  const activeTokens = new Set(state.query.split(/\s+/).filter(Boolean));
  let prevPhase = state.lastRenderedPhase;
  const parts = [];

  for (let i = 0; i < slice.length; i++) {
    const c = slice[i];
    if (showHeaders && c.phase !== prevPhase) {
      parts.push(
        '<h2 class="phase-heading">' +
          esc(PHASE_LABEL[c.phase] || c.phase) +
          '<span class="count">' + (phaseCounts[c.phase] || 0) + '</span>' +
        '</h2>'
      );
      prevPhase = c.phase;
    }
    parts.push(cardHTML(c, activeTokens));
  }

  // build in a detached holder, then move nodes into a fragment → one reflow
  const holder = document.createElement('div');
  holder.innerHTML = parts.join('');
  const frag = document.createDocumentFragment();
  while (holder.firstChild) frag.appendChild(holder.firstChild);
  grid.appendChild(frag);

  state.rendered += slice.length;
  state.lastRenderedPhase = prevPhase;
  updateLoadMore();
}

export function updateLoadMore() {
  const loadMore = document.getElementById('loadMore');
  const rem = state.filtered.length - state.rendered;
  if (rem > 0) {
    loadMore.hidden = false;
    loadMore.textContent = 'Load ' + Math.min(PAGE_SIZE, rem) +
      ' more (' + rem + ' remaining)';
  } else {
    loadMore.hidden = true;
  }
}

// walk visible .cmd-line nodes and patch innerHTML in place — cards aren't
// rebuilt, so focus and layout survive. compares the plain form to skip
// no-op writes.
export function updateVisibleCommands() {
  const nodes = document.querySelectorAll('#grid .cmd-line');
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const card = node.parentElement.parentElement;
    const cmd = cmdById.get(card.dataset.id);
    if (!cmd) continue;
    const tpl = pickTemplate(cmd, state.vars);
    const plain = resolveTemplate(tpl, state.vars);
    if (node.dataset.plain === plain) continue;
    node.dataset.plain = plain;
    node.innerHTML = resolveTemplateHTML(tpl, state.vars);
  }
}

export function renderPhaseTags() {
  const el = document.getElementById('phaseTags');
  const parts = ['all', ...Object.keys(PHASE_LABEL)].map(phase => {
    const label = phase === 'all' ? 'All' : PHASE_LABEL[phase];
    return '<button class="phase-tag" type="button" data-phase="' +
      esc(phase) + '">' + esc(label) +
      '<span class="count">0</span></button>';
  });
  el.innerHTML = parts.join('');
}

export function setActivePhaseTag(phase) {
  document.querySelectorAll('.phase-tag').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.phase === phase);
  });
}