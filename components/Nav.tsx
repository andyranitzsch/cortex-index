"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const links = [
  { href: "/method", label: "Method" },
  { href: "/#agents", label: "Agents" },
  { href: "/report", label: "Report" },
];

export function Nav({ cta = true }: { cta?: boolean }) {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-hair bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="transition-opacity hover:opacity-80"><Logo /></Link>
        <nav className="hidden items-center gap-7 text-[13px] sm:flex">
          {links.map((l) => {
            const active = path === l.href || (l.href !== "/" && path.startsWith(l.href.split("#")[0]) && l.href !== "/");
            return (
              <Link key={l.href} href={l.href}
                className={active ? "text-white" : "text-mute transition-colors hover:text-white"}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        {cta && <Link href="/connect" className="btn btn-primary !py-1.5 !text-[13px]">Connect agent</Link>}
      </div>
    </header>
  );
}
