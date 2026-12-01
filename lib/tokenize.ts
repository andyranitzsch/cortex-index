export type Tokenized = {
  text: string;
  sentences: string[];
  words: string[];
  contentWords: string[];
  codeBlocks: string[];
  letters: number;
  syllables: number;
};

const SENT_SPLIT = /(?<=[.!?])\s+(?=[A-Z0-9"“(\[])/;

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(SENT_SPLIT)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function extractCode(text: string): { prose: string; codeBlocks: string[] } {
  const blocks: string[] = [];
  const prose = text.replace(/```[\s\S]*?```/g, (m) => {
    blocks.push(m);
    return " [code] ";
  });
  return { prose, codeBlocks: blocks };
}

// Rough syllable count: vowel groups, with a silent-e correction. Good enough
// for a readability index; not a pronunciation model.
export function syllablesOf(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  const groups = w.match(/[aeiouy]+/g);
  let n = groups ? groups.length : 1;
  if (w.endsWith("e") && n > 1 && !/[aeiou]e$/.test(w)) n -= 1;
  return Math.max(1, n);
}

export function tokenize(raw: string): Tokenized {
  const { prose, codeBlocks } = extractCode(raw || "");
  const words = (prose.toLowerCase().match(/[a-z][a-z'’-]*/g) || []).map((w) =>
    w.replace(/['’]s$/, "")
  );
  const letters = words.reduce((n, w) => n + w.replace(/[^a-z]/g, "").length, 0);
  const syllables = words.reduce((n, w) => n + syllablesOf(w), 0);
  return {
    text: prose,
    sentences: splitSentences(prose),
    words,
    contentWords: words.filter((w) => !STOP.has(w)),
    codeBlocks,
    letters,
    syllables,
  };
}

const STOP = new Set(`a about above after again against all am an and any are as at be because been before being below between both but by can cannot could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why with would you your yours`.split(/\s+/));

export { STOP };
