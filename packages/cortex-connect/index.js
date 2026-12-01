#!/usr/bin/env node
// cortex-connect: reads the session stores your agents already write, and serves
// them to cortex-index on localhost. Nothing is uploaded; the browser pulls from
// 127.0.0.1 and does the scoring itself.
//
// Sources (auto-detected, no configuration):
//   OpenCode     ~/.local/share/opencode/opencode.db        (sqlite, session_message)
//   Claude Code  ~/.claude/projects/**/*.jsonl              (one JSON object per line)
//   Codex CLI    ~/.codex/sessions/**/*.jsonl
//
// Usage:  npx cortex-connect        (then open the site, it finds this port)

import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const PORT = Number(process.env.CORTEX_PORT ?? 4321);
const HOME = os.homedir();
const MAX_CHARS = 400_000;

/* ------------------------------- readers ------------------------------- */

function readOpencode() {
  const db = [
    process.env.XDG_DATA_HOME && path.join(process.env.XDG_DATA_HOME, "opencode", "opencode.db"),
    path.join(HOME, ".local", "share", "opencode", "opencode.db"),
  ].find((p) => p && fs.existsSync(p));
  if (!db) return null;

  let sqlite;
  try {
    sqlite = require("node:sqlite");
  } catch {
    return { id: "opencode", name: "OpenCode", sessions: 0, words: 0, text: "", note: "node:sqlite unavailable (need Node 22.5+)" };
  }

  const { DatabaseSync } = sqlite;
  const d = new DatabaseSync(db, { readOnly: true });
  const rows = d.prepare(`
    SELECT s.id, s.title, m.type, m.data
    FROM session_message m
    JOIN session_v2 s ON s.id = m.session_id
    WHERE m.type IN ('user','assistant')
    ORDER BY s.time_updated DESC, m.seq ASC
  `).all();

  const bySession = new Map();
  for (const r of rows) {
    let text = "";
    try {
      const d = JSON.parse(r.data) ?? {};
      if (typeof d.text === "string") text = d.text;
      else if (Array.isArray(d.content)) {
        text = d.content.map((c) => (typeof c === "string" ? c : c?.text ?? "")).join("\n");
      } else if (typeof d.content === "string") text = d.content;
    } catch { /* skip malformed row */ }
    if (!text || text.length < 20) continue;
    if (!bySession.has(r.id)) bySession.set(r.id, { title: r.title, parts: [] });
    bySession.get(r.id).parts.push(text);
  }

  const texts = [...bySession.values()].map((s) => `### ${s.title}\n${s.parts.join("\n\n")}`);
  return {
    id: "opencode", name: "OpenCode",
    sessions: bySession.size,
    text: texts.join("\n\n").slice(0, MAX_CHARS),
  };
}

function readJsonlTree(dir, extract) {
  if (!fs.existsSync(dir)) return null;
  const files = [];
  const walk = (p, depth = 0) => {
    if (depth > 6 || files.length > 400) return;
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const full = path.join(p, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else if (e.name.endsWith(".jsonl") || e.name.endsWith(".json")) files.push(full);
    }
  };
  walk(dir);
  files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);

  const sessions = [];
  for (const f of files.slice(0, 120)) {
    const parts = [];
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      if (!line.trim()) continue;
      try {
        const t = extract(JSON.parse(line));
        if (t) parts.push(t);
      } catch { /* partial line */ }
    }
    if (parts.join("").length > 200) sessions.push(parts.join("\n\n"));
  }
  return { sessions: sessions.length, text: sessions.join("\n\n").slice(0, MAX_CHARS) };
}

function readClaudeCode() {
  const dir = path.join(HOME, ".claude", "projects");
  const r = readJsonlTree(dir, (o) => {
    if (o?.type !== "user" && o?.type !== "assistant") return "";
    const c = o.message?.content;
    if (typeof c === "string") return c;
    if (Array.isArray(c)) return c.filter((x) => x?.type === "text").map((x) => x.text).join("\n");
    return "";
  });
  return r ? { id: "claude-code", name: "Claude Code", ...r } : null;
}

function readCodex() {
  const dir = path.join(HOME, ".codex", "sessions");
  const r = readJsonlTree(dir, (o) => {
    const p = o?.payload ?? o;
    if (p?.type === "message" && typeof p?.content === "string") return p.content;
    if (typeof p?.text === "string") return p.text;
    if (typeof o?.message === "string") return o.message;
    return "";
  });
  return r ? { id: "codex", name: "Codex CLI", ...r } : null;
}

function detect() {
  const found = [];
  for (const fn of [readOpencode, readClaudeCode, readCodex]) {
    try {
      const r = fn();
      if (r) {
        found.push({ ...r, words: ((r.text || "").match(/\S+/g) || []).length });
      }
    } catch (e) {
      found.push({ id: fn.name, name: fn.name, sessions: 0, text: "", words: 0, note: String(e.message).slice(0, 120) });
    }
  }
  return found;
}

/* -------------------------------- server -------------------------------- */

let cache = { at: 0, agents: [] };
function agents() {
  if (Date.now() - cache.at < 5000) return cache.agents;
  cache = { at: Date.now(), agents: detect() };
  return cache.agents;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.writeHead(204).end();

  const json = (code, body) => {
    res.writeHead(code, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (url.pathname === "/health") {
    return json(200, {
      ok: true,
      service: "cortex-connect",
      version: "1.0.0",
      agents: agents().map(({ id, name, sessions, words, note }) => ({ id, name, sessions, words, note })),
    });
  }

  if (url.pathname === "/text") {
    const id = url.searchParams.get("agent");
    const found = agents().find((a) => a.id === id);
    if (!found) return json(404, { error: "unknown agent", available: agents().map((a) => a.id) });
    return json(200, { id: found.id, name: found.name, sessions: found.sessions, words: found.words, text: found.text });
  }

  if (url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/plain" });
    return res.end("cortex-connect is running. Open the Cortex site and press Connect.\n");
  }

  json(404, { error: "not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  const found = agents();
  console.log(`\n  cortex-connect  ·  http://127.0.0.1:${PORT}\n`);
  if (!found.length) {
    console.log("  No agent sessions found yet.");
    console.log("  Checked: opencode.db, ~/.claude/projects, ~/.codex/sessions\n");
  } else {
    for (const a of found) {
      console.log(`  ${a.name.padEnd(12)} ${String(a.sessions).padStart(3)} sessions  ${a.words.toLocaleString()} words${a.note ? "  (" + a.note + ")" : ""}`);
    }
    console.log("\n  Now open the Cortex site and press Connect. Keep this running.\n");
  }
});
