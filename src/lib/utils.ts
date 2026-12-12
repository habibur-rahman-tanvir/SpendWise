import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function amountToMinor(value: string) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));
  const result = whole * 100 + fraction;
  return Number.isSafeInteger(result) && result > 0 && result <= 100_000_000_000_000 ? result : null;
}

export function formatMoney(minor: number, currency = "BDT", locale = "en-BD") {
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(minor / 100);
}

export function monthKey(date = new Date(), timezone = "Asia/Dhaka") {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit" }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}`;
}

function zonedMidnightUtc(year: number, month: number, day: number, timezone: string) {
  const target = Date.UTC(year, month - 1, day);
  let guess = target;
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  for (let i = 0; i < 3; i += 1) {
    const parts = fmt.formatToParts(new Date(guess));
    const vals = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const localAsUtc = Date.UTC(Number(vals.year), Number(vals.month) - 1, Number(vals.day), Number(vals.hour), Number(vals.minute), Number(vals.second));
    guess += target - localAsUtc;
  }
  return new Date(guess);
}

export function localDateToUtc(value: string, timezone = "Asia/Dhaka") {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]); const month = Number(match[2]); const day = Number(match[3]);
  const valid = new Date(Date.UTC(year, month - 1, day));
  if (valid.getUTCFullYear() !== year || valid.getUTCMonth() !== month - 1 || valid.getUTCDate() !== day) return null;
  try { return zonedMidnightUtc(year, month, day, timezone); } catch { return null; }
}

export function shiftDate(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function getMonthRange(key: string, timezone = "Asia/Dhaka") {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (!match) throw new Error("Invalid month.");
  const year = Number(match[1]); const month = Number(match[2]);
  if (month < 1 || month > 12) throw new Error("Invalid month.");
  return { start: zonedMidnightUtc(year, month, 1, timezone), end: zonedMidnightUtc(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1, timezone) };
}

export function dateString(date = new Date(), timezone = "Asia/Dhaka") {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function formatAccountDate(value: Date | string, dateFormat = "dd MMM yyyy", timezone = "Asia/Dhaka") {
  const date = value instanceof Date ? value : new Date(value);
  if (dateFormat === "yyyy-MM-dd") return dateString(date, timezone);
  const parts = new Intl.DateTimeFormat(dateFormat === "MM/dd/yyyy" ? "en-US" : "en-GB", { timeZone: timezone, year: "numeric", month: dateFormat === "MM/dd/yyyy" ? "2-digit" : "short", day: "2-digit" }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return dateFormat === "MM/dd/yyyy" ? `${get("month")}/${get("day")}/${get("year")}` : `${get("day")} ${get("month")} ${get("year")}`;
}
