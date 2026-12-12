import mongoose, { type InferSchemaType } from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 48 },
  nameKey: { type: String, required: true, lowercase: true, trim: true },
  type: { type: String, enum: ["income", "expense"], required: true, index: true },
  icon: { type: String, default: "circle-dollar-sign", maxlength: 40 },
  color: { type: String, default: "#10b981", match: /^#[0-9a-fA-F]{6}$/ },
  isDefault: { type: Boolean, default: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });
categorySchema.index({ userId: 1, type: 1, nameKey: 1 }, { unique: true });

type CategoryDocument = InferSchemaType<typeof categorySchema>;
export default (mongoose.models.Category as mongoose.Model<CategoryDocument>) || mongoose.model<CategoryDocument>("Category", categorySchema);
