import Link from "next/link";
import { WalletCards } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return <Link href="/" className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", light ? "text-white" : "text-slate-900 dark:text-white")} aria-label="SpendWise home">
    <span className="grid size-9 place-items-center rounded-xl bg-emerald-500 text-white shadow-sm"><WalletCards size={19} strokeWidth={2.2} /></span>
    {!compact && <span className="text-[18px]">Spend<span className="text-emerald-500">Wise</span></span>}
  </Link>;
}
