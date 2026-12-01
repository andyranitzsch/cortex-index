import type { Report } from "./types";

const KEY = "cortex:reports";
const LIMIT = 12;

export function saveReport(r: Report): void {
  if (typeof window === "undefined") return;
  try {
    const all = listReports();
    const next = [r, ...all.filter((x) => x.id !== r.id)].slice(0, LIMIT);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* quota or private mode: report still renders from memory */ }
}

export function listReports(): Report[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Report[]) : [];
  } catch { return []; }
}

export function getReport(id: string): Report | null {
  return listReports().find((r) => r.id === id) ?? null;
}

export function latestReport(): Report | null {
  return listReports()[0] ?? null;
}
