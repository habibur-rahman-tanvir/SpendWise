import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getBudgets, getCategories } from "@/lib/data";
import { getSignedInUser } from "@/lib/server-auth";
import { monthKey } from "@/lib/utils";
import { BudgetManager } from "@/components/budgets/budget-manager";

export default function BudgetsPage({searchParams}:{searchParams:Promise<{month?:string}>}){return <Suspense fallback={<div className="h-[65vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><BudgetData searchParams={searchParams}/></Suspense>}
async function BudgetData({searchParams}:{searchParams:Promise<{month?:string}>}){const user=await getSignedInUser();if(!user)redirect("/login");const params=await searchParams;const month=params.month&&/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)?params.month:monthKey(new Date(),user.timezone);const [budgets,categories]=await Promise.all([getBudgets(user,month),getCategories(user.id)]);return <BudgetManager user={user} categories={categories} budgets={budgets} month={month}/>}
