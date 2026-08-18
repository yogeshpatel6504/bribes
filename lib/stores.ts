"use client";

import { createLocalStore } from "./localStore";
import { freshSeed } from "./seed";
import { KEYS } from "./storage";
import type { LegalRequest, PrivateFiling, Report } from "./types";

function json<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const reportsStore = createLocalStore<Report[]>(KEYS.reports, (raw) => {
  const rows = json<Report[] | null>(raw, null);
  if (!Array.isArray(rows) || !rows.length) return freshSeed();
  return rows.map((r) => ({ ...r, same: Number(r.same) || 0 }));
});

export const confirmationsStore = createLocalStore<string[]>(KEYS.confirmations, (raw) =>
  json<string[]>(raw, []),
);

export const privateFilingsStore = createLocalStore<PrivateFiling[]>(KEYS.privateFilings, (raw) =>
  json<PrivateFiling[]>(raw, []),
);

export const legalRequestsStore = createLocalStore<LegalRequest[]>(KEYS.legalRequests, (raw) =>
  json<LegalRequest[]>(raw, []),
);
