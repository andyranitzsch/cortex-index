import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cortex — how sharp is the mind behind your prompts?",
  description:
    "Connect an AI agent you already use and get a research-grounded read on the reasoning density, vocabulary range and abstraction in your own conversations. Runs locally in your browser.",
  openGraph: {
    title: "Cortex",
    description: "Measure the thinking in your AI conversations. Locally.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-[#EDEEF0] antialiased">{children}</body>
    </html>
  );
}
