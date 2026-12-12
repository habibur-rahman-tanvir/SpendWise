"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { requireSignedInUser } from "@/lib/server-auth";
import { connectToDatabase } from "@/lib/db";
import { amountToMinor, dateString, localDateToUtc } from "@/lib/utils";
import { transactionSchema } from "@/lib/validation";
import Transaction from "@/models/Transaction";
import Category from "@/models/Category";

type MutationResult = { error?: string; success?: string };

async function saveTransaction(input: unknown, transactionId?: string): Promise<MutationResult> {
  const user = await requireSignedInUser();
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the transaction details." };
  const amountMinor = amountToMinor(parsed.data.amount);
  const date = localDateToUtc(parsed.data.date, user.timezone);
  if (!amountMinor || !date || parsed.data.date > dateString(new Date(), user.timezone)) return { error: "Enter a valid amount and a date that is not in the future." };
  if (!mongoose.isValidObjectId(parsed.data.categoryId)) return { error: "Choose a valid category." };
  await connectToDatabase();
  const category = await Category.findOne({ _id: parsed.data.categoryId, userId: user.id, type: parsed.data.type }).select("_id").lean();
  if (!category) return { error: "Choose one of your categories for this transaction type." };
  const values = { title: parsed.data.title, amountMinor, type: parsed.data.type, categoryId: category._id, date, paymentMethod: parsed.data.paymentMethod, notes: parsed.data.notes, userId: user.id };
  if (transactionId) {
    if (!mongoose.isValidObjectId(transactionId)) return { error: "Transaction not found." };
    const transaction = await Transaction.findOneAndUpdate({ _id: transactionId, userId: user.id }, values, { new: true, runValidators: true });
    if (!transaction) return { error: "Transaction not found." };
  } else {
    await Transaction.create(values);
  }
  ["/dashboard", "/dashboard/transactions", "/dashboard/income", "/dashboard/expenses", "/dashboard/reports", "/dashboard/budgets"].forEach((path) => revalidatePath(path));
  return { success: transactionId ? "Transaction updated." : "Transaction added." };
}

export async function createTransaction(input: unknown) { return saveTransaction(input); }
export async function updateTransaction(transactionId: string, input: unknown) { return saveTransaction(input, transactionId); }

export async function deleteTransaction(transactionId: string): Promise<MutationResult> {
  const user = await requireSignedInUser();
  if (!mongoose.isValidObjectId(transactionId)) return { error: "Transaction not found." };
  await connectToDatabase();
  const result = await Transaction.deleteOne({ _id: transactionId, userId: user.id });
  if (!result.deletedCount) return { error: "Transaction not found." };
  ["/dashboard", "/dashboard/transactions", "/dashboard/income", "/dashboard/expenses", "/dashboard/reports", "/dashboard/budgets"].forEach((path) => revalidatePath(path));
  return { success: "Transaction deleted." };
}
