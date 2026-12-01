"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AgentStrip } from "@/components/AgentStrip";
import { HeroScore } from "@/components/HeroScore";
import { AgentLogo } from "@/components/AgentLogo";

const STEPS = [
  { n: "01", t: "Run one command", d: "npx cortex-connect. It reads the sessions your agents already saved.", icon: "terminal" },
  { n: "02", t: "Press connect", d: "Cortex finds it on localhost and pulls the transcript. No files, no exports.", icon: "bolt" },
  { n: "03", t: "Read the report", d: "Eight measured dimensions and one index. Scoring happens in your browser.", icon: "chart" },
];

const BARS: [string, number][] = [
  ["Reasoning", 76], ["Abstraction", 68], ["Vocabulary", 61], ["Syntax", 57], ["Specificity", 44],
];

const fade = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="relative overflow-hidden">
          <div className="grid-bg pointer-events-none absolute inset-0" />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[-260px] h-[620px] w-[900px] -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.22), rgba(34,211,238,0.06) 45%, transparent 70%)" }}
            animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-20 sm:pt-24">
            <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.07 }}
              className="mx-auto max-w-3xl text-center">
              <motion.span variants={fade}
                className="mono inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-[#B4B8C0]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
                Runs locally. Nothing uploaded.
              </motion.span>

              <motion.h1 variants={fade}
                className="mt-6 text-[42px] font-semibold leading-[1.04] tracking-tightest text-white sm:text-[62px]">
                Your agents already<br className="hidden sm:block" /> know how you think.
              </motion.h1>

              <motion.p variants={fade} className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-mute">
                Connect once. Cortex reads your saved sessions and scores the reasoning inside them.
              </motion.p>

              <motion.div variants={fade} className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/connect" className="btn btn-primary">Connect your agent</Link>
                <Link href="/report" className="btn btn-ghost">See a report</Link>
              </motion.div>
            </motion.div>

            <div className="mt-14 grid items-stretch gap-4 sm:grid-cols-[220px_1fr]">
              <HeroScore />

              <motion.div
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.2, 0.7, 0.3, 1] }}
                className="card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-medium text-white">Signal breakdown</h2>
                  <span className="mono text-[10px] uppercase tracking-widest text-mute">sample</span>
                </div>
                <div className="mt-5 space-y-4">
                  {BARS.map(([label, v], i) => (
                    <div key={label}>
                      <div className="flex justify-between text-[12px]">
                        <span className="text-[#C8CBD1]">{label}</span>
                        <span className="mono text-mute">{v}</span>
                      </div>
                      <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div className="h-full rounded-full"
                          style={{ background: "linear-gradient(90deg,#22D3EE,#8B5CF6)" }}
                          initial={{ width: 0 }} animate={{ width: `${v}%` }}
                          transition={{ duration: 0.9, delay: 0.4 + i * 0.08, ease: [0.2, 0.7, 0.3, 1] }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="border-y border-hair">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex items-baseline justify-between pt-8">
              <h2 className="text-[13px] font-medium text-white">Connects to</h2>
              <Link href="/connect" className="mono text-[11px] text-mute hover:text-white">all agents →</Link>
            </div>
            <AgentStrip />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div key={s.n} className="card p-5"
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}>
                <div className="flex items-center justify-between">
                  <span className="mono text-[11px] text-[#5E6AD2]">{s.n}</span>
                  <StepIcon kind={s.icon} />
                </div>
                <h3 className="mt-4 text-[15px] font-medium text-white">{s.t}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-mute">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="card glow relative overflow-hidden p-10 text-center">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.16),transparent_62%)]" />
            <h2 className="relative text-[26px] font-semibold tracking-tightest text-white">One command. Then a score.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-[14px] text-mute">
              Your text stays in the browser. The scorer is open source.
            </p>
            <Link href="/connect" className="btn btn-primary relative mt-6">Connect your agent</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function StepIcon({ kind }: { kind: string }) {
  const d = kind === "terminal" ? "M4 7l4 4-4 4M12 15h8"
    : kind === "bolt" ? "M13 3L5 14h6l-1 7 8-11h-6z"
    : "M4 18V9M10 18V5M16 18v-6M22 18v-9";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
