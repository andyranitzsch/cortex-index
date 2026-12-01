"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AgentLogo } from "@/components/AgentLogo";
import { scoreText } from "@/lib/score";
import { extractText } from "@/lib/parse";
import { saveReport } from "@/lib/storage";

type BridgeAgent = { id: string; name: string; sessions: number; words: number };
type Phase = "probing" | "found" | "missing" | "reading" | "error";

const BRIDGE = "http://127.0.0.1:4321";
const MCP_URL = "https://cortex-index-alpha.vercel.app/api/mcp";
const COMMAND =
  "curl -fsSL https://raw.githubusercontent.com/andyranitzsch/cortex-index/feat/initial-site/packages/cortex-connect/index.js -o /tmp/cortex-connect.mjs && node /tmp/cortex-connect.mjs";

const LOGOS: Record<string, string> = {
  opencode: "opencode", "claude-code": "claude", codex: "openai",
};

export default function ConnectPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("probing");
  const [agents, setAgents] = useState<BridgeAgent[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [raw, setRaw] = useState("");

  const probe = useCallback(async () => {
    setPhase("probing");
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 2500);
      const res = await fetch(`${BRIDGE}/health`, { signal: ctl.signal, cache: "no-store" });
      clearTimeout(t);
      const data = await res.json();
      const list: BridgeAgent[] = (data.agents || []).filter((a: BridgeAgent) => a.sessions > 0);
      setAgents(list);
      setPicked(list[0]?.id ?? null);
      setPhase(list.length ? "found" : "missing");
      if (!list.length) setNote("The bridge is running but found no sessions yet.");
    } catch {
      setPhase("missing");
    }
  }, []);

  // Primary path: the connector opens a link with the transcript gzipped into the
  // URL fragment. The fragment is never sent to a server, so this is a local handoff.
  useEffect(() => {
    const m = window.location.hash.match(/[#&]d=([A-Za-z0-9_-]+)/);
    if (!m) { probe(); return; }
    (async () => {
      setPhase("reading");
      try {
        const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
        const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, "="));
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
        const data = JSON.parse(await new Response(stream).text());
        const report = scoreText(data.text, `${data.name} · ${data.sessions} sessions`);
        saveReport(report);
        window.history.replaceState(null, "", "/connect");
        router.push(`/report?id=${report.id}`);
      } catch (e) {
        setPhase("missing");
        setNote(`Could not read the link: ${(e as Error).message}`);
      }
    })();
  }, [probe, router]);

  async function connect() {
    if (!picked) return;
    setPhase("reading");
    try {
      const res = await fetch(`${BRIDGE}/text?agent=${encodeURIComponent(picked)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`bridge returned ${res.status}`);
      const data = await res.json();
      const agent = agents.find((a) => a.id === picked);
      const report = scoreText(data.text, `${agent?.name ?? picked} · ${data.sessions} sessions`);
      saveReport(report);
      router.push(`/report?id=${report.id}`);
    } catch (e) {
      setPhase("found");
      setNote(`Could not read the transcript: ${(e as Error).message}`);
    }
  }

  function analysePaste() {
    const { text, source } = extractText(raw);
    const report = scoreText(text, `Pasted transcript · ${source}`);
    saveReport(report);
    router.push(`/report?id=${report.id}`);
  }

  async function copyMcp() {
    try { await navigator.clipboard.writeText(MCP_URL); setCopiedMcp(true); setTimeout(() => setCopiedMcp(false), 1600); } catch {}
  }

  async function copy() {
    try { await navigator.clipboard.writeText(COMMAND); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
  }

  const words = useMemo(() => (raw.trim().match(/\S+/g) || []).length, [raw]);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-2xl px-5 py-14">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-[32px] font-semibold tracking-tightest text-white">Connect your agent</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-mute">
            One command reads your local sessions. No exports, no uploads.
          </p>
        </motion.div>

        {/* one-click connector */}
        <section className="mt-8">
          <div className="flex items-center gap-2">
            <Step n={1} done={false} />
            <h2 className="text-[13px] font-medium text-white">Connect with OAuth</h2>
          </div>
          <div className="card mt-3 p-5">
            <p className="text-[13px] leading-relaxed text-[#C8CBD1]">
              Add Cortex as a connector. You approve it once, then your agent can send a conversation
              to be scored.
            </p>
            <div className="mono mt-4 flex items-center justify-between gap-3 rounded-lg border border-hair bg-black/30 px-3 py-2">
              <span className="min-w-0 break-all text-[11.5px] text-[#D6D9DF]">{MCP_URL}</span>
              <button onClick={copyMcp} className="shrink-0 rounded border border-hair px-2 py-1 text-[10px] text-mute hover:border-white/20 hover:text-white">
                {copiedMcp ? "copied" : "copy"}
              </button>
            </div>
            <ol className="mt-4 space-y-2 text-[12.5px] leading-relaxed text-mute">
              <li><span className="text-white">Claude</span> · Settings → Connectors → Add connector → paste the URL → Allow</li>
              <li><span className="text-white">ChatGPT</span> · Settings → Connectors → Add custom MCP server → paste the URL</li>
            </ol>
            <p className="mt-4 text-[11.5px] leading-relaxed text-[#6E747E]">
              This is read-on-demand: the agent calls Cortex with the conversation in front of it.
              No provider lets an app read past chats, so nothing is backfilled.
            </p>
          </div>
        </section>

        {/* step 2 */}
        <section className="mt-8">
          <div className="flex items-center gap-2">
            <Step n={2} done={phase === "found"} />
            <h2 className="text-[13px] font-medium text-white">Or: read local sessions</h2>
          </div>

          <div className="mt-3 rounded-xl border border-hair bg-panel p-4">
            <div className="flex items-start gap-2">
              <span className="mono select-none pt-0.5 text-[12px] text-[#5E6AD2]">$</span>
              <code className="mono min-w-0 flex-1 break-all text-[11.5px] leading-relaxed text-[#D6D9DF]">{COMMAND}</code>
            </div>
            <div className="mt-3 flex justify-end">
              <button onClick={copy} className="mono rounded-md border border-hair px-2.5 py-1 text-[11px] text-mute transition hover:border-white/20 hover:text-white">
                {copied ? "copied" : "copy command"}
              </button>
            </div>
          </div>
          <p className="mono mt-2 text-[11px] text-[#6E747E]">It opens this page with your sessions already attached.</p>
        </section>

        {/* step 2 */}
        <section className="mt-8">
          <div className="flex items-center gap-2">
            <Step n={3} done={phase === "found"} />
            <h2 className="text-[13px] font-medium text-white">
              {phase === "probing" ? "Looking for the connector" : phase === "found" ? "Session found" : phase === "reading" ? "Building your profile" : "Waiting for the connector"}
            </h2>
          </div>

          {phase === "probing" && (
            <div className="card mt-3 flex items-center gap-3 p-4">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#8B5CF6]" />
              <span className="mono text-[12px] text-mute">checking 127.0.0.1:4321</span>
            </div>
          )}

          {phase === "missing" && (
            <div className="card mt-3 p-4">
              <p className="text-[13px] leading-relaxed text-[#C8CBD1]">
                Run the command above in a terminal. It opens a link with your sessions attached.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={probe} className="btn btn-ghost !py-1.5 !text-[12px]">Check again</button>
                <Link href="/method" className="btn btn-ghost !py-1.5 !text-[12px]">What it reads</Link>
              </div>
            </div>
          )}

          {(phase === "found" || phase === "reading") && (
            <div className="mt-3 space-y-2">
              {agents.map((a) => {
                const active = picked === a.id;
                return (
                  <button key={a.id} onClick={() => setPicked(a.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${active ? "border-white/25 bg-white/[0.06]" : "border-hair bg-white/[0.02] hover:border-white/15"}`}>
                    <AgentLogo id={LOGOS[a.id] ?? a.id} name={a.name} size={22} />
                    <span className="flex-1">
                      <span className="block text-[13px] font-medium text-white">{a.name}</span>
                      <span className="mono block text-[11px] text-mute">{a.sessions} sessions · {a.words.toLocaleString()} words</span>
                    </span>
                    <span className={`h-3 w-3 rounded-full border ${active ? "border-[#8B5CF6] bg-[#8B5CF6]" : "border-white/25"}`} />
                  </button>
                );
              })}
              <button onClick={connect} disabled={phase === "reading" || !picked}
                className="btn btn-primary mt-2 w-full !py-2.5 disabled:opacity-50">
                {phase === "reading" ? "Reading sessions…" : "Build my profile"}
              </button>
            </div>
          )}

          {note && <p className="mono mt-3 text-[11px] text-[#8A8F98]">{note}</p>}
        </section>

        {/* fallback */}
        <details className="mt-10 border-t border-hair pt-6">
          <summary className="cursor-pointer text-[12.5px] text-mute transition hover:text-white">
            No local agent? Paste a transcript instead
          </summary>
          <div className="mt-4">
            <textarea value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false}
              placeholder="Paste any conversation. JSON exports from ChatGPT or Claude also work."
              className="h-40 w-full resize-y rounded-xl border border-hair bg-panel p-4 font-mono text-[12px] leading-relaxed text-[#D6D9DF] outline-none placeholder:text-[#5B6068] focus:border-white/20" />
            <div className="mt-3 flex items-center justify-between">
              <span className="mono text-[11px] text-[#6E747E]">{words.toLocaleString()} words</span>
              <button onClick={analysePaste} disabled={words < 40}
                className="btn btn-ghost !text-[12px] disabled:opacity-40">Analyse text</button>
            </div>
          </div>
        </details>
      </main>
      <Footer />
    </>
  );
}

function Step({ n, done }: { n: number; done: boolean }) {
  return (
    <span className={`mono flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${done ? "border-[#8B5CF6] bg-[#8B5CF6] text-white" : "border-white/20 text-mute"}`}>
      {done ? "✓" : n}
    </span>
  );
}
