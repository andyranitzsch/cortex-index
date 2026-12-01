// Accepts the JSON exports people actually have, plus plain text.
// ChatGPT: array of conversations with a `mapping` of nodes.
// Claude:  { chat_messages: [{ sender, text }] } or an array of those.
// Generic: [{ role, content }] or [{ message: { content: { parts } } }].

type AnyRec = Record<string, any>;

function walkChatGptConv(conv: AnyRec): string {
  const mapping = conv?.mapping ?? {};
  const out: string[] = [];
  for (const key of Object.keys(mapping)) {
    const node = mapping[key];
    const msg = node?.message;
    const parts = msg?.content?.parts;
    if (!Array.isArray(parts)) continue;
    const text = parts.filter((p: unknown) => typeof p === "string").join("\n").trim();
    if (text) out.push(text);
  }
  return out.join("\n\n");
}

function walkMessages(list: unknown): string {
  if (!Array.isArray(list)) return "";
  return list.map((m: AnyRec) => {
    if (typeof m === "string") return m;
    if (typeof m?.text === "string") return m.text;
    if (typeof m?.content === "string") return m.content;
    const parts = m?.message?.content?.parts ?? m?.content?.parts;
    if (Array.isArray(parts)) return parts.filter((p) => typeof p === "string").join("\n");
    if (Array.isArray(m?.chat_messages)) return walkMessages(m.chat_messages);
    return "";
  }).filter(Boolean).join("\n\n");
}

export function extractText(input: string): { text: string; source: string } {
  const trimmed = input.trim();
  if (!trimmed.startsWith("[") && !trimmed.startsWith("{")) {
    return { text: trimmed, source: "plain text" };
  }
  let data: unknown;
  try { data = JSON.parse(trimmed); } catch { return { text: trimmed, source: "plain text" }; }

  if (Array.isArray(data)) {
    const first = data[0] as AnyRec;
    if (first && typeof first === "object" && first.mapping) {
      const text = data.map((c) => walkChatGptConv(c as AnyRec)).filter(Boolean).join("\n\n");
      if (text.trim().length >= 10) return { text, source: `ChatGPT export · ${data.length} conversations` };
    }
    if (first && typeof first === "object" && (first.chat_messages || first.sender)) {
      const text = data.map((c) => walkMessages((c as AnyRec).chat_messages ?? [c])).join("\n\n");
      if (text.trim().length >= 10) return { text, source: `Claude export · ${data.length} conversations` };
    }
    const text = walkMessages(data);
    if (text.trim().length >= 10) return { text, source: `message list · ${data.length} messages` };
  }

  if (data && typeof data === "object") {
    const rec = data as AnyRec;
    if (Array.isArray(rec.conversations)) {
      const text = rec.conversations.map((c: AnyRec) => c.mapping ? walkChatGptConv(c) : walkMessages(c.chat_messages ?? [c])).join("\n\n");
      if (text.trim().length >= 10) return { text, source: `export · ${rec.conversations.length} conversations` };
    }
    if (Array.isArray(rec.chat_messages)) {
      const text = walkMessages(rec.chat_messages);
      if (text.trim().length >= 10) return { text, source: `Claude export · ${rec.chat_messages.length} messages` };
    }
    if (Array.isArray(rec.messages)) {
      const text = walkMessages(rec.messages);
      if (text.trim().length >= 10) return { text, source: `message list · ${rec.messages.length} messages` };
    }
  }

  return { text: trimmed, source: "unrecognised JSON, scored as text" };
}
