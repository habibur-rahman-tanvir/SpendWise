import { Suspense } from "react";
import { TransactionPage } from "@/components/transactions/transaction-page";

export default function ExpensesPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; from?: string; to?: string; sort?: string; page?: string }> }) { return <Suspense fallback={<div className="h-[65vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><TransactionPage mode="expense" searchParams={searchParams}/></Suspense>; }
