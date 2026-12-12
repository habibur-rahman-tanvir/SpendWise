import "server-only";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";

export async function getSignedInUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  await connectToDatabase();
  const user = await User.findById(session.user.id).select("name email currency timezone dateFormat theme").lean();
  if (!user) return null;
  return { id: String(user._id), name: user.name, email: user.email, currency: user.currency, timezone: user.timezone, dateFormat: user.dateFormat, theme: user.theme };
}

export async function requireSignedInUser() {
  const user = await getSignedInUser();
  if (!user) throw new Error("You need to sign in to continue.");
  return user;
}
