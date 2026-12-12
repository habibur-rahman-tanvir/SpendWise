import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSignedInUser } from "@/lib/server-auth";
import { connectToDatabase } from "@/lib/db";
import Transaction from "@/models/Transaction";
import { SettingsForm } from "@/components/settings/settings-form";

export default function SettingsPage(){return <Suspense fallback={<div className="h-[65vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><SettingsData/></Suspense>}
async function SettingsData(){const user=await getSignedInUser();if(!user)redirect("/login");await connectToDatabase();const hasTransactions=!!(await Transaction.exists({userId:user.id}));return <SettingsForm user={user} hasTransactions={hasTransactions}/>}
