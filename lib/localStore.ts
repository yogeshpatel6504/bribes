"use client";

import { useCallback, useSyncExternalStore } from "react";
import { readRaw, writeJson } from "./storage";

/* localStorage is an external store, so it is read through useSyncExternalStore
   rather than copied into state in an effect. The server snapshot is null, which
   is what the pages render as "not loaded yet" — so the first client paint
   matches the server and hydration stays clean. */
export type LocalStore<T> = {
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => T | null;
  getServerSnapshot: () => null;
  set: (next: T) => boolean;
};

export function createLocalStore<T>(key: string, parse: (raw: string | null) => T): LocalStore<T> {
  const listeners = new Set<() => void>();
  let lastRaw: string | null = null;
  let value: T | null = null;

  const emit = () => listeners.forEach((l) => l());

  function getSnapshot(): T {
    const raw = readRaw(key);
    if (value === null || raw !== lastRaw) {
      lastRaw = raw;
      value = parse(raw);
    }
    return value;
  }

  return {
    subscribe(onChange) {
      listeners.add(onChange);
      // Another tab writing the same key should be picked up here too.
      const onStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) onChange();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot,
    getServerSnapshot: () => null,
    set(next) {
      const ok = writeJson(key, next);
      // Keep the snapshot authoritative even when the write was refused, so the
      // screen still shows what the reader just did.
      value = next;
      lastRaw = readRaw(key);
      emit();
      return ok;
    },
  };
}

export function useLocalStore<T>(store: LocalStore<T>) {
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const set = useCallback((next: T) => store.set(next), [store]);
  return [value, set] as const;
}
