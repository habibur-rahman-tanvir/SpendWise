import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSignedInUser } from "@/lib/server-auth";
import { getDashboardData } from "@/lib/data";
import { monthKey } from "@/lib/utils";
import { DashboardOverview } from "@/components/dashboard/overview";

export default function DashboardPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) { return <Suspense fallback={<div className="h-[70vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><OverviewData searchParams={searchParams}/></Suspense>; }

async function OverviewData({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await getSignedInUser(); if (!user) redirect("/login");
  const params = await searchParams;
  const selected = params.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month) ? params.month : monthKey(new Date(), user.timezone);
  const data = await getDashboardData(user, selected);
  return <DashboardOverview user={user} data={data}/>;
}
