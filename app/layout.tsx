import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cortex, how sharp is the mind behind your prompts?",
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ink text-[#EDEEF0] antialiased">{children}</body>
    </html>
  );
}
