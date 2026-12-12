import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { getMonthRange, localDateToUtc, monthKey, shiftDate } from "@/lib/utils";
import Transaction from "@/models/Transaction";
import Category from "@/models/Category";
import Budget from "@/models/Budget";
import { calculateBudgetProgress, calculateFinancials } from "@/lib/financial-calculations";

export type AppUser = { id: string; name: string; email: string; currency: string; timezone: string; dateFormat: string; theme: string };
export type CategoryDTO = { id: string; name: string; type: "income" | "expense"; icon: string; color: string; isDefault: boolean };
export type TransactionDTO = { id: string; title: string; amountMinor: number; type: "income" | "expense"; categoryId: string; categoryName: string; categoryColor: string; date: string; paymentMethod: string; notes: string; createdAt: string };
const oid = (id: string) => new mongoose.Types.ObjectId(id);

export async function getCategories(userId: string): Promise<CategoryDTO[]> {
  await connectToDatabase();
  const docs = await Category.find({ userId }).sort({ type: 1, isDefault: -1, name: 1 }).lean();
  return docs.map((item) => ({ id: String(item._id), name: item.name, type: item.type, icon: item.icon, color: item.color, isDefault: item.isDefault }));
}

function transactionDTO(item: { _id: mongoose.Types.ObjectId; title: string; amountMinor: number; type: "income" | "expense"; categoryId: mongoose.Types.ObjectId | { _id: mongoose.Types.ObjectId; name: string; color: string }; date: Date; paymentMethod: string; notes?: string; createdAt: Date }) {
  const category = typeof item.categoryId === "object" && "name" in item.categoryId ? item.categoryId : null;
  const categoryId = typeof item.categoryId === "object" && "_id" in item.categoryId ? item.categoryId._id : item.categoryId;
  return { id: String(item._id), title: item.title, amountMinor: item.amountMinor, type: item.type, categoryId: String(categoryId), categoryName: category?.name ?? "Uncategorized", categoryColor: category?.color ?? "#94a3b8", date: item.date.toISOString(), paymentMethod: item.paymentMethod, notes: item.notes ?? "", createdAt: item.createdAt.toISOString() };
}

