"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { requireSignedInUser } from "@/lib/server-auth";
import { connectToDatabase } from "@/lib/db";
import { changePasswordSchema, profileSchema } from "@/lib/validation";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { signOut } from "@/lib/auth";

type Result = { error?: string; success?: string };

export async function updateProfile(input: unknown): Promise<Result> {
  const sessionUser = await requireSignedInUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your profile details." };
  try { new Intl.DateTimeFormat("en", { timeZone: parsed.data.timezone }); } catch { return { error: "Choose a valid time zone." }; }
  await connectToDatabase();
  const user = await User.findById(sessionUser.id);
  if (!user) return { error: "Your account could not be found." };
  if (user.currency !== parsed.data.currency && await Transaction.exists({ userId: user._id })) return { error: "Currency is locked after your first transaction because your history uses your current account currency." };
  user.name = parsed.data.name; user.currency = parsed.data.currency; user.timezone = parsed.data.timezone; user.dateFormat = parsed.data.dateFormat; user.theme = parsed.data.theme;
  await user.save();
  revalidatePath("/dashboard", "layout");
  return { success: "Profile and preferences saved." };
}

export async function updatePassword(input: unknown): Promise<Result> {
  const user = await requireSignedInUser();
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the password fields." };
  await connectToDatabase();
  const account = await User.findById(user.id).select("+password");
  if (!account || !(await bcrypt.compare(parsed.data.currentPassword, account.password))) return { error: "Your current password is incorrect." };
  account.password = await bcrypt.hash(parsed.data.newPassword, 12);
  await account.save();
  return { success: "Password changed." };
}

export async function logout() { await signOut({ redirectTo: "/" }); }
