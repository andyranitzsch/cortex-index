"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ScoreRing } from "@/components/ScoreRing";
import { Radar } from "@/components/Radar";
import { DimensionRow } from "@/components/DimensionRow";
import { getReport, latestReport } from "@/lib/storage";
import type { Report } from "@/lib/types";

export default function ReportPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "empty">("loading");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    const found = id ? getReport(id) : latestReport();
    setReport(found);
    setState(found ? "ok" : "empty");
  }, []);

  if (state === "loading") {
    return <><Nav /><main className="mx-auto max-w-5xl px-5 py-24 text-[13px] text-mute">Loading report…</main></>;
  }

  if (state === "empty" || !report) {
    return (
      <>
        <Nav />
        <main className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="text-[28px] font-semibold tracking-tightest text-white">No report yet</h1>
          <p className="mt-3 text-[14px] text-mute">
            Reports live in this browser only, so there is nothing to show until you analyse a conversation.
          </p>
          <Link href="/connect" className="btn btn-primary mt-6">Analyse a conversation</Link>
        </main>
        <Footer />
      </>
    );
  }

  const { index, stats, dimensions, topics, caveats } = report;

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-5 py-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="mono rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-[#B4B8C0]">
            {report.agent}
          </span>
          <span className="mono text-[11px] text-[#6E747E]">
            {new Date(report.createdAt).toLocaleString()} · {stats.words.toLocaleString()} words
          </span>
          <div className="ml-auto flex gap-2">
            <button
              className="btn btn-ghost !py-1.5 !text-[12px]"
              onClick={() => {
                const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `cortex-${report.id}.json`;
                a.click();
              }}
            >
              Download JSON
            </button>
            <Link href="/connect" className="btn btn-primary !py-1.5 !text-[12px]">New analysis</Link>
          </div>
        </div>

        <section className="mt-8 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="card glow relative flex items-center justify-center p-6">
            <ScoreRing score={index.score} band={index.band} />
          </div>
          <div>
            <h1 className="text-[30px] font-semibold leading-tight tracking-tightest text-white">
              {index.band} · {ordinal(index.percentile)} percentile
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-mute">{index.summary}</p>
            <dl className="mono mt-6 grid grid-cols-2 gap-x-8 gap-y-2 text-[12px] sm:grid-cols-4">
              <Stat label="MTLD" value={stats.mtld} />
              <Stat label="MSTTR" value={stats.msttr.toFixed(2)} />
              <Stat label="Brunet W" value={stats.brunet} />
              <Stat label="Grade" value={`${stats.colemanLiau} · ${stats.gradeLabel}`} />
            </dl>
          </div>
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-[300px_1fr]">
          <div className="card flex flex-col items-center p-4">
            <Radar dimensions={dimensions} />
            <p className="mono mt-2 text-center text-[10px] uppercase tracking-widest text-mute">
              eight axes · weighted
            </p>
          </div>
          <div>
            {dimensions.map((d, i) => <DimensionRow key={d.key} d={d} index={i} />)}
          </div>
        </section>

        <section className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="card p-5">
            <h2 className="text-[13px] font-medium text-white">Topic mix</h2>
            <div className="mt-4 space-y-3">
              {topics.length === 0 ? <p className="text-[12px] text-mute">No domain vocabulary detected.</p> : topics.map((t) => (
                <div key={t.name}>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-[#C8CBD1]">{t.name}</span>
                    <span className="mono text-mute">{(t.share * 100).toFixed(0)}%</span>
                  </div>
                  <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, t.share * 100)}%`, background: "linear-gradient(90deg,#22D3EE,#8B5CF6)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <h2 className="text-[13px] font-medium text-white">Sample</h2>
            <dl className="mono mt-4 grid grid-cols-2 gap-y-2 text-[12px]">
              <Stat label="sentences" value={stats.sentences} />
              <Stat label="unique words" value={stats.uniqueWords} />
              <Stat label="TTR" value={stats.typeTokenRatio.toFixed(3)} />
              <Stat label="avg sentence" value={`${stats.avgSentenceLength} w`} />
              <Stat label="code blocks" value={stats.codeBlocks} />
              <Stat label="words" value={stats.words} />
            </dl>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mono text-[11px] uppercase tracking-[0.16em] text-mute">Caveats</h2>
          <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-[#8A8F98]">
            {caveats.map((c) => <li key={c}>· {c}</li>)}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}

function ordinal(n: number): string {
  const r = Math.round(n);
  const mod100 = r % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${r}th`;
  return `${r}${["th", "st", "nd", "rd"][r % 10] ?? "th"}`;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-[#6E747E]">{label}</dt>
      <dd className="mt-0.5 text-[13px] text-white">{value}</dd>
    </div>
  );
}
