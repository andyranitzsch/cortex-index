import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const metrics = [
  ["MTLD", "McCarthy (2005). Mean length of the segments of text that hold a type-token ratio above 0.72. Length-robust where plain TTR collapses as text grows."],
  ["MSTTR", "Johnson (1944); Hess et al. (1986). Mean TTR across fixed 50-token windows, so long samples are not penalised for being long."],
  ["Brunet's W", "Brunet (1978). W = N^(V^-0.165). Lower values mean a richer vocabulary relative to sample size; it is inverted before scoring."],
  ["Coleman-Liau", "Coleman & Liau (1975). 0.0588L − 0.296S − 15.8, using letters per 100 words and sentences per 100 words. Reported as a grade band, not as intelligence."],
];

export default function MethodPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="text-[34px] font-semibold tracking-tightest text-white">Method</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-mute">
          Cortex is a text analyser, not an oracle. Every number below is computed by deterministic code in
          your browser. There is no model call and no server, so the same input always produces the same
          report.
        </p>

        <h2 className="mt-10 text-[17px] font-medium text-white">The eight dimensions</h2>
        <ol className="mt-4 space-y-4 text-[13.5px] leading-relaxed text-[#B4B8C0]">
          <li><strong className="text-white">Lexical diversity</strong>, MTLD and MSTTR. Measures how much distinct vocabulary is sustained, not just used once.</li>
          <li><strong className="text-white">Vocabulary range</strong>, share of long words, content-word density, and Brunet&apos;s W.</li>
          <li><strong className="text-white">Syntactic complexity</strong>, mean sentence length, clause density, and subordinator rate.</li>
          <li><strong className="text-white">Question quality</strong>, how often questions appear and whether they are open-ended (why/how/compare) rather than yes/no.</li>
          <li><strong className="text-white">Reasoning density</strong>, inferential connectives (because, therefore, implies, counterexample) per 100 words, partly credited for calibrated hedging.</li>
          <li><strong className="text-white">Abstraction</strong>, nominalisation rate plus Shannon entropy across twelve topic domains.</li>
          <li><strong className="text-white">Specificity</strong>, numbers, units, named references, quotations, and code presence.</li>
          <li><strong className="text-white">Coherence</strong>, mean vocabulary overlap between adjacent sentences, a cheap proxy for topical persistence.</li>
        </ol>

        <h2 className="mt-10 text-[17px] font-medium text-white">Composite</h2>
        <p className="mt-3 text-[13.5px] leading-relaxed text-[#B4B8C0]">
          Dimensions are weighted (reasoning 20%, abstraction 14%, diversity 15%, vocabulary 13%, syntax 13%,
          specificity 9%, questions 8%, coherence 8%) and summed to a 0–100 composite. That composite is treated
          as a percentile and mapped through an inverse normal CDF to a mean-100, sd-15 scale. The result is
          labelled a Cortex Index, deliberately not an IQ.
        </p>

        <h2 className="mt-10 text-[17px] font-medium text-white">Where it breaks</h2>
        <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-[#B4B8C0]">
          <li>· Short samples are unstable, so anything under 350 words is pulled toward the mean and flagged.</li>
          <li>· Non-native or unusually terse writers can score low on syntax while reasoning well.</li>
          <li>· Copy-pasted text inflates vocabulary without reflecting the writer&apos;s own range.</li>
          <li>· Topic breadth rewards polymaths and penalises specialists who are deep instead of wide.</li>
          <li>· The reference population is modelled, not measured. Treat the percentile as a shape, not a fact.</li>
        </ul>

        <h2 className="mt-10 text-[17px] font-medium text-white">Metric definitions</h2>
        <div className="mt-4 space-y-4">
          {metrics.map(([name, body]) => (
            <div key={name} className="card p-4">
              <h3 className="mono text-[12px] uppercase tracking-widest text-[#A78BFA]">{name}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#B4B8C0]">{body}</p>
            </div>
          ))}
        </div>


        <h2 className="mt-10 text-[17px] font-medium text-white">Sources</h2>
        <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#B4B8C0]">
          <li>McCarthy, P. M. (2005). An assessment of the range of lexical diversity measures. <span className="mono text-[11px]">Behavior Research Methods</span>.</li>
          <li>McCarthy, P. M., and Jarvis, S. (2010). MTLD, vocd-D, and HD-D: a validation study of sophisticated approaches to lexical diversity assessment.</li>
          <li>Johnson, W. (1944). Studies in language behavior: a program of research. <span className="mono text-[11px]">Psychological Monographs</span>. MSTTR follows from this tradition.</li>
          <li>Brunet, E. (1978). <span className="mono text-[11px]">Le vocabulaire de Jean Giraudoux, structure et evolution</span>. W index.</li>
          <li>Coleman, M., and Liau, T. L. (1975). A computer readability formula designed for machine scoring. <span className="mono text-[11px]">Journal of Applied Psychology</span>.</li>
          <li>Laufer, B., and Nation, P. (1995). Vocabulary size and use: lexical richness in L2 written production. LS2 advanced-token ratio.</li>
          <li>Snowdon, D. A., et al. (1996). Linguistic ability in early life and cognitive function in late life. <span className="mono text-[11px]">JAMA</span>. Idea density.</li>
          <li>Kintsch, W., and Keenan, J. (1973). Reading rate and retention as a function of the number of propositions.</li>
          <li>Brown, C., et al. (2008). CPIDR 3: automated measurement of propositional idea density.</li>
          <li>Shannon, C. E. (1948). A mathematical theory of communication. Topic entropy.</li>
          <li>Word frequency bands: <a className="text-[#A78BFA] hover:text-white" href="https://github.com/hermitdave/FrequencyWords">FrequencyWords</a>, OpenSubtitles 2018, MIT licence.</li>
        </ul>

        <p className="mt-10 text-[12px] leading-relaxed text-[#6E747E]">
          Source is in the repository, <span className="mono">lib/score.ts</span> contains the whole scorer, and the
          unit tests pin the metric behaviour.
        </p>
      </main>
      <Footer />
    </>
  );
}
