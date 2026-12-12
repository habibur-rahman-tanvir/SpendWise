"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { requireSignedInUser } from "@/lib/server-auth";
import { connectToDatabase } from "@/lib/db";
import { categorySchema } from "@/lib/validation";
import Category from "@/models/Category";
import Transaction from "@/models/Transaction";
import Budget from "@/models/Budget";

type Result = { error?: string; success?: string };

export async function saveCategory(input: unknown, categoryId?: string): Promise<Result> {
  const user = await requireSignedInUser();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the category details." };
  await connectToDatabase();
  const nameKey = parsed.data.name.toLocaleLowerCase();
  if (categoryId) {
    if (!mongoose.isValidObjectId(categoryId)) return { error: "Category not found." };
    const existing = await Category.findOne({ _id: categoryId, userId: user.id });
    if (!existing || existing.isDefault) return { error: "Default categories cannot be edited." };
    if (existing.type !== parsed.data.type) return { error: "Category type cannot change after creation." };
    const duplicate = await Category.exists({ userId: user.id, type: parsed.data.type, nameKey, _id: { $ne: categoryId } });
    if (duplicate) return { error: "You already have a category with this name." };
    existing.name = parsed.data.name; existing.nameKey = nameKey; existing.icon = parsed.data.icon; existing.color = parsed.data.color;
    await existing.save();
  } else {
    if (await Category.exists({ userId: user.id, type: parsed.data.type, nameKey })) return { error: "You already have a category with this name." };
    try { await Category.create({ ...parsed.data, nameKey, userId: user.id, isDefault: false }); } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) return { error: "You already have a category with this name." };
      throw error;
    }
  }
  revalidatePath("/dashboard/categories"); revalidatePath("/dashboard/transactions");
  return { success: categoryId ? "Category updated." : "Category created." };
}

export async function deleteCategory(categoryId: string): Promise<Result> {
  const user = await requireSignedInUser();
  if (!mongoose.isValidObjectId(categoryId)) return { error: "Category not found." };
  await connectToDatabase();
  const category = await Category.findOne({ _id: categoryId, userId: user.id });
  if (!category || category.isDefault) return { error: "Default categories cannot be deleted." };
  if (await Transaction.exists({ categoryId, userId: user.id })) return { error: "This category is used by transactions. Reassign or remove those transactions first." };
  await Promise.all([Budget.deleteMany({ categoryId, userId: user.id }), category.deleteOne()]);
  revalidatePath("/dashboard/categories"); revalidatePath("/dashboard/budgets");
  return { success: "Category deleted." };
}
