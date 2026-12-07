import { useCallback, useState } from "react";
import { applyTheme, loadThemePreference } from "@/lib/store";

export function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = loadThemePreference();
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const toggle = useCallback(() => {
    setDark((current) => {
      const next = !current;
      applyTheme(next);
      return next;
    });
  }, []);

  return { dark, toggle };
}
