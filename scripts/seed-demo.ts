import bcrypt from "bcryptjs";
import { connectToDatabase } from "../src/lib/db";
import { defaultCategories } from "../src/config/categories";
import { dateString, localDateToUtc, monthKey, shiftDate } from "../src/lib/utils";
import User from "../src/models/User";
import Category from "../src/models/Category";
import Transaction from "../src/models/Transaction";
import Budget from "../src/models/Budget";

const email = "demo@spendwise.local";
const seedTag = "SpendWise optional demo seed";

async function seed() {
  await connectToDatabase();
  const password = await bcrypt.hash("Demo1234!", 12);
  const user = await User.findOneAndUpdate({ email }, { $setOnInsert: { name: "Demo User", email, password, currency: "BDT", timezone: "Asia/Dhaka" } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  for (const item of defaultCategories) {
    await Category.updateOne({ userId: user._id, type: item.type, nameKey: item.name.toLowerCase() }, { $setOnInsert: { ...item, nameKey: item.name.toLowerCase(), userId: user._id, isDefault: true } }, { upsert: true });
  }
  const ownedCategories = await Category.find({ userId: user._id }).lean();
  const category = (name: string) => ownedCategories.find((item) => item.name === name)?._id;
  const currentMonth = monthKey(new Date(), user.timezone);
  const today = dateString(new Date(), user.timezone);
  const samples = [
    { title: "Monthly salary", amountMinor: 5200000, type: "income", categoryId: category("Salary"), date: today, paymentMethod: "Bank Transfer" },
    { title: "Freelance project", amountMinor: 850000, type: "income", categoryId: category("Freelance"), date: shiftDate(today, -4), paymentMethod: "Bank Transfer" },
    { title: "Weekly groceries", amountMinor: 67500, type: "expense", categoryId: category("Food & Dining"), date: shiftDate(today, -1), paymentMethod: "Card" },
    { title: "Ride to work", amountMinor: 32000, type: "expense", categoryId: category("Transportation"), date: shiftDate(today, -2), paymentMethod: "Mobile Banking" },
    { title: "Household supplies", amountMinor: 48500, type: "expense", categoryId: category("Shopping"), date: shiftDate(today, -6), paymentMethod: "Cash" },
  ];
  if (!(await Transaction.exists({ userId: user._id, notes: seedTag }))) {
    await Transaction.insertMany(samples.map((item) => ({ ...item, date: localDateToUtc(item.date, user.timezone), notes: seedTag, userId: user._id })));
  }
  await Budget.updateOne({ userId: user._id, monthKey: currentMonth, scopeKey: "overall" }, { $setOnInsert: { userId: user._id, monthKey: currentMonth, scope: "overall", categoryId: null, scopeKey: "overall", amountMinor: 1800000 } }, { upsert: true });
  const foodId = category("Food & Dining");
  if (foodId) {
    const scopeKey = `category:${foodId.toString()}`;
    await Budget.updateOne({ userId: user._id, monthKey: currentMonth, scopeKey }, { $setOnInsert: { userId: user._id, monthKey: currentMonth, scope: "category", categoryId: foodId, scopeKey, amountMinor: 450000 } }, { upsert: true });
  }
  console.log(`Demo account ready: ${email} / Demo1234!`);
}

seed().then(() => process.exit(0)).catch((error: unknown) => { console.error(error); process.exit(1); });
