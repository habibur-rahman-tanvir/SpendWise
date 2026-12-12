"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <NextThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange><>{children}<Toaster position="top-right" richColors closeButton /></></NextThemeProvider>;
}
