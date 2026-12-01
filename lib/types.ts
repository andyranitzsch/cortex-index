export type DimensionKey =
  | "diversity" | "vocabulary" | "syntax" | "questions"
  | "reasoning" | "abstraction" | "specificity" | "coherence";

export type Dimension = {
  key: DimensionKey;
  label: string;
  score: number;       // 0-100
  weight: number;      // 0-1
  detail: string;      // one-line explanation with the raw number
  evidence: string;    // representative sentence
};

export type TopicShare = { name: string; share: number; hits: number };

export type Stats = {
  words: number;
  sentences: number;
  uniqueWords: number;
  typeTokenRatio: number;
  mtld: number;
  msttr: number;
  brunet: number;
  colemanLiau: number;
  gradeLabel: string;
  codeBlocks: number;
  avgSentenceLength: number;
};

export type Report = {
  id: string;
  createdAt: string;
  agent: string;
  index: { score: number; percentile: number; band: string; summary: string };
  stats: Stats;
  dimensions: Dimension[];
  topics: TopicShare[];
  caveats: string[];
};
