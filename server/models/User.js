import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, sparse: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["tenant", "owner", "admin"], default: "tenant" },
    phone: { type: String, trim: true },
    wishlist: { type: [String], default: [] },
    createdAt: { type: String, required: true },
  },
  { versionKey: false },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
