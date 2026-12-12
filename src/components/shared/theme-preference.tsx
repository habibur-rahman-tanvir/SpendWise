"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

export function ThemePreference({ theme }: { theme: string }) {
  const { setTheme } = useTheme();
  useEffect(() => { if (theme === "light" || theme === "dark" || theme === "system") setTheme(theme); }, [setTheme, theme]);
  return null;
}
