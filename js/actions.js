import { SAFE_DEFAULTS } from './config.js';
import { state, readVars } from './state.js';
import { updateVisibleCommands } from './render.js';
import { copyText, toast } from './utils.js';

export function wipeInputs() {
  Object.keys(SAFE_DEFAULTS).forEach(k => {
    const el = document.getElementById('v-' + k);
    if (el) el.value = '';
  });
  readVars();
  updateVisibleCommands();
  toast('inputs cleared');
}

export function copyVisibleAsScript() {
  const nodes = document.querySelectorAll('#grid .cmd-line');
  if (!nodes.length) {
    toast('no commands visible');
    return;
  }

  const lines = [
    '#!/usr/bin/env bash',
    '# OffSec Command Forge — exported ' + new Date().toISOString(),
    '# ' + nodes.length + ' commands',
    ''
  ];

  nodes.forEach(n => {
    const card = n.parentElement.parentElement;
    const titleEl = card.querySelector('.card-title');
    const title = titleEl ? titleEl.textContent : '';
    if (title) lines.push('# ' + title);
    lines.push(n.textContent);   // textContent strips the .ph spans
    lines.push('');
  });

  copyText(lines.join('\n')).then(ok => {
    toast(ok
      ? 'copied ' + nodes.length + ' commands as .sh'
      : 'copy failed');
  });
}