export function esc(v) {
  return String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

export function debounce(fn, ms) {
  let t = null;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(null, args), ms);
  };
}

// plain text — for copy and cache keys
export function resolveTemplate(tpl, v) {
  const baseDN = v.domain
    ? v.domain.split('.').filter(Boolean).map(p => 'DC=' + p).join(',')
    : '{baseDN}';
  return tpl
    .replace(/\{ip\}/g, v.ip || '{ip}')
    .replace(/\{domain\}/g, v.domain || '{domain}')
    .replace(/\{user\}/g, v.user || '{user}')
    .replace(/\{pass\}/g, v.pass || '{pass}')
    .replace(/\{hash\}/g, v.hash || '{hash}')
    .replace(/\{krbtgt\}/g, v.krbtgt || '{krbtgt}')
    .replace(/\{sid\}/g, v.sid || '{sid}')
    .replace(/\{ca\}/g, v.ca || '{ca}')
    .replace(/\{baseDN\}/g, baseDN);
}

// HTML version — wraps unresolved placeholders in a span for highlighting
export function resolveTemplateHTML(tpl, v) {
  const baseDN = v.domain
    ? v.domain.split('.').filter(Boolean).map(p => 'DC=' + p).join(',')
    : null;
  const map = {
    ip: v.ip, domain: v.domain, user: v.user, pass: v.pass,
    hash: v.hash, krbtgt: v.krbtgt, sid: v.sid, ca: v.ca, baseDN
  };
  const re = /\{(ip|domain|user|pass|hash|krbtgt|sid|ca|baseDN)\}/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(tpl)) !== null) {
    out += esc(tpl.slice(last, m.index));
    const key = m[1];
    const val = map[key];
    out += val
      ? esc(val)
      : '<span class="ph">{' + esc(key) + '}</span>';
    last = m.index + m[0].length;
  }
  out += esc(tpl.slice(last));
  return out;
}

export function pickTemplate(cmd, vars) {
  if (vars.hash && cmd.templateHash) return cmd.templateHash;
  return cmd.template;
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) { return false; }
}

let toastTimer = null;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}