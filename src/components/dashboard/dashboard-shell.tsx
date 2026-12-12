import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getSignedInUser } from "@/lib/server-auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { ThemePreference } from "@/components/shared/theme-preference";

export function DashboardShell({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950"><div className="h-16 animate-pulse bg-white dark:bg-slate-900"/></div>}><AuthenticatedShell>{children}</AuthenticatedShell></Suspense>;
}

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const user = await getSignedInUser();
  if (!user) redirect("/login");
  return <div className="min-h-screen bg-slate-50/80 dark:bg-slate-950"><ThemePreference theme={user.theme}/><DashboardSidebar name={user.name} email={user.email}/><div className="pt-[68px] lg:ml-[260px] lg:pt-0"><div className="mx-auto min-h-screen max-w-[1600px] px-4 pb-10 pt-7 sm:px-7 lg:px-9 lg:pt-9">{children}</div></div></div>;
}
