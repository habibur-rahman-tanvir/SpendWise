import { z } from "zod";

const name = z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Keep this under 80 characters.");
const email = z.email("Enter a valid email address.").max(254).transform((value) => value.trim().toLowerCase());
const password = z.string().min(8, "Use at least 8 characters.").max(72, "Password is too long.");

export const registerSchema = z.object({ name, email, password, confirmPassword: z.string(), terms: z.literal("on", { error: "Please accept the terms to continue." }) }).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });
export const transactionSchema = z.object({
  title: z.string().trim().min(1, "Add a title.").max(100),
  amount: z.string().regex(/^\d+(?:\.\d{1,2})?$/, "Enter a positive amount with up to 2 decimal places."),
  type: z.enum(["income", "expense"]), categoryId: z.string().min(1, "Choose a category."),
  date: z.string().refine((value) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const parsed = new Date(`${value}T00:00:00.000Z`); return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value; }, "Choose a valid date."),
  paymentMethod: z.enum(["Cash", "Card", "Bank Transfer", "Mobile Banking", "Other"]),
  notes: z.string().trim().max(500).optional().default(""),
});
export const categorySchema = z.object({ name: z.string().trim().min(2).max(48), type: z.enum(["income", "expense"]), icon: z.string().trim().max(40).default("circle-dollar-sign"), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#10b981") });
export const budgetSchema = z.object({ monthKey: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), scope: z.enum(["overall", "category"]), categoryId: z.string().optional(), amount: z.string().regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid amount.") });
export const profileSchema = z.object({ name, currency: z.enum(["BDT", "USD", "EUR", "GBP", "INR"]), timezone: z.string().min(1).max(100), dateFormat: z.enum(["dd MMM yyyy", "MM/dd/yyyy", "yyyy-MM-dd"]), theme: z.enum(["light", "dark", "system"]) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password, confirmPassword: z.string() }).refine((value) => value.newPassword === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });
