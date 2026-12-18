import { Router } from "express";
import { getListingById, listListings } from "../services/rentnestService.js";
import { route } from "../utils/http.js";

const router = Router();

router.get(
  "/",
  route(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const category = typeof req.query.category === "string" ? req.query.category : "All";
    const listings = await listListings({ q, category });
    res.json({ listings });
  }),
);

router.get(
  "/:id",
  route(async (req, res) => {
    const listing = await getListingById(req.params.id);
    res.json({ listing });
  }),
);

export default router;
