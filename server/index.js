import "dotenv/config";
import cookieParser from "cookie-parser";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDb } from "./config/db.js";
import { migrateJsonDbIfPresent, seedListingsIfEmpty } from "./data/seedListings.js";
import authRoutes from "./routes/auth.js";
import bookingsRoutes from "./routes/bookings.js";
import listingsRoutes from "./routes/listings.js";
import wishlistRoutes from "./routes/wishlist.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "client", "dist");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, db: "mongodb" });
});

app.use("/api/listings", listingsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/bookings", bookingsRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

if (process.env.NODE_ENV === "production" || fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get("*", (_req, res) => {
    const indexFile = path.join(distDir, "index.html");
    if (fs.existsSync(indexFile)) {
      return res.sendFile(indexFile);
    }
    return res.status(404).send("Frontend build not found. Run npm run build first.");
  });
}

async function start() {
  await connectDb();
  const seeded = await seedListingsIfEmpty();
  const migrated = await migrateJsonDbIfPresent();
  console.log(
    `Connected to MongoDB (listings seeded: ${seeded.inserted}, migrated users: ${migrated.users}, migrated bookings: ${migrated.bookings})`,
  );

  app.listen(PORT, () => {
    console.log(`RENT nest Express server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
