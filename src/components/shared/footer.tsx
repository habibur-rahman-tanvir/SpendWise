import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function Footer() { return <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8"><div><Logo /><p className="mt-2 text-xs text-slate-500">Track your money. Understand your habits. Take control.</p></div><div className="flex gap-5 text-sm text-slate-500"><Link href="/features" className="hover:text-emerald-700">Features</Link><Link href="/about" className="hover:text-emerald-700">About</Link><Link href="/login" className="hover:text-emerald-700">Log in</Link></div><p className="text-xs text-slate-400">© SpendWise</p></div></footer>; }
