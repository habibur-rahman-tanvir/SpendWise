import mongoose, { type InferSchemaType } from "mongoose";

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  monthKey: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
  scope: { type: String, enum: ["overall", "category"], required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
  scopeKey: { type: String, required: true },
  amountMinor: { type: Number, required: true, min: 1, max: 100_000_000_000_000, validate: Number.isSafeInteger },
}, { timestamps: true });
budgetSchema.index({ userId: 1, monthKey: 1, scopeKey: 1 }, { unique: true });

type BudgetDocument = InferSchemaType<typeof budgetSchema>;
export default (mongoose.models.Budget as mongoose.Model<BudgetDocument>) || mongoose.model<BudgetDocument>("Budget", budgetSchema);
