"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error("SpendWise dashboard error",error)},[error]);return <main className="grid min-h-[60vh] place-items-center"><div className="max-w-md px-5 text-center"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"><TriangleAlert size={23}/></div><h1 className="mt-5 text-2xl font-semibold text-slate-950 dark:text-white">Your dashboard couldn’t load.</h1><p className="mt-2 text-sm leading-6 text-slate-500">Try again or make sure MongoDB is running and configured.</p><Button className="mt-6" onClick={reset}><RefreshCw size={15}/> Try again</Button></div></main>}
