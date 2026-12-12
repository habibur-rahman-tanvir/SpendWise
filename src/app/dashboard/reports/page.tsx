import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getReportData } from "@/lib/data";
import { getSignedInUser } from "@/lib/server-auth";
import { dateString, getMonthRange, localDateToUtc, monthKey } from "@/lib/utils";
import { ReportView } from "@/components/reports/report-view";

type Search={range?:string;from?:string;to?:string};
function shiftMonth(key:string,count:number){const [year,month]=key.split("-").map(Number);return new Date(Date.UTC(year,month-1+count,1)).toISOString().slice(0,7)}
function shiftDay(key:string,count:number){const date=new Date(`${key}T00:00:00Z`);date.setUTCDate(date.getUTCDate()+count);return date.toISOString().slice(0,10)}
function startOfWeek(day:string){const date=new Date(`${day}T00:00:00Z`);const weekDay=date.getUTCDay();date.setUTCDate(date.getUTCDate()-(weekDay+6)%7);return date.toISOString().slice(0,10)}

export default function ReportsPage({searchParams}:{searchParams:Promise<Search>}){return <Suspense fallback={<div className="h-[65vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><ReportData searchParams={searchParams}/></Suspense>}
async function ReportData({searchParams}:{searchParams:Promise<Search>}){const user=await getSignedInUser();if(!user)redirect("/login");const params=await searchParams;const nowKey=monthKey(new Date(),user.timezone);const today=dateString(new Date(),user.timezone);let range=["this-week","this-month","last-month","last-3-months","last-6-months","custom"].includes(params.range??"")?params.range!:"this-month";let start:string,end:string;
  if(range==="this-week"){start=startOfWeek(today);end=today}
  else if(range==="last-month"){const last=shiftMonth(nowKey,-1);const span=getMonthRange(last,user.timezone);start=dateString(span.start,user.timezone);end=shiftDay(dateString(span.end,user.timezone),-1)}
  else if(range==="last-3-months"||range==="last-6-months"){const count=range==="last-3-months"?3:6;const first=shiftMonth(nowKey,1-count);const span=getMonthRange(first,user.timezone);const current=getMonthRange(shiftMonth(nowKey,1),user.timezone);start=dateString(span.start,user.timezone);end=shiftDay(dateString(current.start,user.timezone),-1)}
  else if(range==="custom"&&params.from&&params.to&&localDateToUtc(params.from,user.timezone)&&localDateToUtc(params.to,user.timezone)&&params.from<=params.to){start=params.from;end=params.to}
  else if(range==="custom"){range="this-month";const span=getMonthRange(nowKey,user.timezone);start=dateString(span.start,user.timezone);end=shiftDay(dateString(span.end,user.timezone),-1)}
  else {const span=getMonthRange(nowKey,user.timezone);start=dateString(span.start,user.timezone);end=shiftDay(dateString(span.end,user.timezone),-1)}
  const startDate=localDateToUtc(start,user.timezone)!;const endDate=localDateToUtc(shiftDay(end,1),user.timezone)!;const report=await getReportData(user,startDate,endDate);return <ReportView user={user} report={report} range={range} startDate={start} endDate={end}/>;
}
