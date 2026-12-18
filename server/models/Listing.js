import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Apartments", "Lofts", "Villas", "Studios"],
    },
    neighborhood: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    rent: { type: Number, required: true },
    deposit: { type: Number, required: true },
    maintenance: { type: Number, required: true },
    beds: { type: Number, required: true },
    baths: { type: Number, required: true },
    sqft: { type: Number, required: true },
    rating: { type: Number, required: true },
    reviews: { type: Number, required: true },
    verified: { type: Boolean, default: false },
    furnished: { type: Boolean, default: false },
    available: { type: String, required: true },
    description: { type: String, required: true },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    pin: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    order: { type: Number, default: 0 },
  },
  { versionKey: false },
);

export const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);
