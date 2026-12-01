"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { extractText } from "@/lib/parse";
import { scoreText } from "@/lib/score";
import { saveReport } from "@/lib/storage";

const PROVIDERS = [
  { id: "ChatGPT / Codex", hint: "conversations.json" },
  { id: "Claude", hint: "chat_messages JSON" },
  { id: "Gemini", hint: "transcript text" },
  { id: "DeepSeek", hint: "thread text" },
  { id: "OpenCode", hint: "jsonl / log" },
  { id: "Other", hint: "any text" },
];

export default function ConnectPage() {
  const router = useRouter();
  const [agent, setAgent] = useState(PROVIDERS[0].id);
  const [raw, setRaw] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const words = useMemo(() => (raw.trim().match(/\S+/g) || []).length, [raw]);
  const ready = words >= 40;

  async function onFile(f: File) {
    const text = await f.text();
    setRaw(text);
    setNote(`${f.name} · ${(f.size / 1024).toFixed(1)} KB loaded`);
  }

  async function loadSample() {
    const res = await fetch("/sample.txt");
    setRaw(await res.text());
    setNote("Sample transcript loaded — this is a real multi-turn session.");
  }

  function analyse() {
    if (!ready) return;
    setBusy(true);
    try {
      const { text, source } = extractText(raw);
      const report = scoreText(text, agent);
      report.agent = `${agent} · ${source}`;
      saveReport(report);
      router.push(`/report?id=${report.id}`);
    } catch (e) {
      setBusy(false);
      setNote(`Could not analyse that input: ${(e as Error).message}`);
    }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="text-[34px] font-semibold tracking-tightest text-white">Connect your agent</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-mute">
          Pick the agent, then paste a conversation or drop an export. Parsing and scoring happen in this
          tab — nothing is sent to a server, and nothing is stored anywhere but your own browser.
        </p>

        <div className="mt-8">
          <label className="mono text-[11px] uppercase tracking-[0.16em] text-mute">Agent</label>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PROVIDERS.map((p) => {
              const active = agent === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setAgent(p.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active ? "border-white/25 bg-white/[0.06]" : "border-hair bg-white/[0.02] hover:border-white/15"
                  }`}
                >
                  <div className="text-[13px] font-medium text-white">{p.id}</div>
                  <div className="mono mt-0.5 text-[10px] text-mute">{p.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between">
            <label className="mono text-[11px] uppercase tracking-[0.16em] text-mute">Conversation</label>
            <span className={`mono text-[11px] ${ready ? "text-mint" : "text-[#6E747E]"}`}>
              {words.toLocaleString()} words{ready ? "" : " · 40 minimum"}
            </span>
          </div>
          <textarea
            value={raw}
            onChange={(e) => { setRaw(e.target.value); setNote(null); }}
            placeholder={"Paste a conversation, or drop an export file below.\n\nHuman: why does the scheduler starve under burst load?\nAssistant: because the queue is FIFO and ..."}
            spellCheck={false}
            className="mt-3 h-64 w-full resize-y rounded-xl border border-hair bg-panel p-4 font-mono text-[12.5px] leading-relaxed text-[#D6D9DF] outline-none transition-colors placeholder:text-[#5B6068] focus:border-white/20"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              ref={fileRef} type="file" accept=".json,.jsonl,.txt,.md,.log" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
            />
            <button className="btn btn-ghost !text-[13px]" onClick={() => fileRef.current?.click()}>
              Choose file
            </button>
            <button className="btn btn-ghost !text-[13px]" onClick={loadSample}>
              Load sample
            </button>
            <button
              className="btn btn-primary ml-auto !text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
              onClick={analyse} disabled={!ready || busy}
            >
              {busy ? "Analysing…" : "Analyse"}
            </button>
          </div>
          {note ? <p className="mono mt-3 text-[11px] text-[#8A8F98]">{note}</p> : null}
        </div>

        <div className="card mt-10 p-5">
          <h2 className="text-[13px] font-medium text-white">What gets measured</h2>
          <ul className="mt-3 grid gap-2 text-[12.5px] text-mute sm:grid-cols-2">
            <li>· MTLD and MSTTR lexical diversity</li>
            <li>· Brunet&apos;s W vocabulary richness</li>
            <li>· Coleman-Liau readability band</li>
            <li>· Clause density and subordination</li>
            <li>· Open-ended question share</li>
            <li>· Inferential connective density</li>
          </ul>
          <p className="mt-4 text-[12px] text-[#6E747E]">
            The full definition set, with anchors and limits, is on the{" "}
            <Link href="/method" className="text-[#A78BFA] hover:text-white">method page</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
