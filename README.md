# OffSec Command Forge

Client-side command generator for authorized security testing.
No backend, no analytics, no network requests — everything runs in the browser.

## Running

ES modules need HTTP (`file://` won't work — that's a browser CORS rule, not a bug).

    python3 -m http.server 8000

Then open <http://localhost:8000/>.

## Project layout

    index.html              shell + sticky header
    css/style.css           styles (incl. print stylesheet)
    js/config.js            labels, tool URLs, defaults, constants
    js/utils.js             esc, debounce, template resolution, copy, toast
    js/state.js             app state + cmdById + readVars
    js/render.js            card HTML, pagination, targeted updates
    js/filters.js           filtering, live counts, phase tags, URL hash
    js/actions.js           wipe inputs, copy visible as .sh
    js/events.js            event binding, keyboard shortcuts
    js/main.js              bootstrap
    js/commands/
      index.js              composes the five phase files
      information-gathering.js
      pre-exploitation.js
      exploitation.js
      post-exploitation.js
      lateral-movement.js

## Adding commands

Open the phase file that matches the command and append an entry:

| field | required | notes |
|---|---|---|
| `id` | yes | unique string |
| `tool` | yes | key in `TOOLS` (js/config.js) |
| `phase` | yes | usually matches the file you're in |
| `opsec` | yes | `low` \| `medium` \| `noisy` |
| `title` | yes | short label shown on the card |
| `template` | yes | command string |
| `telemetry` | yes | short detection / OPSEC note |
| `templateHash` | no | variant used when the hash field is filled |
| `os` | no | `win` \| `linux` — omit for cross-platform |
| `tags` | no | array of search keywords, clickable on the card |

Placeholders recognised in `template`:
`{ip}`, `{domain}`, `{user}`, `{pass}`, `{hash}`, `{krbtgt}`, `{sid}`, `{ca}`, `{baseDN}`.
Unresolved placeholders are highlighted amber on the card.

### Adding a new tool

Add an entry to `TOOLS` in `js/config.js`:

    newtool: { label: 'New Tool', url: 'https://github.com/…' }

Then reference it from a command via `tool: 'newtool'`. The dropdown, card
badge, and search index all pick it up automatically.

## License

MIT (code) · CC-BY-4.0 (dataset)