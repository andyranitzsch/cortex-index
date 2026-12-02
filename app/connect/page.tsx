"use client";

import { useState } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const MCP_URL = "https://cortex-index-alpha.vercel.app/api/mcp";

const PROMPT = `Add Cortex as an MCP server so you can score conversations for me.

Name: cortex
Endpoint: ${MCP_URL}
Transport: HTTP (streamable). OAuth is handled by the client.

Use whatever MCP setup this environment supports, for example:
- Claude Code: claude mcp add --transport http cortex ${MCP_URL}
- Codex: codex mcp add cortex --url ${MCP_URL}
- Or add it in the MCP settings or config file

Then confirm it is connected, and use the score_conversation tool when I ask how I think.`;

function Copy({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  async function go() {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  }
  return (
    <button
      onClick={go}
      className="mono shrink-0 rounded-md border border-hair px-2.5 py-1.5 text-[11px] text-mute transition hover:border-white/20 hover:text-white"
    >
      {done ? "copied" : label}
    </button>
  );
}

export default function ConnectPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-[720px] px-6 pb-24 pt-28">
        <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
          Connect your agent
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-mute">
          One prompt. Your agent adds Cortex to itself.
        </p>

        <section className="mt-9">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-[#6E747E]">1 · copy the prompt</span>
            <Copy value={PROMPT} label="copy prompt" />
          </div>
          <pre className="mono mt-3 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-hair bg-panel p-4 text-[11.5px] leading-relaxed text-[#D6D9DF]">
{PROMPT}
          </pre>
        </section>

        <section className="mt-8">
          <span className="mono text-[11px] uppercase tracking-wider text-[#6E747E]">2 · paste it into your agent</span>
          <p className="mt-3 text-[13px] leading-relaxed text-[#C8CBD1]">
            Claude Code, Codex, Cursor, Claude Desktop or ChatGPT. It adds the server, then asks for
            permission once.
          </p>
        </section>

        <section className="mt-9 rounded-xl border border-hair bg-panel px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="mono min-w-0 break-all text-[11.5px] text-[#8A8F98]">{MCP_URL}</span>
            <Copy value={MCP_URL} label="copy url" />
          </div>
        </section>

        <p className="mt-8 text-[11.5px] leading-relaxed text-[#6E747E]">
          Your agent sends the conversation it already has. Cortex never reads your history, and no
          provider exposes it anyway.
        </p>
      </main>
      <Footer />
    </>
  );
}