export async function getTransactionPage(user: AppUser, options: { type?: string; category?: string; search?: string; from?: string; to?: string; sort?: string; page?: number }) {
  await connectToDatabase();
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const match: Record<string, unknown> = { userId: oid(user.id) };
  if (options.type === "income" || options.type === "expense") match.type = options.type;
  if (options.category && mongoose.isValidObjectId(options.category)) match.categoryId = oid(options.category);
  if (options.search?.trim()) {
    const expression = { $regex: options.search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    match.$or = [{ title: expression }, { notes: expression }];
  }
  const dateMatch: Record<string, Date> = {};
  const fromDate = options.from ? localDateToUtc(options.from, user.timezone) : null;
  const toDate = options.to ? localDateToUtc(options.to, user.timezone) : null;
  if (fromDate) dateMatch.$gte = fromDate;
  if (toDate && options.to) dateMatch.$lt = localDateToUtc(shiftDate(options.to, 1), user.timezone) ?? new Date(toDate.getTime() + 86_400_000);
  if (Object.keys(dateMatch).length) match.date = dateMatch;
  const sortEntries: [string, 1 | -1][] = options.sort === "amount-asc" ? [["amountMinor", 1], ["_id", 1]] : options.sort === "amount-desc" ? [["amountMinor", -1], ["_id", -1]] : options.sort === "oldest" ? [["date", 1], ["_id", 1]] : [["date", -1], ["_id", -1]];
  const [rows, total] = await Promise.all([
    Transaction.find(match).sort(sortEntries).skip((page - 1) * 10).limit(10).populate("categoryId", "name color").lean(),
    Transaction.countDocuments(match),
  ]);
  return { rows: rows.map((row) => transactionDTO(row)), page, pages: Math.max(1, Math.ceil(total / 10)), total };
}

export async function getDashboardData(user: AppUser, month = monthKey(new Date(), user.timezone)) {
  await connectToDatabase();
  const { start, end } = getMonthRange(month, user.timezone);
  const userId = oid(user.id);
  const [monthlyRows, balanceRows, categoryRows, recentDocs, budgetDocs, trendRows] = await Promise.all([
    Transaction.aggregate([{ $match: { userId, date: { $gte: start, $lt: end } } }, { $group: { _id: "$type", total: { $sum: "$amountMinor" }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { userId } }, { $group: { _id: "$type", total: { $sum: "$amountMinor" } } }]),
    Transaction.aggregate([{ $match: { userId, type: "expense", date: { $gte: start, $lt: end } } }, { $group: { _id: "$categoryId", total: { $sum: "$amountMinor" } } }, { $sort: { total: -1 } }]),
    Transaction.find({ userId }).sort({ date: -1, _id: -1 }).limit(6).populate("categoryId", "name color").lean(),
    Budget.find({ userId, monthKey: month }).populate("categoryId", "name color").lean(),
    Transaction.aggregate([{ $match: { userId, date: { $gte: getMonthRange(previousMonth(month, 5), user.timezone).start, $lt: end } } }, { $group: { _id: { month: { $dateToString: { format: "%Y-%m", date: "$date", timezone: user.timezone } }, type: "$type" }, total: { $sum: "$amountMinor" } } }, { $sort: { "_id.month": 1 } }]),
  ]);
  const income = monthlyRows.find((row) => row._id === "income")?.total ?? 0;
  const expenses = monthlyRows.find((row) => row._id === "expense")?.total ?? 0;
  const financials = calculateFinancials(income, expenses);
  const totalIncome = balanceRows.find((row) => row._id === "income")?.total ?? 0;
  const totalExpenses = balanceRows.find((row) => row._id === "expense")?.total ?? 0;
  const categoryIds = categoryRows.map((row) => row._id);
  const categories = await Category.find({ _id: { $in: categoryIds }, userId }).select("name color").lean();
  const categoryMap = new Map(categories.map((item) => [String(item._id), item]));
  const spendMap = new Map(categoryRows.map((row) => [String(row._id), row.total]));
  const budgets = budgetDocs.map((budget) => {
    const category = budget.categoryId && typeof budget.categoryId === "object" && "name" in budget.categoryId ? budget.categoryId as unknown as { _id: mongoose.Types.ObjectId; name: string; color: string } : null;
    const spent = budget.scope === "overall" ? expenses : spendMap.get(String(budget.categoryId)) ?? 0;
    return { id: String(budget._id), scope: budget.scope, categoryId: budget.categoryId ? String(category?._id ?? budget.categoryId) : "", name: budget.scope === "overall" ? "Overall spending" : category?.name ?? "Category budget", color: category?.color ?? "#10b981", amountMinor: budget.amountMinor, spentMinor: spent, ...calculateBudgetProgress(budget.amountMinor, spent) };
  });
  const trendMap = new Map<string, { income: number; expenses: number }>();
  for (const row of trendRows) { const current = trendMap.get(row._id.month) ?? { income: 0, expenses: 0 }; current[row._id.type === "income" ? "income" : "expenses"] = row.total; trendMap.set(row._id.month, current); }
  const trends = Array.from({ length: 6 }, (_, index) => { const key = previousMonth(month, 5 - index); const totals = trendMap.get(key) ?? { income: 0, expenses: 0 }; return { month: key, label: new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`)), ...totals }; });
  return { month, income, expenses, savings: financials.savingsMinor, savingsRate: financials.savingsRate, totalBalance: totalIncome - totalExpenses, categories: categoryRows.map((row) => ({ id: String(row._id), name: categoryMap.get(String(row._id))?.name ?? "Uncategorized", color: categoryMap.get(String(row._id))?.color ?? "#94a3b8", amountMinor: row.total })), recent: recentDocs.map((row) => transactionDTO(row)), budgets, trends, count: monthlyRows.reduce((sum, row) => sum + row.count, 0) };
}

function previousMonth(key: string, count: number) {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - count, 1)).toISOString().slice(0, 7);
}

export async function getReportData(user: AppUser, start: Date, end: Date) {
  await connectToDatabase();
  const userId = oid(user.id);
  const [totals, categoryRows, trendRows, transactionCount] = await Promise.all([
    Transaction.aggregate([{ $match: { userId, date: { $gte: start, $lt: end } } }, { $group: { _id: "$type", total: { $sum: "$amountMinor" } } }]),
    Transaction.aggregate([{ $match: { userId, type: "expense", date: { $gte: start, $lt: end } } }, { $group: { _id: "$categoryId", total: { $sum: "$amountMinor" } } }, { $sort: { total: -1 } }]),
    Transaction.aggregate([{ $match: { userId, date: { $gte: start, $lt: end } } }, { $group: { _id: { month: { $dateToString: { format: "%Y-%m", date: "$date", timezone: user.timezone } }, type: "$type" }, total: { $sum: "$amountMinor" } } }, { $sort: { "_id.month": 1 } }]),
    Transaction.countDocuments({ userId, date: { $gte: start, $lt: end } }),
  ]);
  const ids = categoryRows.map((row) => row._id);
  const categories = await Category.find({ _id: { $in: ids }, userId }).select("name color").lean();
  const categoryMap = new Map(categories.map((category) => [String(category._id), category]));
  const income = totals.find((row) => row._id === "income")?.total ?? 0;
  const expenses = totals.find((row) => row._id === "expense")?.total ?? 0;
  const financials = calculateFinancials(income, expenses);
  const trendMap = new Map<string, { income: number; expenses: number }>();
  for (const row of trendRows) { const current = trendMap.get(row._id.month) ?? { income: 0, expenses: 0 }; current[row._id.type === "income" ? "income" : "expenses"] = row.total; trendMap.set(row._id.month, current); }
  const firstMonth = monthKey(start, user.timezone);
  const lastMonth = monthKey(new Date(end.getTime() - 1), user.timezone);
  const rangeTrends: { month: string; income: number; expenses: number }[] = [];
  for (let index = 0; index < 120; index += 1) {
    const month = previousMonth(lastMonth, -index);
    if (month > lastMonth) break;
    if (month >= firstMonth) rangeTrends.push({ month, ...(trendMap.get(month) ?? { income: 0, expenses: 0 }) });
  }
  return { income, expenses, savings: financials.savingsMinor, savingsRate: financials.savingsRate, count: transactionCount, categories: categoryRows.map((row) => ({ id: String(row._id), name: categoryMap.get(String(row._id))?.name ?? "Uncategorized", color: categoryMap.get(String(row._id))?.color ?? "#94a3b8", amountMinor: row.total, percent: expenses ? Math.round(row.total / expenses * 100) : 0 })), trends: rangeTrends };
}

export async function getActivitySummary(user: AppUser, type: "income" | "expense", month = monthKey(new Date(), user.timezone)) {
  await connectToDatabase();
  const { start, end } = getMonthRange(month, user.timezone);
  const userId = oid(user.id);
  const [totalRows, categoryRows, trendRows] = await Promise.all([
    Transaction.aggregate([{ $match: { userId, type, date: { $gte: start, $lt: end } } }, { $group: { _id: null, total: { $sum: "$amountMinor" }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { userId, type, date: { $gte: start, $lt: end } } }, { $group: { _id: "$categoryId", total: { $sum: "$amountMinor" } } }, { $sort: { total: -1 } }]),
    Transaction.aggregate([{ $match: { userId, type, date: { $gte: getMonthRange(previousMonth(month, 5), user.timezone).start, $lt: end } } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$date", timezone: user.timezone } }, total: { $sum: "$amountMinor" } } }, { $sort: { _id: 1 } }]),
  ]);
  const ids = categoryRows.map((row) => row._id);
  const categories = await Category.find({ _id: { $in: ids }, userId }).select("name color").lean();
  const categoryMap = new Map(categories.map((category) => [String(category._id), category]));
  const trendMap = new Map(trendRows.map((row) => [row._id, row.total]));
  const trends = Array.from({ length: 6 }, (_, index) => { const key = previousMonth(month, 5 - index); return { month: key, label: new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`)), amountMinor: trendMap.get(key) ?? 0 }; });
  return { total: totalRows[0]?.total ?? 0, count: totalRows[0]?.count ?? 0, month, categories: categoryRows.map((row) => ({ name: categoryMap.get(String(row._id))?.name ?? "Uncategorized", color: categoryMap.get(String(row._id))?.color ?? "#94a3b8", amountMinor: row.total })), trends };
}

