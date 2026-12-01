import { ordinal, scoreText } from "./score";

export const SERVER_INFO = { name: "cortex", version: "1.0.0" };

export const PROTOCOL_VERSION = "2025-06-18";

export const TOOLS = [
  {
    name: "score_conversation",
    description:
      "Score a conversation transcript on eight dimensions of thinking (lexical diversity, vocabulary range, syntactic complexity, question quality, reasoning density, abstraction, specificity, coherence) and return a Cortex Index. Use this when the user asks how they think, how smart a conversation is, or wants their profile scored.",
    inputSchema: {
      type: "object",
      properties: {
        transcript: {
          type: "string",
          description: "The conversation text to score. Include both sides of the dialogue.",
        },
        label: {
          type: "string",
          description: "Optional name for the source, for example 'Claude', 'ChatGPT' or 'OpenCode'.",
        },
      },
      required: ["transcript"],
    },
  },
  {
    name: "explain_index",
    description:
      "Explain what a Cortex Index number means, including the eight dimensions, the weights and the published measures behind them. Use when the user asks how the score is calculated or whether it is scientific.",
    inputSchema: {
      type: "object",
      properties: {
        score: { type: "number", description: "Optional index value to interpret." },
      },
    },
  },
] as const;

export function callTool(name: string, args: Record<string, unknown>) {
  if (name === "score_conversation") {
    const transcript = String(args.transcript ?? "");
    if (transcript.trim().length < 40) {
      return {
        content: [{ type: "text", text: "Transcript too short to score. Provide at least a few sentences." }],
        isError: true,
      };
    }
    const label = String(args.label ?? "Agent conversation");
    const report = scoreText(transcript, label);
    const dims = report.dimensions.map((d) => `${d.label}: ${d.score}/100 (${d.detail})`).join("\n");
    const topics = report.topics.map((t) => `${t.name} ${(t.share * 100).toFixed(0)}%`).join(", ");
    return {
      content: [{
        type: "text",
        text: [
          `Cortex Index: ${report.index.score} (${report.index.band}, ${ordinal(report.index.percentile)} percentile)`,
          `${report.index.summary}`,
          "",
          dims,
          "",
          topics ? `Topics: ${topics}` : "",
          `Sample: ${report.stats.words} words, ${report.stats.sentences} sentences, MTLD ${report.stats.mtld}.`,
        ].filter(Boolean).join("\n"),
      }],
    };
  }

  if (name === "explain_index") {
    const score = typeof args.score === "number" ? args.score : null;
    return {
      content: [{
        type: "text",
        text: [
          score ? `A Cortex Index of ${score} sits on a mean-100, sd-15 scale.` : "Cortex reports an index on a mean-100, sd-15 scale.",
          "It is a weighted composite of eight measures: MTLD and MSTTR lexical diversity,",
          "Brunet's W richness, LS2 advanced-token ratio against the 3,000 most frequent words,",
          "clause density, open-ended question share, inferential connective density, nominalisation",
          "rate, Shannon entropy across twelve topic domains, and adjacent-sentence overlap.",
          "Every number is computed deterministically by the scorer in this repo. No model judges the text.",
        ].join(" "),
      }],
    };
  }

  return { content: [{ type: "text", text: `Unknown tool: ${name}` }], isError: true };
}

export type JsonRpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: any };

export function handleRpc(req: JsonRpcRequest) {
  const id = req.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });

  switch (req.method) {
    case "initialize":
      return ok({
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          "Cortex scores the thinking in a conversation. Call score_conversation with the transcript when the user asks about their cognitive profile.",
      });
    case "notifications/initialized":
      return null;
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call":
      return ok(callTool(req.params?.name, req.params?.arguments ?? {}));
    case "ping":
      return ok({});
    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${req.method}` } };
  }
}

export const MCP_METADATA_URL = "/api/mcp";
