// Reference material for the scorer. Everything here is either a published
// metric definition (MTLD, MSTTR, Brunet, Coleman-Liau) or a curated lexicon
// used as a proxy. No model calls: scoring is deterministic and local.

export const STOPWORDS = new Set(`a about above after again against all am an and any are aren't as at be because been before being below between both but by can cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves also just really quite rather get got make made thing things lot much many`.split(/\s+/));

export const SUBORDINATORS = ["although","though","whereas","while","unless","because","since","if","whether","which","that","who","whom","whose","after","before","until","when","whereby","insofar"];

export const REASONING_MARKERS = [
  "because","therefore","thus","hence","consequently","however","although","nevertheless","whereas",
  "implies","suggest","hypothes","evidence","assume","assumption","infer","derive","prove","falsif",
  "counterexample","tradeoff","trade-off","constraint","if and only if","assuming","given that",
  "on the other hand","in contrast","more precisely","that is","i.e.","e.g.","conversely","causal"
];

export const HEDGES = ["probably","likely","unlikely","maybe","perhaps","roughly","approximately","arguably","it seems","appears","tends to","may","might","could"];

export const ABSTRACT_SUFFIXES = ["ness","ity","ism","tion","sion","ment","ance","ence","acy","ology","ship","hood","itude"];

export const CONCRETE_HINTS = ["today","tomorrow","yesterday","here","there","bought","went","ate","walked","clicked","opened","ran","called","texted"];

// Topic ontology: keyword -> bucket. Deliberately broad and overlapping;
// a message can contribute to several buckets.
export const TOPIC_BUCKETS: Record<string, string[]> = {
  "Computer science": ["algorithm","compiler","runtime","memory","thread","concurrency","api","latency","cache","distributed","kernel","protocol","typescript","python","rust","javascript","database","index","queue","serialization","container","kubernetes","server","client","http","tls","auth"],
  "Mathematics": ["theorem","proof","lemma","probability","distribution","linear","matrix","vector","integral","derivative","topology","graph","polynomial","statistics","variance","bayes","optimization","convergence","integer","geometry"],
  "Science": ["physics","chemistry","biology","experiment","hypothesis","molecule","protein","cell","quantum","relativity","entropy","energy","species","evolution","neuron","dna","climate","particle"],
  "Philosophy": ["epistemology","ethics","ontology","consciousness","metaphysics","causality","morality","free will","meaning","paradox","dialectic","phenomenology","utilitarian","virtue"],
  "Business": ["revenue","margin","churn","pricing","market","customer","growth","strategy","acquisition","retention","forecast","capital","valuation","pipeline","b2b","saas"],
  "Law": ["statute","liability","jurisdiction","contract","plaintiff","defendant","regulation","compliance","precedent","tort","gdpr","copyright","patent","arbitration"],
  "Medicine": ["patient","diagnosis","dose","clinical","symptom","therapy","trial","mortality","pathway","receptor","syndrome","treatment","infection"],
  "Linguistics": ["syntax","semantics","phoneme","morphology","pragmatics","etymology","dialect","grammar","corpus","lexical","discourse"],
  "Design": ["typography","layout","hierarchy","contrast","spacing","component","palette","accessibility","affordance","interface","wireframe","usability"],
  "Economics": ["inflation","monetary","supply","demand","elasticity","gdp","labor","markets","capitalism","tariff","subsidy","liquidity"],
  "Crypto": ["wallet","blockchain","consensus","signature","nonce","merkle","evm","solidity","defi","staking","ledger","smart contract"],
  "Engineering": ["tolerance","actuator","sensor","beam","load","torque","thermal","hydraulic","fatigue","manufacturing","assembly"],
};

export const COMMON_WORDS = STOPWORDS;

// Reference anchors used to map raw metrics onto 0-100. Documented in /method.
export const ANCHORS = {
  mtld: { lo: 20, hi: 110 },
  msttr: { lo: 0.55, hi: 0.82 },
  sentenceLen: { lo: 9, hi: 28 },
  clauseDensity: { lo: 0.05, hi: 0.55 },
  subordinatorRate: { lo: 0.004, hi: 0.045 },
  reasoningRate: { lo: 0.002, hi: 0.025 },
  hedgeRate: { lo: 0.0, hi: 0.02 },
  abstractShare: { lo: 0.004, hi: 0.045 },
  numberRate: { lo: 0.001, hi: 0.02 },
  entityRate: { lo: 0.004, hi: 0.05 },
  topicEntropy: { lo: 0.35, hi: 0.95 },
  coherence: { lo: 0.02, hi: 0.28 },
  openQuestionShare: { lo: 0.15, hi: 0.85 },
};
