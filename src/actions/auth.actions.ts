"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { defaultCategories } from "@/config/categories";
import User from "@/models/User";
import Category from "@/models/Category";
import { registerSchema } from "@/lib/validation";

export type FormResult = { error?: string; success?: string; fieldErrors?: Record<string, string[]> };

export async function registerAccount(_previous: FormResult, formData: FormData): Promise<FormResult> {
  const values = Object.fromEntries(["name", "email", "password", "confirmPassword", "terms"].map((key) => [key, String(formData.get(key) ?? "")]));
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  await connectToDatabase();
  if (await User.exists({ email: parsed.data.email })) return { fieldErrors: { email: ["An account with this email already exists."] } };
  try {
    const user = await User.create({ name: parsed.data.name, email: parsed.data.email, password: await bcrypt.hash(parsed.data.password, 12) });
    await Category.insertMany(defaultCategories.map((category) => ({ ...category, nameKey: category.name.toLowerCase(), userId: user._id, isDefault: true })), { ordered: false });
    return { success: "Your account is ready. You can sign in now." };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) return { fieldErrors: { email: ["An account with this email already exists."] } };
    console.error("Account registration failed", error);
    return { error: "We couldn't create your account. Please try again." };
  }
}

export async function loginAccount(_previous: FormResult, formData: FormData): Promise<FormResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email) || !password) return { error: "Enter a valid email and password." };
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "That email and password don't match." };
    throw error;
  }
  return {};
}
