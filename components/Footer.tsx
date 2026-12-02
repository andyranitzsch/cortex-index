import Link from "next/link";

export function Footer({ note }: { note?: string }) {
  return (
    <footer className="border-t border-hair">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-[12px] text-mute sm:flex-row sm:items-center sm:justify-between">
        <p>{note ?? "Cortex, analysis runs in your browser. Nothing you paste leaves the page."}</p>
        <div className="flex items-center gap-5">
          <Link href="/method" className="hover:text-white">Method</Link>
          <a href="https://github.com/andyranitzsch/cortex-index" className="hover:text-white">GitHub</a>
          <span className="mono">v1.0</span>
        </div>
      </div>
    </footer>
  );
}
