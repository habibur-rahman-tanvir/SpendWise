"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { requireSignedInUser } from "@/lib/server-auth";
import { connectToDatabase } from "@/lib/db";
import { amountToMinor } from "@/lib/utils";
import { budgetSchema } from "@/lib/validation";
import Budget from "@/models/Budget";
import Category from "@/models/Category";

type Result = { error?: string; success?: string };

export async function saveBudget(input: unknown, budgetId?: string): Promise<Result> {
  const user = await requireSignedInUser();
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the budget details." };
  const amountMinor = amountToMinor(parsed.data.amount);
  if (!amountMinor) return { error: "Budget must be greater than zero." };
  if (parsed.data.scope === "category" && !mongoose.isValidObjectId(parsed.data.categoryId)) return { error: "Choose an expense category." };
  await connectToDatabase();
  let categoryId: mongoose.Types.ObjectId | null = null;
  if (parsed.data.scope === "category") {
    const category = await Category.findOne({ _id: parsed.data.categoryId, userId: user.id, type: "expense" }).select("_id").lean();
    if (!category) return { error: "Choose one of your expense categories." };
    categoryId = category._id;
  }
  const scopeKey = categoryId ? `category:${categoryId.toString()}` : "overall";
  const values = { monthKey: parsed.data.monthKey, scope: parsed.data.scope, categoryId, scopeKey, amountMinor, userId: user.id };
  if (budgetId) {
    if (!mongoose.isValidObjectId(budgetId)) return { error: "Budget not found." };
    const existing = await Budget.findOne({ _id: budgetId, userId: user.id }).select("_id");
    if (!existing) return { error: "Budget not found." };
    if (await Budget.exists({ userId: user.id, monthKey: values.monthKey, scopeKey, _id: { $ne: existing._id } })) return { error: "A budget already exists for this scope and month." };
    try {
      const updated = await Budget.findOneAndUpdate({ _id: existing._id, userId: user.id }, values, { new: true, runValidators: true });
      if (!updated) return { error: "Budget not found." };
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) return { error: "A budget already exists for this scope and month." };
      throw error;
    }
  } else {
    if (await Budget.exists({ userId: user.id, monthKey: values.monthKey, scopeKey })) return { error: "A budget already exists for this scope and month." };
    try { await Budget.create(values); } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) return { error: "A budget already exists for this scope and month." };
      throw error;
    }
  }
  revalidatePath("/dashboard/budgets"); revalidatePath("/dashboard");
  return { success: budgetId ? "Budget updated." : "Budget created." };
}

export async function deleteBudget(budgetId: string): Promise<Result> {
  const user = await requireSignedInUser();
  if (!mongoose.isValidObjectId(budgetId)) return { error: "Budget not found." };
  await connectToDatabase();
  const result = await Budget.deleteOne({ _id: budgetId, userId: user.id });
  if (!result.deletedCount) return { error: "Budget not found." };
  revalidatePath("/dashboard/budgets"); revalidatePath("/dashboard");
  return { success: "Budget deleted." };
}
