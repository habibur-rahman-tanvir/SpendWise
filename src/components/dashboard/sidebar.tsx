"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, BookmarkCheck, ChevronLeft, ChevronRight, CircleDollarSign, CreditCard, LayoutDashboard, Layers3, Menu, Settings2, WalletCards, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { logout } from "@/actions/profile.actions";

const links = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", href: "/dashboard/transactions", icon: WalletCards },
  { label: "Income", href: "/dashboard/income", icon: CircleDollarSign },
  { label: "Expenses", href: "/dashboard/expenses", icon: CreditCard },
  { label: "Budgets", href: "/dashboard/budgets", icon: BookmarkCheck },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  { label: "Categories", href: "/dashboard/categories", icon: Layers3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
];

export function DashboardSidebar({ name, email }: { name: string; email: string }) {
  const path = usePathname(); const [mobileOpen, setMobileOpen] = useState(false); const [collapsed, setCollapsed] = useState(false);
  const isActive = (href: string) => href === "/dashboard" ? path === href : path.startsWith(href);
  return <>
    <div className="fixed inset-x-0 top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden"><Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20}/></Button><Logo/><ThemeToggle/></div>
    {mobileOpen && <button aria-label="Close navigation backdrop" className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onClick={() => setMobileOpen(false)}/>}
    <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-950 lg:z-20", mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0", collapsed && "lg:w-[82px]")}>
      <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800"><Logo compact={collapsed}/><div className="flex items-center lg:hidden"><Button size="icon" variant="ghost" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18}/></Button></div><Button className="hidden size-8 rounded-lg lg:inline-flex" variant="ghost" size="icon" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={16}/> : <ChevronLeft size={16}/>}</Button></div>
      <div className="px-4 pt-6"><div className={cn("mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400", collapsed && "lg:hidden")}>Workspace</div><nav className="space-y-1" aria-label="Dashboard navigation">{links.map(({ label, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} title={collapsed ? label : undefined} className={cn("group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition", isActive(href) ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white", collapsed && "lg:justify-center lg:px-0")}><Icon size={18} strokeWidth={1.9} className={cn(isActive(href) ? "text-emerald-700 dark:text-emerald-300" : "text-slate-400 group-hover:text-slate-700")}/><span className={cn(collapsed && "lg:hidden")}>{label}</span></Link>)}</nav></div>
      <div className="mt-auto p-4"><div className={cn("mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900", collapsed && "lg:justify-center lg:p-2")}><div className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100">{(name.trim()[0] ?? "S").toUpperCase()}</div><div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}><div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{name}</div><div className="truncate text-[10px] text-slate-500">{email}</div></div></div><div className={cn("flex items-center justify-between", collapsed && "lg:justify-center")}><form action={logout}><button className={cn("rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-900 dark:hover:text-white", collapsed && "lg:hidden")}>Sign out</button></form><span className={cn(collapsed && "lg:hidden")}><ThemeToggle/></span>{collapsed && <form action={logout} className="hidden lg:block"><button className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" title="Sign out" aria-label="Sign out">↗</button></form>}</div></div>
    </aside>
  </>;
}
