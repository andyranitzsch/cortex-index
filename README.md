# Cortex

**How sharp is the mind behind your prompts?**

Connect an AI agent you already use, ChatGPT/Codex, Claude, Gemini, DeepSeek, OpenCode, anything ,
and Cortex scores the thinking in your own conversations across eight dimensions, using published
text-analysis measures rather than a language model's opinion.

Everything runs in the browser. No API keys, no uploads, no server-side storage.

---

## Why it is built this way

LLMs are bad at grading intelligence: they flatter, they drift between runs, and they leak their own
stylistic preferences into the judgement. Cortex replaces the judge with deterministic code, so the
same transcript always produces the same score, and anyone can read the formula.

The trade is that the numbers are narrower than the claim. That is why every report carries its
caveats and why the composite is called a Cortex Index rather than an IQ.

## The eight dimensions

| Dimension | Measured with |
| --- | --- |
| Lexical diversity | MTLD (McCarthy 2005), MSTTR over 50-token windows |
| Vocabulary range | long-word share, content density, Brunet's W (1978) |
| Syntactic complexity | words/sentence, clause density, subordinator rate |
| Question quality | question rate, share of open-ended (why/how/compare) |
| Reasoning density | inferential connectives per 100 words, calibrated hedging |
| Abstraction | nominalisation rate, Shannon entropy over 12 topic domains |
| Specificity | numbers/units, named references, quotations, code presence |
| Coherence | adjacent-sentence vocabulary overlap |

Composite weights: reasoning 20%, diversity 15%, abstraction 14%, vocabulary 13%, syntax 13%,
specificity 9%, questions 8%, coherence 8%. The 0–100 composite is treated as a percentile and mapped
through an inverse normal CDF to a mean-100, sd-15 scale.

Read the full rationale at `/method`.

## Supported inputs

- **ChatGPT / Codex**, `conversations.json` from the data export (`mapping` nodes are walked)
- **Claude**, export with `chat_messages`
- **Generic JSON**, `[{role, content}]`, `[{message: {content: {parts}}}]`, `{messages: [...]}`
- **JSONL / logs / plain text**, anything textual, code fences excluded from prose metrics

## Run locally

```bash
npm install
npm run dev      # http://localhost:3111
npm test         # metric + scorer unit tests
npm run build    # production build
```

## Deploy

Standard Next.js app, zero configuration on Vercel:

```bash
vercel --prod
```

## Accuracy notes

- Samples under 350 words are pulled toward the mean and flagged.
- Terse or non-native writing scores low on syntax while reasoning well, the dimensions are meant to
  be read together, not as a single verdict.
- Copy-pasted text inflates vocabulary without reflecting the writer.
- The reference population is modelled, not measured. Treat percentiles as shape, not fact.

## Structure

```
app/            routes: landing, connect, report, method
components/     score ring, radar, dimension rows, nav, cards
lib/score.ts    the entire scorer, metrics, mapping, composite
lib/parse.ts    export parsers for ChatGPT / Claude / generic / text
lib/tokenize.ts sentence + word segmentation, syllable estimate
tests/          vitest suite pinning metric behaviour
```

## License

MIT

## Connector (OAuth + MCP)

Cortex exposes an MCP server at `/api/mcp`. Add it as a connector in Claude or ChatGPT,
approve once, and the agent can score the conversation it is looking at.

- Discovery: `/.well-known/oauth-protected-resource`, `/.well-known/oauth-authorization-server`
- Flow: authorization code with S256 PKCE, HMAC-signed tokens. Access tokens last one hour, refresh tokens 30 days and are not rotated (no revocation store).
- Scope: `cortex:score` only. No provider exposes past chat history, so nothing is backfilled.

## MCP registry listing

Cortex is listed as `io.github.andyranitzsch/cortex`. The manifest is `server.json` at the
repo root, and publishing runs from GitHub Actions using OIDC, so no registry credentials
are stored anywhere:

- Workflow: `.github/workflows/publish-mcp.yml` (manual `workflow_dispatch`)
- Bump `version` in `server.json` before re-running, the registry rejects duplicate versions
- Verify: `curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=andyranitzsch"`
