"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

const links = [["Home", "/"], ["Features", "/features"], ["How it works", "/#how-it-works"], ["About", "/about"]];
export function PublicNav() {
  const [open, setOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
    <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
      <Logo />
      <nav className="hidden items-center gap-8 md:flex">{links.map(([label, href]) => <Link key={label} href={href} className="text-sm font-medium text-slate-600 transition hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300">{label}</Link>)}</nav>
      <div className="hidden items-center gap-3 md:flex"><ThemeToggle /><Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-emerald-700 dark:text-slate-200">Log in</Link><Link href="/register"><Button className="h-10 px-4">Get started <span aria-hidden="true">↗</span></Button></Link></div>
      <div className="flex items-center gap-1 md:hidden"><ThemeToggle /><Button variant="ghost" size="icon" aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</Button></div>
    </div>
    {open && <nav className="absolute inset-x-0 top-full border-b border-slate-200 bg-white p-5 shadow-lg dark:border-slate-800 dark:bg-slate-950 md:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-2">{links.map(([label, href]) => <Link onClick={() => setOpen(false)} key={label} href={href} className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900">{label}</Link>)}<Link onClick={() => setOpen(false)} href="/login" className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900">Log in</Link><Link onClick={() => setOpen(false)} href="/register"><Button className="mt-2 w-full">Get started <span aria-hidden="true">↗</span></Button></Link></div></nav>}
  </header>;
}
