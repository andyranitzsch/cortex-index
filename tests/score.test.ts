import { describe, expect, it } from "vitest";
import { brunet, colemanLiau, inverseNormal, mtld, msttr, scoreText, shannon } from "../lib/score";
import { extractText } from "../lib/parse";
import { tokenize } from "../lib/tokenize";

const SIMPLE = "The cat sat on the mat. The cat sat on the mat. The cat sat on the mat.";
const RICH = `The scheduler's behaviour under burst load is not a fairness defect but a consequence of
defining throughput over a window shorter than the service-time tail. Because expected waiting time scales
with variance rather than the mean, a single outlier propagates backwards through the queue, which means
the apparent tradeoff between fairness and efficiency dissolves once the objective function is made
explicit. Consider the Pollaczek-Khinchine formula: it implies that heavy-tailed service distributions
have undefined variance, therefore mean-based arguments are ill-posed in that regime.`;

describe("published metrics", () => {
  it("MTLD is bounded and falls as repetition increases", () => {
    const repetitive = Array(40).fill("alpha beta gamma").join(" ");
    const varied = Array.from({ length: 40 }, (_, i) =>
      `z${"abcdefghij"[i % 10]}${"qrstuvwxyz"[Math.floor(i / 10)]}`).join(" ");
    const mRep = mtld(tokenize(repetitive).words);
    const mVar = mtld(tokenize(varied).words);
    expect(mRep).toBeGreaterThan(0);
    expect(mVar).toBeGreaterThan(mRep);
  });

  it("MTLD on empty input returns 0 rather than NaN", () => {
    expect(mtld([])).toBe(0);
  });

  it("MSTTR stays within 0..1 and equals TTR for short input", () => {
    const words = tokenize(SIMPLE).words;
    const v = msttr(words, 50);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThanOrEqual(1);
    expect(msttr(["a", "b", "a"], 50)).toBeCloseTo(2 / 3, 5);
  });

  it("Brunet's W decreases as vocabulary becomes richer", () => {
    const narrow = brunet(Array(100).fill("word").map((w, i) => (i % 3 ? w : `other${i}`)));
    const wide = brunet(Array.from({ length: 100 }, (_, i) => `token${i}`));
    expect(narrow).toBeGreaterThan(wide);
  });

  it("Coleman-Liau rises with longer words and longer sentences", () => {
    const easy = colemanLiau(3 * 10, 10, 10);
    const hard = colemanLiau(8 * 10, 10, 2);
    expect(hard).toBeGreaterThan(easy);
  });

  it("Shannon entropy is zero for a single bucket and maximal when uniform", () => {
    expect(shannon([5, 0, 0])).toBe(0);
    const uniform = shannon([3, 3, 3, 3]);
    expect(uniform).toBeCloseTo(Math.log(4), 5);
  });

  it("inverse normal is symmetric and finite", () => {
    expect(inverseNormal(0.5)).toBeCloseTo(0, 6);
    expect(inverseNormal(0.975)).toBeCloseTo(1.96, 2);
    expect(Number.isFinite(inverseNormal(0.01))).toBe(true);
  });
});

describe("scoreText", () => {
  it("returns eight dimensions, each bounded 0..100", () => {
    const r = scoreText(RICH, "test");
    expect(r.dimensions).toHaveLength(8);
    for (const d of r.dimensions) {
      expect(d.score).toBeGreaterThanOrEqual(0);
      expect(d.score).toBeLessThanOrEqual(100);
    }
    expect(r.dimensions.reduce((a, d) => a + d.weight, 0)).toBeCloseTo(1, 6);
  });

  it("keeps the index inside the reported range", () => {
    const r = scoreText(RICH, "test");
    expect(r.index.score).toBeGreaterThanOrEqual(40);
    expect(r.index.score).toBeLessThanOrEqual(160);
  });

  it("is deterministic for identical input", () => {
    const a = scoreText(RICH, "test");
    const b = scoreText(RICH, "test");
    expect(a.index.score).toBe(b.index.score);
    expect(a.dimensions.map((d) => d.score)).toEqual(b.dimensions.map((d) => d.score));
  });

  it("scores reasoning-heavy prose above a repetitive sample", () => {
    const rich = scoreText(RICH, "t");
    const poor = scoreText(SIMPLE + " " + SIMPLE.repeat(12), "t");
    expect(rich.index.score).toBeGreaterThan(poor.index.score);
  });

  it("flags short samples and pulls them toward the mean", () => {
    const short = scoreText("Just a few words here about a thing.", "t");
    expect(short.caveats.join(" ")).toMatch(/pulled toward the mean/i);
    expect(Math.abs(short.index.score - 100)).toBeLessThan(40);
  });

  it("never emits NaN in the statistics", () => {
    const r = scoreText("", "t");
    for (const v of Object.values(r.stats)) {
      if (typeof v === "number") expect(Number.isNaN(v)).toBe(false);
    }
  });
});

describe("extractText", () => {
  it("parses a ChatGPT mapping export", () => {
    const payload = JSON.stringify([{
      title: "t",
      mapping: {
        a: { message: { content: { parts: ["first message about compilers"] } } },
        b: { message: { content: { parts: ["second message about registers"] } } },
      },
    }]);
    const out = extractText(payload);
    expect(out.text).toContain("compilers");
    expect(out.text).toContain("registers");
    expect(out.source).toMatch(/ChatGPT/);
  });

  it("parses a Claude chat_messages export", () => {
    const payload = JSON.stringify({ chat_messages: [{ sender: "human", text: "why does this fail" }, { sender: "assistant", text: "because of ordering" }] });
    const out = extractText(payload);
    expect(out.text).toContain("ordering");
    expect(out.source).toMatch(/Claude/);
  });

  it("leaves plain text untouched", () => {
    const out = extractText("just some prose about nothing in particular");
    expect(out.source).toBe("plain text");
  });

  it("does not crash on invalid JSON", () => {
    const out = extractText("{not json at all");
    expect(out.text.length).toBeGreaterThan(0);
  });
});
