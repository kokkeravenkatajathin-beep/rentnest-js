import "dotenv/config";
import mongoose from "mongoose";
import { connectDb } from "./config/db.js";
import { migrateJsonDbIfPresent, seedListingsIfEmpty } from "./data/seedListings.js";

async function main() {
  await connectDb();
  const seeded = await seedListingsIfEmpty();
  const migrated = await migrateJsonDbIfPresent();
  console.log(
    `MongoDB ready — listings inserted: ${seeded.inserted}, migrated users: ${migrated.users}, migrated bookings: ${migrated.bookings}`,
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed to seed MongoDB:", err);
  process.exit(1);
});
