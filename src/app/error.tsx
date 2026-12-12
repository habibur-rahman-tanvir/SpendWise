"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error("SpendWise page error",error)},[error]);return <main className="grid min-h-[75vh] place-items-center px-5"><div className="max-w-md text-center"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"><TriangleAlert size={23}/></div><h1 className="mt-5 text-2xl font-semibold text-slate-950 dark:text-white">We couldn’t load this page.</h1><p className="mt-2 text-sm leading-6 text-slate-500">Please try again. If this keeps happening, check your database connection.</p><Button className="mt-6" onClick={reset}><RefreshCw size={15}/> Try again</Button></div></main>}
