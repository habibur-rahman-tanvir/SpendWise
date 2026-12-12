import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound(){return <main className="grid min-h-[75vh] place-items-center px-5"><div className="max-w-md text-center"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Compass size={24}/></div><div className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-emerald-700">404 · Page not found</div><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">That page isn’t here.</h1><p className="mt-3 text-sm leading-6 text-slate-500">The page may have moved, or the address may be off by a little.</p><Link href="/"><Button variant="outline" className="mt-6"><ArrowLeft size={15}/> Back to SpendWise</Button></Link></div></main>}
