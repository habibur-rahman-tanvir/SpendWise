import mongoose, { type InferSchemaType } from "mongoose";

const transactionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  // Integer minor units keep arithmetic exact (e.g. 1234 = BDT 12.34).
  amountMinor: { type: Number, required: true, min: 1, max: 100_000_000_000_000, validate: Number.isSafeInteger },
  type: { type: String, enum: ["income", "expense"], required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  date: { type: Date, required: true, index: true },
  paymentMethod: { type: String, enum: ["Cash", "Card", "Bank Transfer", "Mobile Banking", "Other"], required: true },
  notes: { type: String, trim: true, maxlength: 500, default: "" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });
transactionSchema.index({ userId: 1, date: -1, _id: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, categoryId: 1, date: -1 });

type TransactionDocument = InferSchemaType<typeof transactionSchema>;
export default (mongoose.models.Transaction as mongoose.Model<TransactionDocument>) || mongoose.model<TransactionDocument>("Transaction", transactionSchema);
