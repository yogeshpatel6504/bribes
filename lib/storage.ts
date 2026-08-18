/* Prototype storage. The three prototypes used a sandbox `window.storage` API;
   in the app that becomes localStorage, which is per browser and per device.
   Nothing here survives the port to task 2 of BUILD-PLAN.md — public reports
   move to Postgres, private filings to a second, separate project. */

export const KEYS = {
  reports: "bina-raseed-reports-v1",
  confirmations: "bina-raseed-my-confirmations-v1",
  privateFilings: "bina-raseed-private-v1",
  legalRequests: "bina-raseed-legalreq-v1",
} as const;

export const ATT_PUBLIC = "bina-raseed-att:";
export const ATT_PRIVATE = "bina-raseed-priv-att:";

const available = () => {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
};

export function readJson<T>(key: string, fallback: T): T {
  if (!available()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Returns false when the write failed, so the UI can say the data will not survive a reload. */
export function writeJson(key: string, value: unknown): boolean {
  if (!available()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readRaw(key: string): string | null {
  if (!available()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeRaw(key: string, value: string): boolean {
  if (!available()) return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string) {
  if (!available()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* nothing to do */
  }
}

export const attKey = (prefix: string, id: string, index: number) => `${prefix}${id}:${index}`;

export function saveAttachments(prefix: string, id: string, images: string[]): boolean {
  let ok = true;
  images.forEach((src, i) => {
    if (!writeRaw(attKey(prefix, id, i), src)) ok = false;
  });
  return ok;
}

export function deleteAttachments(prefix: string, id: string, count: number) {
  for (let i = 0; i < count; i++) removeKey(attKey(prefix, id, i));
}
