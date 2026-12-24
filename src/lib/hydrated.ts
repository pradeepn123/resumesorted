"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useResumes } from "./store";

/** False on the server and first paint, so saved data never mismatches server HTML. */
export const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/** Pick up edits from another tab instead of overwriting them. */
export function useTabSync() {
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === "patra-resumes") void useResumes.persist.rehydrate(); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
}
