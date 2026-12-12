"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/utils";

type CategoryValue = { name: string; amountMinor: number; color: string };
type TrendValue = { label: string; month: string; expenses: number; income?: number };

function MoneyTooltip({ active, payload, label, currency }: { active?: boolean; payload?: { name?: string; value?: number; color?: string; payload?: { color?: string } }[]; label?: string; currency: string }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900"><div className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">{label}</div>{payload.map((row) => <div key={row.name} className="flex items-center gap-2 text-slate-500"><span className="size-2 rounded-full" style={{background:row.color ?? row.payload?.color ?? "#10b981"}}/>{row.name}: <b className="text-slate-900 dark:text-white">{formatMoney(row.value ?? 0,currency)}</b></div>)}</div>;
}

export function IncomeExpenseBarChart({ data, currency }: { data: TrendValue[]; currency: string }) {
  if (!data.length || data.every((item) => !item.income && !item.expenses)) return <div className="grid h-[260px] place-items-center text-sm text-slate-400">Add transactions to compare income and expenses.</div>;
  return <div className="h-[260px] w-full" role="img" aria-label="Monthly income and expense chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} barGap={5} margin={{top:8,right:4,left:-15,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid, #e2e8f0)"/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fontSize:11,fill:"#94a3b8"}}/><YAxis axisLine={false} tickLine={false} tick={{fontSize:10,fill:"#94a3b8"}} tickFormatter={(value:number)=>value>=10000000?`${Math.round(value/10000000)}L`:value>=100000?`${Math.round(value/100000)}k`:String(Math.round(value/100))}/><Tooltip content={<MoneyTooltip currency={currency}/>} cursor={{fill:"#f8fafc"}}/><Legend iconType="circle" iconSize={7} wrapperStyle={{fontSize:11,color:"#64748b"}}/><Bar name="Income" dataKey="income" fill="#10b981" radius={[5,5,0,0]} maxBarSize={28}/><Bar name="Expenses" dataKey="expenses" fill="#fb7185" radius={[5,5,0,0]} maxBarSize={28}/></BarChart></ResponsiveContainer></div>;
}

export function ExpenseCategoryPieChart({ data, currency }: { data: CategoryValue[]; currency: string }) {
  if (!data.length) return <div className="grid h-[230px] place-items-center text-sm text-slate-400">Add expenses to see your breakdown.</div>;
  return <div className="grid items-center gap-3 sm:grid-cols-[1fr_1fr]"><div className="h-[230px] min-w-0" role="img" aria-label="Expense breakdown by category"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="amountMinor" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">{data.map((item)=><Cell key={item.name} fill={item.color}/>)}</Pie><Tooltip content={<MoneyTooltip currency={currency}/>} /></PieChart></ResponsiveContainer></div><div className="space-y-3">{data.slice(0,5).map((item)=>{const total=data.reduce((sum,value)=>sum+value.amountMinor,0);return <div className="flex items-center justify-between gap-2" key={item.name}><div className="flex min-w-0 items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><span className="size-2 shrink-0 rounded-full" style={{background:item.color}}/><span className="truncate">{item.name}</span></div><div className="text-right text-xs font-semibold text-slate-800 dark:text-slate-100">{total?Math.round(item.amountMinor/total*100):0}%</div></div>})}</div></div>;
}

export function MonthlyExpenseLineChart({ data, currency, seriesName = "Expenses" }: { data: TrendValue[]; currency: string; seriesName?: string }) {
  if (!data.some((item) => item.expenses > 0)) return <div className="grid h-[250px] place-items-center text-sm text-slate-400">Add transactions to see your monthly trend.</div>;
  return <div className="h-[250px] w-full" role="img" aria-label={`Monthly ${seriesName.toLowerCase()} trend chart`}><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{top:8,right:6,left:-15,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fontSize:11,fill:"#94a3b8"}}/><YAxis axisLine={false} tickLine={false} tick={{fontSize:10,fill:"#94a3b8"}} tickFormatter={(value:number)=>value>=10000000?`${Math.round(value/10000000)}L`:value>=100000?`${Math.round(value/100000)}k`:String(Math.round(value/100))}/><Tooltip content={<MoneyTooltip currency={currency}/>} /><Line type="monotone" name={seriesName} dataKey="expenses" stroke="#10b981" strokeWidth={3} dot={{r:3,fill:"#10b981",strokeWidth:0}} activeDot={{r:5}}/></LineChart></ResponsiveContainer></div>;
}
