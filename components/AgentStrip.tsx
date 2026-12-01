"use client";

import { motion } from "framer-motion";
import { AgentLogo } from "./AgentLogo";

const AGENTS = [
  { id: "openai", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
  { id: "gemini", name: "Gemini" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "opencode", name: "OpenCode" },
  { id: "cursor", name: "Cursor" },
  { id: "copilot", name: "Copilot" },
  { id: "ollama", name: "Ollama" },
  { id: "perplexity", name: "Perplexity" },
  { id: "mistral", name: "Mistral" },
];

export function AgentStrip() {
  const row = [...AGENTS, ...AGENTS];
  return (
    <div className="relative overflow-hidden py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <motion.div
        className="flex w-max items-center gap-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 26, ease: "linear", repeat: Infinity }}
      >
        {row.map((a, i) => (
          <span key={`${a.id}-${i}`} className="flex items-center gap-2.5 opacity-70 transition-opacity hover:opacity-100">
            <AgentLogo id={a.id} name={a.name} size={20} />
            <span className="text-[13px] text-[#B4B8C0]">{a.name}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
