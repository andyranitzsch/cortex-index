import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AgentCard } from "@/components/AgentCard";
import { ScoreRing } from "@/components/ScoreRing";

const agents = [
  { name: "ChatGPT / Codex", blurb: "Drop the conversations.json from your data export. Every thread is parsed, not just the last one.", formats: "json", mark: <Mark d="M6 18V6l12 12V6" /> },
  { name: "Claude", blurb: "Claude's export shape is understood natively — chat_messages are flattened in order.", formats: "json", mark: <Mark d="M16 6a4 4 0 0 1 0 12M8 6a4 4 0 0 0 0 12" /> },
  { name: "Gemini", blurb: "Paste a transcript, or a Takeout export converted to text. Markdown is fine.", formats: "text", mark: <Mark d="M16 6l-4 12-4-12M6 12h12" /> },
  { name: "DeepSeek", blurb: "Paste thread text or a JSON message list. Reasoning traces are scored as written.", formats: "both", mark: <Mark d="M7 6h10l-5 12z" /> },
  { name: "OpenCode", blurb: "Session logs and JSONL transcripts work — one message per line is enough.", formats: "jsonl", mark: <Mark d="M9 8l-4 4 4 4M15 8l4 4-4 4" /> },
  { name: "Anything else", blurb: "If it is text, it scores. A plain paste is a valid sample.", formats: "text", mark: <Mark d="M6 12h12M12 6v12" /> },
];

function Mark({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C8CBD1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="relative overflow-hidden">
          <div className="grid-bg pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute left-1/2 top-[-220px] h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(139,92,246,0.18),transparent_65%)] blur-2xl" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 sm:pt-28">
            <div className="mx-auto max-w-3xl text-center">
              <span className="mono inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] tracking-wide text-[#B4B8C0]">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                Local-first · no model calls · nothing uploaded
              </span>
              <h1 className="mt-6 text-[44px] font-semibold leading-[1.05] tracking-tightest text-white sm:text-[64px]">
                How sharp is the mind<br className="hidden sm:block" /> behind your prompts?
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-mute">
                Connect an agent you already use. Cortex reads the conversations you have with it and
                scores eight dimensions of thinking — lexical range, syntactic complexity, reasoning
                density, abstraction — using published text-analysis measures.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/connect" className="btn btn-primary">Connect your agent</Link>
                <Link href="/method" className="btn btn-ghost">Read the method</Link>
              </div>
              <p className="mono mt-4 text-[11px] text-[#6E747E]">MTLD · MSTTR · Brunet's W · Coleman-Liau</p>
            </div>

            <div className="relative mx-auto mt-16 grid max-w-4xl gap-4 sm:grid-cols-[300px_1fr]">
              <div className="card glow relative flex flex-col items-center justify-center p-6">
                <ScoreRing score={118} band="Sharp" />
                <p className="mt-4 text-center text-[12px] leading-relaxed text-mute">
                  Example profile — 92nd percentile,<br /> strongest on reasoning density
                </p>
              </div>
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-medium text-white">Signal breakdown</h2>
                  <span className="mono text-[10px] uppercase tracking-widest text-mute">sample</span>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    ["Reasoning density", 76], ["Abstraction", 68], ["Lexical diversity", 61],
                    ["Syntactic complexity", 57], ["Specificity", 44],
                  ].map(([label, v]) => (
                    <div key={label as string}>
                      <div className="flex justify-between text-[12px]">
                        <span className="text-[#C8CBD1]">{label}</span>
                        <span className="mono text-mute">{v}</span>
                      </div>
                      <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                        <div className="h-full rounded-full" style={{ width: `${v}%`, background: "linear-gradient(90deg,#22D3EE,#8B5CF6)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="agents" className="border-t border-hair">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="max-w-2xl">
              <h2 className="text-[28px] font-semibold tracking-tightest text-white">Works with what you already have</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-mute">
                No API keys, no OAuth dance. Point Cortex at an export, a log file, or just paste the
                thread. It parses the shapes people actually have on disk.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((a) => <AgentCard key={a.name} {...a} />)}
            </div>
          </div>
        </section>

        <section className="border-t border-hair">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:grid-cols-3">
            {[
              ["01", "Paste or upload", "Drop a transcript from any agent. Everything is parsed in memory, in this tab."],
              ["02", "Eight measures", "Lexical diversity, vocabulary range, syntax, questions, reasoning, abstraction, specificity, coherence."],
              ["03", "One honest number", "A composite expressed on a mean-100 scale, with the raw statistics behind it and the caveats attached."],
            ].map(([n, title, body]) => (
              <div key={n}>
                <span className="mono text-[11px] text-[#5E6AD2]">{n}</span>
                <h3 className="mt-3 text-[16px] font-medium text-white">{title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-mute">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-hair">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="card glow relative overflow-hidden p-10 text-center">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.14),transparent_60%)]" />
              <h2 className="relative text-[26px] font-semibold tracking-tightest text-white">Find out in about ten seconds</h2>
              <p className="relative mx-auto mt-3 max-w-md text-[14px] text-mute">
                Your text never leaves the browser. The score is computed by code you can read.
              </p>
              <Link href="/connect" className="btn btn-primary relative mt-6">Connect your agent</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
