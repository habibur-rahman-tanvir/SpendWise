import { redirect } from "next/navigation";
import { ArrowDownLeft, ArrowUpRight, CircleDollarSign, CreditCard } from "lucide-react";
import { getSignedInUser } from "@/lib/server-auth";
import { getActivitySummary, getCategories, getTransactionPage } from "@/lib/data";
import { monthKey } from "@/lib/utils";
import { TransactionManager } from "@/components/transactions/transaction-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { MonthlyExpenseLineChart } from "@/components/charts/finance-charts";

type Search = { q?: string; category?: string; from?: string; to?: string; sort?: string; page?: string; type?: string; new?: string };

export async function TransactionPage({ mode, searchParams }: { mode: "all" | "income" | "expense"; searchParams: Promise<Search> }) {
  const user = await getSignedInUser(); if (!user) redirect("/login");
  const params = await searchParams;
  const categories = await getCategories(user.id);
  const page = Number(params.page ?? 1);
  const selectedType = mode === "all" ? params.type : mode;
  const data = await getTransactionPage(user, { type: selectedType, category: params.category, search: params.q, from: params.from, to: params.to, sort: params.sort, page: Number.isFinite(page) ? page : 1 });
  const filters = { search: params.q, category: params.category, from: params.from, to: params.to, sort: params.sort, type: selectedType };
  let summary: Awaited<ReturnType<typeof getActivitySummary>> | null = null;
  if (mode !== "all") summary = await getActivitySummary(user, mode, monthKey(new Date(), user.timezone));
  return <div className="space-y-6">
    {summary && <div className="grid gap-4 lg:grid-cols-[.8fr_1.2fr]"><Card><CardHeader className="flex-row items-center justify-between"><div><div className="text-xs font-semibold text-slate-500">This month</div><CardTitle className="mt-2 text-2xl">{formatMoney(summary.total,user.currency)}</CardTitle><p className="mt-1 text-xs text-slate-500">{summary.count} recorded {mode === "income" ? "income entries" : "expenses"}</p></div><span className={`grid size-11 place-items-center rounded-xl ${mode === "income" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}`}>{mode === "income" ? <CircleDollarSign size={20}/> : <CreditCard size={20}/>}</span></CardHeader><CardContent><div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Top categories</div>{summary.categories.length ? <div className="mt-3 space-y-3">{summary.categories.slice(0,3).map((item)=>{const percent=summary!.total?Math.round(item.amountMinor/summary!.total*100):0;return <div key={item.name}><div className="flex justify-between gap-2 text-xs"><span className="truncate text-slate-600 dark:text-slate-300">{item.name}</span><span className="font-semibold text-slate-800 dark:text-slate-100">{formatMoney(item.amountMinor,user.currency)}</span></div><div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full" style={{width:`${percent}%`,background:item.color}}/></div></div>})}</div>:<p className="mt-2 text-xs text-slate-400">Your category totals will appear once you add activity.</p>}</CardContent></Card><Card><CardHeader className="flex-row items-center justify-between"><div><CardTitle className="text-base">Monthly {mode === "income" ? "income" : "expense"} trend</CardTitle><p className="mt-1 text-xs text-slate-500">Recent six months</p></div><span className="grid size-9 place-items-center rounded-xl bg-slate-50 text-slate-500 dark:bg-slate-800">{mode === "income" ? <ArrowDownLeft size={17}/> : <ArrowUpRight size={17}/>}</span></CardHeader><CardContent><MonthlyExpenseLineChart data={summary.trends.map((item)=>({ ...item, expenses: item.amountMinor }))} currency={user.currency} seriesName={mode === "income" ? "Income" : "Expenses"}/></CardContent></Card></div>}
    <TransactionManager user={user} categories={categories} data={data} mode={mode} filters={filters} initialCreate={params.new === "1"}/>
  </div>;
}
