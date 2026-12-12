export type BudgetStatus = "normal" | "approaching" | "exceeded";

export function calculateFinancials(incomeMinor: number, expenseMinor: number) {
  const savingsMinor = incomeMinor - expenseMinor;
  return { savingsMinor, savingsRate: incomeMinor === 0 ? null : Math.round((savingsMinor / incomeMinor) * 100) };
}

export function calculateBudgetProgress(budgetMinor: number, spentMinor: number) {
  if (budgetMinor <= 0) return { remainingMinor: -spentMinor, percent: spentMinor > 0 ? 100 : 0, status: spentMinor > 0 ? "exceeded" as const : "normal" as const };
  const budget = BigInt(Math.trunc(budgetMinor));
  const spent = BigInt(Math.trunc(spentMinor));
  const hundred = BigInt(100);
  const percent = Number((spent * hundred + budget / BigInt(2)) / budget);
  const status: BudgetStatus = spent >= budget ? "exceeded" : spent * hundred >= budget * BigInt(80) ? "approaching" : "normal";
  return { remainingMinor: budgetMinor - spentMinor, percent, status };
}
