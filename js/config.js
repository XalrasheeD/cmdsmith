// labels, defaults, constants — no logic here

export const PAGE_SIZE = 12;
export const VAR_DEBOUNCE = 90;
export const SEARCH_DEBOUNCE = 170;

// Each tool has a label (shown on the card) and a URL (the card links to it).
// Adding a command with a new tool? Add it here too.
export const TOOLS = {
  netexec:         { label: 'NetExec',         url: 'https://github.com/Pennyw0rth/NetExec' },
  impacket:        { label: 'Impacket',        url: 'https://github.com/fortra/impacket' },
  certipy:         { label: 'Certipy',         url: 'https://github.com/ly4k/Certipy' },
  bloodhound:      { label: 'BloodHound',      url: 'https://github.com/SpecterOps/BloodHound' },
  evilwinrm:       { label: 'Evil-WinRM',      url: 'https://github.com/Hackplayers/evil-winrm' },
  nmap:            { label: 'Nmap',            url: 'https://nmap.org/' },
  rubeus:          { label: 'Rubeus',          url: 'https://github.com/GhostPack/Rubeus' },
  responder:       { label: 'Responder',       url: 'https://github.com/lgandx/Responder' },
  kerbrute:        { label: 'kerbrute',        url: 'https://github.com/ropnop/kerbrute' },
  ldapsearch:      { label: 'ldapsearch',      url: 'https://www.openldap.org/' },
  'enum4linux-ng': { label: 'enum4linux-ng',   url: 'https://github.com/cddmp/enum4linux-ng' },
  samba:           { label: 'Samba',           url: 'https://www.samba.org/' },
  windapsearch:    { label: 'windapsearch',    url: 'https://github.com/ropnop/windapsearch' },
  smbmap:          { label: 'smbmap',          url: 'https://github.com/ShawnDEvans/smbmap' },
  freerdp:         { label: 'FreeRDP',         url: 'https://github.com/FreeRDP/FreeRDP' },
  mimikatz:        { label: 'Mimikatz',        url: 'https://github.com/gentilkiwi/mimikatz' }
};

export const OPSEC_LABEL = { low: 'low', medium: 'medium', noisy: 'noisy' };

export const PHASE_LABEL = {
  'information-gathering': 'Information Gathering',
  'pre-exploitation': 'Pre-Exploitation',
  'exploitation': 'Exploitation',
  'post-exploitation': 'Post-Exploitation',
  'lateral-movement': 'Lateral Movement'
};

export const PHASE_ORDER = [
  'information-gathering',
  'pre-exploitation',
  'exploitation',
  'post-exploitation',
  'lateral-movement'
];

export const DEFAULT_PHASE = 'information-gathering';

export const SAFE_DEFAULTS = {
  ip: '10.10.11.45',
  domain: 'corp.local',
  user: 'svc_scan',
  pass: 'P@ssw0rd123',
  hash: '',
  krbtgt: '',
  sid: '',
  ca: ''
};