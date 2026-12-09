import express from "express";
import authRoutes from "./auth.routes.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Brahma Vedik API is running.",
  });
});

// Authentication routes
router.use("/auth", authRoutes);

export default router;