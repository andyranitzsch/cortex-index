import type { Report, Dimension, TopicShare } from "./types";
import { tokenize } from "./tokenize";
import {
  ABSTRACT_SUFFIXES, ANCHORS, HEDGES, REASONING_MARKERS, STOPWORDS,
  SUBORDINATORS, TOPIC_BUCKETS,
} from "./reference";

/* ------------------------------------------------------------------ *
 * Published metrics
 * ------------------------------------------------------------------ */

// MTLD — McCarthy (2005). Mean length of the segments of text that keep a
// type-token ratio above `threshold`. Length-robust where plain TTR is not.
export function mtld(tokens: string[], threshold = 0.72): number {
  if (tokens.length === 0) return 0;

  const forward = (seq: string[]) => {
    let factors = 0, types = new Set<string>(), count = 0;
    for (const t of seq) {
      count++; types.add(t);
      if (types.size / count <= threshold) {
        factors += 1; types = new Set(); count = 0;
      }
    }
    if (count > 0) {
      const ttr = types.size / count;
      factors += ttr === 1 ? 1 : (1 - ttr) / (1 - threshold);
    }
    return factors < 1 ? seq.length : seq.length / factors;
  };

  return (forward(tokens) + forward([...tokens].reverse())) / 2;
}

// MSTTR — Johnson (1944) / Hess et al.: mean TTR over fixed windows.
export function msttr(tokens: string[], window = 50): number {
  if (tokens.length < window) {
    return tokens.length ? new Set(tokens).size / tokens.length : 0;
  }
  const ratios: number[] = [];
  for (let i = 0; i + window <= tokens.length; i += window) {
    const slice = tokens.slice(i, i + window);
    ratios.push(new Set(slice).size / window);
  }
  return ratios.reduce((a, b) => a + b, 0) / ratios.length;
}

// Brunet's W — vocabulary richness that penalises length (lower = richer).
export function brunet(tokens: string[]): number {
  const n = tokens.length, v = new Set(tokens).size;
  if (!n || !v) return 0;
  return Math.pow(n, Math.pow(v, -0.165));
}

// Coleman-Liau index — Coleman & Liau (1975). Uses characters, not syllables.
export function colemanLiau(letters: number, words: number, sentences: number): number {
  if (!words || !sentences) return 0;
  const L = (letters / words) * 100;
  const S = (sentences / words) * 100;
  return 0.0588 * L - 0.296 * S - 15.8;
}

export function shannon(values: number[]): number {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total) return 0;
  const h = -values.reduce((acc, v) => {
    if (!v) return acc;
    const p = v / total;
    return acc + p * Math.log(p);
  }, 0);
  return h <= 0 ? 0 : h; // normalise -0: Object.is(-0, 0) is false
}

// Acklam's inverse normal CDF, so the 0-100 composite can be expressed as an
// IQ-style score (mean 100, sd 15) without a statistics dependency.
export function inverseNormal(p: number): number {
  if (p <= 0) return -6; if (p >= 1) return 6;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
             1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
             6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
             -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
             3.754408661907416e+00];
  const pl = 0.02425, ph = 1 - pl;
  let q: number, r: number;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
           ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  }
  if (p > ph) {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
            ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  }
  q = p - 0.5; r = q * q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q /
         (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}

/* ------------------------------------------------------------------ *
 * Mapping helpers
 * ------------------------------------------------------------------ */

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const lin = (v: number, lo: number, hi: number) => clamp(((v - lo) / (hi - lo)) * 100);
const logish = (v: number, lo: number, hi: number) =>
  clamp((Math.log1p(Math.max(0, v) * 100) / Math.log1p(hi * 100)) * 100 * (hi / Math.max(hi, lo)) );

function per100(count: number, words: number) { return words ? (count / words) * 100 : 0; }

function bestSentence(sentences: string[], score: (s: string) => number, fallback = ""): string {
  let best = fallback, bestScore = -1;
  for (const s of sentences) {
    if (s.length < 25) continue;
    const v = score(s);
    if (v > bestScore) { bestScore = v; best = s; }
  }
  return best.length > 240 ? best.slice(0, 237) + "…" : best;
}

function countMarkers(sentence: string, markers: string[]): number {
  const low = sentence.toLowerCase();
  // Substring matching: "hypothes" catches hypo/anchor forms/ hypothesis/ hypothesise.
  return markers.reduce((n, m) => (low.includes(m) ? n + 1 : n), 0);
}

