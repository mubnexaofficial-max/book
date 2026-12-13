import { useEffect, useState } from "react";

// useState that mirrors itself into localStorage (demo-mode persistence).
// Also listens to the "storage" event so two open tabs (e.g. customer + admin)
// stay in sync in demo mode.
export function usePersist(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota / private mode */
    }
  }, [key, value]);
  useEffect(() => {
    const on = (e) => {
      if (e.key !== key || e.newValue === null) return;
      try { setValue(JSON.parse(e.newValue)); } catch { /* ignore */ }
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, [key]);
  return [value, setValue];
}
