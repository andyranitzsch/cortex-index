# cortex-connect

Local bridge for [Cortex](https://cortex-index-alpha.vercel.app). Reads the session stores your
agents already write and serves them on `127.0.0.1:4321` so the site can score them in your browser.
Nothing leaves your machine except the page you already have open.

```bash
curl -fsSL https://raw.githubusercontent.com/andyranitzsch/cortex-index/feat/initial-site/packages/cortex-connect/index.js -o /tmp/cortex-connect.mjs && node /tmp/cortex-connect.mjs
```

Or, once published to npm: `npx cortex-connect`.

Then press **Connect** on the site.

## What it reads

| Agent | Source |
| --- | --- |
| OpenCode | `~/.local/share/opencode/opencode.db` (SQLite, `session_message`) |
| Claude Code | `~/.claude/projects/**/*.jsonl` |
| Codex CLI | `~/.codex/sessions/**/*.jsonl` |

No configuration, no credentials, no API keys. It only reads files these tools wrote for themselves.

## Endpoints

- `GET /health` returns detected agents with session and word counts
- `GET /text?agent=<id>` returns the concatenated transcript

Requires Node 20 or newer. OpenCode reading uses `node:sqlite`, which needs Node 22.5+.
