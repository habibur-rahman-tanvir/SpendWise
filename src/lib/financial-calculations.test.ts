import assert from "node:assert/strict";
import test from "node:test";
import { calculateBudgetProgress, calculateFinancials } from "@/lib/financial-calculations";
import { amountToMinor, formatMoney, getMonthRange, localDateToUtc, monthKey } from "@/lib/utils";

test("money input is parsed into exact minor units", () => {
  assert.equal(amountToMinor("0.01"), 1);
  assert.equal(amountToMinor("19.9"), 1990);
  assert.equal(amountToMinor("1234.56"), 123456);
  assert.equal(amountToMinor("0.00"), null);
  assert.equal(amountToMinor("1.005"), null);
  assert.equal(amountToMinor("-1.00"), null);
  assert.equal(amountToMinor("9000000000000.01"), null);
});

test("currency output preserves cents for positive and negative values", () => {
  assert.equal(formatMoney(10001, "USD", "en-US"), "$100.01");
  assert.equal(formatMoney(-1, "USD", "en-US"), "-$0.01");
});

test("financial summaries safely handle zero income and a deficit", () => {
  assert.deepEqual(calculateFinancials(0, 500), { savingsMinor: -500, savingsRate: null });
  assert.deepEqual(calculateFinancials(10000, 2500), { savingsMinor: 7500, savingsRate: 75 });
  assert.deepEqual(calculateFinancials(10000, 12000), { savingsMinor: -2000, savingsRate: -20 });
});

test("budget status uses exact integer threshold comparisons", () => {
  assert.equal(calculateBudgetProgress(10000, 7999).status, "normal");
  assert.equal(calculateBudgetProgress(10000, 8000).status, "approaching");
  assert.equal(calculateBudgetProgress(10000, 10000).status, "exceeded");
  assert.equal(calculateBudgetProgress(0, 1).status, "exceeded");
  assert.equal(calculateBudgetProgress(10000, 12000).remainingMinor, -2000);
});

test("month boundaries follow the account timezone, including DST changes", () => {
  const dhaka = getMonthRange("2026-03", "Asia/Dhaka");
  assert.equal(dhaka.start.toISOString(), "2026-02-28T18:00:00.000Z");
  const newYork = getMonthRange("2026-03", "America/New_York");
  assert.equal(newYork.start.toISOString(), "2026-03-01T05:00:00.000Z");
  assert.equal(newYork.end.toISOString(), "2026-04-01T04:00:00.000Z");
  assert.equal(monthKey(new Date("2026-03-01T00:30:00.000Z"), "America/Los_Angeles"), "2026-02");
  assert.equal(localDateToUtc("2026-02-30", "Asia/Dhaka"), null);
});