export async function getBudgets(user: AppUser, month: string) {
  await connectToDatabase();
  const userId = oid(user.id);
  const { start, end } = getMonthRange(month, user.timezone);
  const [budgetDocs, spentRows] = await Promise.all([
    Budget.find({ userId, monthKey: month }).populate("categoryId", "name color").sort({ scope: 1 }).lean(),
    Transaction.aggregate([{ $match: { userId, type: "expense", date: { $gte: start, $lt: end } } }, { $group: { _id: "$categoryId", total: { $sum: "$amountMinor" } } }]),
  ]);
  const spentMap = new Map(spentRows.map((row) => [String(row._id), row.total]));
  const totalSpent = spentRows.reduce((sum, row) => sum + row.total, 0);
  return budgetDocs.map((budget) => {
    const category = budget.categoryId && typeof budget.categoryId === "object" && "name" in budget.categoryId ? budget.categoryId as unknown as { _id: mongoose.Types.ObjectId; name: string; color: string } : null;
    const spentMinor = budget.scope === "overall" ? totalSpent : spentMap.get(String(category?._id ?? budget.categoryId)) ?? 0;
    return { id: String(budget._id), scope: budget.scope, categoryId: budget.categoryId ? String(category?._id ?? budget.categoryId) : "", name: budget.scope === "overall" ? "Overall spending" : category?.name ?? "Category budget", color: category?.color ?? "#10b981", amountMinor: budget.amountMinor, spentMinor, ...calculateBudgetProgress(budget.amountMinor, spentMinor) };
  });
}
