import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    listingId: { type: String, required: true },
    listingTitle: { type: String, required: true },
    listingLocation: { type: String, required: true },
    monthlyRent: { type: Number, required: true },
    type: { type: String, enum: ["tour", "instant"], required: true },
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    moveInDate: { type: String, required: true },
    message: { type: String, trim: true },
    createdAt: { type: String, required: true },
  },
  { versionKey: false },
);

export const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