/* ------------------------------------------------------------------ *
 * Scorer
 * ------------------------------------------------------------------ */

const WEIGHTS: Record<string, number> = {
  diversity: 0.15, vocabulary: 0.13, syntax: 0.13, questions: 0.08,
  reasoning: 0.20, abstraction: 0.14, specificity: 0.09, coherence: 0.08,
};

export function scoreText(raw: string, agent = "Unknown agent"): Report {
  const t = tokenize(raw);
  const words = t.words.length;
  const sentences = t.sentences.length || 1;
  const unique = new Set(t.words).size;

  const mtldScore = mtld(t.words);
  const msttrScore = msttr(t.words);
  const brunetScore = brunet(t.words);
  const cli = colemanLiau(t.letters, words, sentences);
  const avgLen = words / sentences;

  // coverage guard: very short inputs cannot support a stable estimate
  const coverage = Math.min(1, words / 350);

  const lowText = t.text.toLowerCase();

  // --- diversity
  const diversity = (0.6 * lin(mtldScore, ANCHORS.mtld.lo, ANCHORS.mtld.hi) +
                     0.4 * lin(msttrScore, ANCHORS.msttr.lo, ANCHORS.msttr.hi));

  // --- vocabulary sophistication: rare/long words + content density + Brunet
  const longWords = t.words.filter((w) => w.length >= 9).length;
  const longShare = words ? longWords / words : 0;
  const contentShare = words ? t.contentWords.length / words : 0;
  const brunetQuality = clamp(100 - lin(brunetScore, 8, 26)); // lower W = richer
  const vocabulary = clamp(
    0.45 * lin(longShare, 0.02, 0.16) +
    0.25 * clamp(contentShare * 130) +
    0.30 * brunetQuality
  );

  // --- syntax: sentence length + clause density + subordination
  const clauseMarks = (t.text.match(/[,;:—()]/g) || []).length;
  const clauseDensity = words ? clauseMarks / words : 0;
  const subordinatorRate = per100(countMarkers(t.text, SUBORDINATORS), words);
  const syntax = clamp(
    0.45 * lin(avgLen, ANCHORS.sentenceLen.lo, ANCHORS.sentenceLen.hi) +
    0.35 * lin(clauseDensity, ANCHORS.clauseDensity.lo, ANCHORS.clauseDensity.hi) +
    0.20 * lin(subordinatorRate, ANCHORS.subordinatorRate.lo, ANCHORS.subordinatorRate.hi)
  );

  // --- questions: how often, and whether they are open-ended
  const questions = t.sentences.filter((s) => /\?\s*$/.test(s));
  const open = questions.filter((s) => /^(why|how|what if|what would|which|compare|what are|in what|to what)\b/i.test(s.trim()));
  const openShare = questions.length ? open.length / questions.length : 0;
  const questionRate = (questions.length / sentences) * 100;
  const questionsScore = clamp(
    0.55 * lin(questionRate, 2, 18) + 0.45 * lin(openShare, ANCHORS.openQuestionShare.lo, ANCHORS.openQuestionShare.hi)
  );

  // --- reasoning: explicit inferential connectives, discounted by hedging
  const reasoningHits = countMarkers(lowText, REASONING_MARKERS);
  const hedgeHits = countMarkers(lowText, HEDGES);
  const reasoningRate = per100(reasoningHits, words);
  const hedgeRate = per100(hedgeHits, words);
  const reasoning = clamp(
    0.8 * lin(reasoningRate, ANCHORS.reasoningRate.lo, ANCHORS.reasoningRate.hi) +
    0.2 * lin(hedgeRate, ANCHORS.hedgeRate.lo, ANCHORS.hedgeRate.hi)
  );

  // --- abstraction: nominalisation + topic breadth
  const abstractHits = t.words.filter((w) => ABSTRACT_SUFFIXES.some((s) => w.endsWith(s) && w.length > 6)).length;
  const abstractShare = words ? abstractHits / words : 0;
  const topicCounts = Object.entries(TOPIC_BUCKETS).map(([name, keys]) => {
    const hits = keys.reduce((n, k) => n + (lowText.split(k).length - 1), 0);
    return { name, hits, share: 0 } as TopicShare;
  });
  const totalTopicHits = topicCounts.reduce((a, b) => a + b.hits, 0);
  const entropy = shannon(topicCounts.map((c) => c.hits));
  const maxEntropy = Math.log(Object.keys(TOPIC_BUCKETS).length);
  const breadth = maxEntropy ? entropy / maxEntropy : 0;
  const abstraction = clamp(
    0.5 * lin(abstractShare, ANCHORS.abstractShare.lo, ANCHORS.abstractShare.hi) +
    0.5 * lin(breadth, ANCHORS.topicEntropy.lo, ANCHORS.topicEntropy.hi)
  );

  // --- specificity: numbers, units, quotations, named entities, code
  const numberTokens = (t.text.match(/\b\d[\d,.]*\s?(%|ms|s|kb|mb|gb|kb\/s|x|k|m|bn)?\b/gi) || []).length;
  const quotes = (t.text.match(/["“][^"”]{12,}["”]/g) || []).length;
  const entities = t.sentences.reduce((n, s) => {
    const mids = s.split(" ").slice(1).filter((w) => /^[A-Z][a-z]{2,}$/.test(w)).length;
    return n + mids;
  }, 0);
  const numberRate = per100(numberTokens, words);
  const entityRate = per100(entities, words);
  const codeShare = words ? (t.codeBlocks.length * 40) / words : 0;
  const specificity = clamp(
    0.40 * lin(numberRate, ANCHORS.numberRate.lo, ANCHORS.numberRate.hi) +
    0.30 * lin(entityRate, ANCHORS.entityRate.lo, ANCHORS.entityRate.hi) +
    0.20 * clamp(quotes * 12) +
    0.10 * clamp(codeShare * 60)
  );

  // --- coherence: does the vocabulary persist between adjacent sentences?
  const overlaps: number[] = [];
  for (let i = 1; i < t.sentences.length; i++) {
    const a = new Set(t.sentences[i - 1].toLowerCase().match(/[a-z]{4,}/g) || []);
    const b = new Set(t.sentences[i].toLowerCase().match(/[a-z]{4,}/g) || []);
    if (!a.size || !b.size) continue;
    let inter = 0;
    b.forEach((w) => { if (a.has(w)) inter++; });
    overlaps.push(inter / Math.min(a.size, b.size));
  }
  const coherenceRaw = overlaps.length ? overlaps.reduce((x, y) => x + y, 0) / overlaps.length : 0;
  const coherence = lin(coherenceRaw, ANCHORS.coherence.lo, ANCHORS.coherence.hi);

  const dimensions: Dimension[] = [
    { key: "diversity", label: "Lexical diversity", score: diversity, weight: WEIGHTS.diversity,
      detail: `MTLD ${mtldScore.toFixed(0)} · MSTTR ${(msttrScore * 100).toFixed(0)}%`,
      evidence: bestSentence(t.sentences, (s) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) || []).size) },
    { key: "vocabulary", label: "Vocabulary range", score: vocabulary, weight: WEIGHTS.vocabulary,
      detail: `${(longShare * 100).toFixed(0)}% long words · Brunet W ${brunetScore.toFixed(1)}`,
      evidence: bestSentence(t.sentences, (s) => (s.match(/[a-z]{9,}/gi) || []).length) },
    { key: "syntax", label: "Syntactic complexity", score: syntax, weight: WEIGHTS.syntax,
      detail: `${avgLen.toFixed(1)} words/sentence · ${(clauseDensity * 100).toFixed(1)} clauses per 100 words`,
      evidence: bestSentence(t.sentences, (s) => (s.match(/[,;:—()]/g) || []).length / Math.max(6, s.split(" ").length)) },
    { key: "questions", label: "Question quality", score: questionsScore, weight: WEIGHTS.questions,
      detail: `${questions.length} questions · ${(openShare * 100).toFixed(0)}% open-ended`,
      evidence: bestSentence(questions, (s) => s.length) },
    { key: "reasoning", label: "Reasoning density", score: reasoning, weight: WEIGHTS.reasoning,
      detail: `${reasoningHits} inferential connectives · ${hedgeHits} hedges`,
      evidence: bestSentence(t.sentences, (s) => countMarkers(s.toLowerCase(), REASONING_MARKERS)) },
    { key: "abstraction", label: "Abstraction", score: abstraction, weight: WEIGHTS.abstraction,
      detail: `${(abstractShare * 100).toFixed(1)}% nominalisations · ${(breadth * 100).toFixed(0)}% topic breadth`,
      evidence: bestSentence(t.sentences, (s) => (s.match(/[a-z]{6,}(ness|ity|ism|tion|ment|ance|ence)\b/gi) || []).length) },
    { key: "specificity", label: "Specificity", score: specificity, weight: WEIGHTS.specificity,
      detail: `${numberRate.toFixed(1)} numbers per 100 words · ${entities} named references`,
      evidence: bestSentence(t.sentences, (s) => (s.match(/\d/g) || []).length) },
    { key: "coherence", label: "Coherence", score: coherence, weight: WEIGHTS.coherence,
      detail: `${(coherenceRaw * 100).toFixed(0)}% adjacent-sentence vocabulary overlap`,
      evidence: bestSentence(t.sentences, (s) => (s.match(/\b(however|therefore|because|which)\b/gi) || []).length) },
  ];

  const composite = dimensions.reduce((acc, d) => acc + d.score * d.weight, 0);

  // Short inputs are pulled toward the mean rather than scored as if complete.
  const adjusted = composite * coverage + 50 * (1 - coverage);
  const p = Math.min(0.995, Math.max(0.005, adjusted / 100));
  const z = inverseNormal(p);
  const indexScore = Math.round(100 + 15 * z);
  const percentile = Math.round(p * 1000) / 10;

  const band =
    indexScore >= 130 ? "Singular" :
    indexScore >= 115 ? "Sharp" :
    indexScore >= 100 ? "Strong" :
    indexScore >= 85 ? "Solid" : "Developing";

  const ranked = topicCounts.filter((c) => c.hits > 0)
    .map((c) => ({ ...c, share: totalTopicHits ? c.hits / totalTopicHits : 0 }))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 5);

  const caveats: string[] = [];
  if (words < 350) caveats.push(`Only ${words} words were analysed. Scores are pulled toward the mean below 350 words.`);
  if (questions.length === 0) caveats.push("No questions were detected, so question quality was scored neutral-low.");
  if (t.codeBlocks.length > 0) caveats.push(`${t.codeBlocks.length} code blocks were excluded from prose metrics.`);
  caveats.push("This measures text, not a person. Style, language and topic shift the numbers.");

  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    agent,
    index: {
      score: indexScore, percentile, band,
      summary: summaryFor(band, dimensions),
    },
    stats: {
      words, sentences, uniqueWords: unique,
      typeTokenRatio: words ? unique / words : 0,
      mtld: Math.round(mtldScore), msttr: Math.round(msttrScore * 1000) / 1000,
      brunet: Math.round(brunetScore * 10) / 10,
      colemanLiau: Math.round(cli * 10) / 10,
      gradeLabel: gradeLabel(cli),
      codeBlocks: t.codeBlocks.length,
      avgSentenceLength: Math.round(avgLen * 10) / 10,
    },
    dimensions: dimensions.map((d) => ({ ...d, score: Math.round(d.score) })),
    topics: ranked,
    caveats,
  };
}

export function ordinal(n: number): string {
  const r = Math.round(n);
  const mod100 = r % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${r}th`;
  return `${r}${["th", "st", "nd", "rd"][r % 10] ?? "th"}`;
}

function gradeLabel(cli: number): string {
  if (cli < 6) return "very plain";
  if (cli < 9) return "plain";
  if (cli < 12) return "standard";
  if (cli < 15) return "dense";
  return "very dense";
}

function summaryFor(band: string, dims: Dimension[]): string {
  const sorted = [...dims].sort((a, b) => b.score - a.score);
  const top = sorted[0], low = sorted[sorted.length - 1];
  const map: Record<string, string> = {
    Singular: "Unusually dense reasoning and vocabulary, sustained across the sample.",
    Sharp: "Clear inferential structure with a wide, precise vocabulary.",
    Strong: "Consistently structured thinking with room in the lower dimensions.",
    Solid: "Competent, mostly concrete reasoning; abstraction is the lever.",
    Developing: "Direct, task-shaped language. Depth appears in bursts, not sustained.",
  };
  return `${map[band]} Strongest signal: ${top.label.toLowerCase()}. Weakest: ${low.label.toLowerCase()}.`;
}
