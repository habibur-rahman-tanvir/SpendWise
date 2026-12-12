"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="inline-flex dark:hidden" aria-hidden="true">
        <Moon size={18} />
      </span>
      <span className="hidden dark:inline-flex" aria-hidden="true">
        <Sun size={18} />
      </span>
    </Button>
  );
}
