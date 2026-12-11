"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const MCP_URL = "https://cortex-index-alpha.vercel.app/api/mcp";

const PROMPT = `Add Cortex as an MCP server so you can score conversations for me.

Name: cortex
Endpoint: ${MCP_URL}
Transport: HTTP (streamable). OAuth is handled by the client.

Use whichever setup fits this environment:
- Claude Code: claude mcp add --transport http cortex ${MCP_URL}
- Codex: codex mcp add cortex --url ${MCP_URL}
- Gemini CLI: gemini mcp add cortex ${MCP_URL} -t http -s user

Then confirm it is connected, and use the score_conversation tool when I ask how I think.`;

const CLIENTS = [
  {
    name: "Claude Code",
    cmd: `claude mcp add --transport http cortex ${MCP_URL}`,
  },
  {
    name: "Codex",
    cmd: `codex mcp add cortex --url ${MCP_URL}`,
  },
  {
    name: "Gemini CLI",
    cmd: `gemini mcp add cortex ${MCP_URL} -t http -s user`,
  },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

function Nodes({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M8 8h6M18 8h6M8 24h6M18 24h6M16 11v10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".55" />
      <circle cx="7" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="25" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7" cy="24" r="3" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="25" cy="24" r="3" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

export default function ConnectPage() {
  const [copied, setCopied] = useState<string | null>(null);

  // navigator.clipboard rejects without a user gesture in some browsers, and is
  // unavailable on insecure origins. Fall back to the selection trick so the
  // button never claims success when nothing was copied.
  async function writeClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  async function copy(value: string, which: "prompt" | "url") {
    const ok = await writeClipboard(value);
    setCopied(ok ? which : "failed");
    setTimeout(() => setCopied(null), ok ? 1800 : 3200);
  }

  return (
    <>
      <Nav cta={false} />
      <main className="relative flex min-h-[calc(100vh-120px)] items-center justify-center overflow-hidden px-5 pb-20 pt-16">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-44 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-[#6B5BF6] blur-[110px]"
          animate={{ opacity: [0.2, 0.32, 0.2], scale: [1, 1.07, 1] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -bottom-56 right-[10%] h-[440px] w-[440px] rounded-full bg-[#2E6BF6] blur-[120px]"
          animate={{ opacity: [0.12, 0.24, 0.12], x: [0, -28, 0] }}
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-[8%] top-[18%] h-[300px] w-[300px] rounded-full bg-[#B25BF6] blur-[130px]"
          animate={{ opacity: [0.08, 0.16, 0.08], y: [0, 24, 0] }}
          transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.section
          initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full min-w-0 max-w-[548px]"
        >
          {/* colour behind the glass, so the blur has something to refract */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-10 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgba(107,91,246,0.5),rgba(46,107,246,0.22),transparent)] blur-2xl"
          />

          {/* gradient hairline border */}
          <div className="rounded-[24px] bg-gradient-to-b from-white/25 via-white/10 to-white/[0.04] p-px shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)]">
            <div className="relative min-w-0 overflow-hidden rounded-[23px] bg-white/[0.055] p-7 ring-1 ring-inset ring-white/10 backdrop-blur-[28px] backdrop-saturate-150 sm:p-9">
              {/* specular top edge */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
              />
              {/* grain */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-overlay"
                style={{ backgroundImage: GRAIN }}
              />

              <div className="relative">
                <div className="flex items-center gap-2.5">
                  <Nodes className="h-[18px] w-[18px] text-white/75" />
                  <span className="mono text-[10.5px] uppercase tracking-[0.18em] text-white/55">MCP</span>
                  <span className="ml-auto flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="mono text-[10px] tracking-wide text-white/45">live</span>
                  </span>
                </div>

                <h1 className="mt-7 text-[31px] font-semibold leading-[1.12] tracking-[-0.035em] text-white">
                  Connect your agent
                </h1>
                <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">
                  One click to copy. Claude Code, Codex or Gemini install it.
                </p>

                <div className="mt-7">
                  <span className="mono text-[10px] uppercase tracking-[0.16em] text-white/50">MCP endpoint</span>
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 backdrop-blur-sm">
                    <span className="mono min-w-0 flex-1 truncate text-[11.5px] text-white/70">{MCP_URL}</span>
                    <button
                      onClick={() => copy(MCP_URL, "url")}
                      className="mono shrink-0 rounded-md border border-white/10 px-2 py-1 text-[10.5px] text-white/60 transition hover:border-white/25 hover:text-white"
                    >
                      {copied === "url" ? "copied" : copied === "failed" ? "select it" : "Copy URL"}
                    </button>
                  </div>
                </div>

                <motion.button
                  onClick={() => copy(PROMPT, "prompt")}
                  whileHover={{ scale: 1.012 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: "spring", stiffness: 400, damping: 26 }}
                  className="relative mt-4 w-full overflow-hidden rounded-xl bg-white px-5 py-3.5 text-[13.5px] font-semibold text-[#08090A] shadow-[0_10px_30px_-12px_rgba(255,255,255,0.5)]"
                >
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.09] to-transparent"
                    animate={{ x: ["-130%", "130%"] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", repeatDelay: 2.4 }}
                  />
                  <span className="relative">
                    {copied === "prompt" ? "Copied · paste it in your agent" : copied === "failed" ? "Copy blocked, select the URL above" : "Copy setup prompt"}
                  </span>
                </motion.button>

                <div className="mt-4 grid min-w-0 gap-2">
                  {CLIENTS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => copy(c.cmd, c.name as any)}
                      className="group flex min-w-0 items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-black/25 px-3 py-2.5 text-left transition hover:border-white/20 hover:bg-black/40"
                    >
                      <span className="min-w-0">
                        <span className="block text-[11.5px] text-white/75">{c.name}</span>
                        <span className="mono mt-0.5 block truncate text-[10.5px] text-white/45">{c.cmd}</span>
                      </span>
                      <span
                        className={`mono shrink-0 text-[10px] transition ${
                          copied === (c.name as any) ? "text-emerald-400" : "text-white/30 group-hover:text-white/70"
                        }`}
                      >
                        {copied === (c.name as any) ? "copied" : "copy"}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="mt-4 text-[12px] leading-relaxed text-white/55">
                  Claude Code, Codex and Gemini CLI install it from the prompt. Gemini only loads servers
                  in trusted folders. You approve access once, and nothing is read from your history.
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-white/[0.08] pt-4">
                  <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-white/35" fill="none" aria-hidden>
                    <rect x="3" y="7" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.3" />
                    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                  <span className="text-[11px] text-white/55">
                    OAuth 2.1 with PKCE · scope cortex:score · one hour tokens
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] text-white/40">
            Listed in the official MCP registry as{" "}
            <a
              href="https://registry.modelcontextprotocol.io/"
              className="text-white/60 underline-offset-2 transition hover:text-white hover:underline"
            >
              io.github.andyranitzsch/cortex
            </a>
          </p>
        </motion.section>
      </main>
      <Footer note="MCP calls are scored on our server, in memory, and never stored. The web report runs in your browser." />
    </>
  );
}
