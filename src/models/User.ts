import mongoose, { type InferSchemaType } from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, index: true },
  password: { type: String, required: true, select: false },
  currency: { type: String, enum: ["BDT", "USD", "EUR", "GBP", "INR"], default: "BDT" },
  timezone: { type: String, default: "Asia/Dhaka" },
  dateFormat: { type: String, enum: ["dd MMM yyyy", "MM/dd/yyyy", "yyyy-MM-dd"], default: "dd MMM yyyy" },
  theme: { type: String, enum: ["light", "dark", "system"], default: "light" },
}, { timestamps: true });

export type UserDocument = InferSchemaType<typeof userSchema> & mongoose.Document;
export default (mongoose.models.User as mongoose.Model<UserDocument>) || mongoose.model<UserDocument>("User", userSchema);
