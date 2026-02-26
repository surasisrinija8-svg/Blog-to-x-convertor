import express from "express";
import { generateAll } from "../src/generators.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { blog, audience, tone, url, multi_post } = req.body;

    if (!blog?.trim()) {
      return res.status(400).json({ ok: false, error: "Blog summary is required" });
    }

    const results = await generateAll({ blog, audience, tone, url, multi_post });

    // ✅ Always return clearly named fields (not nested objects)
    res.json({
      ok: true,
      x: results?.x?.post || "",
      linkedin: results?.linkedin?.post || "",
      instagram: results?.instagram?.post || "",
    });
  } catch (err) {
    console.error("❌ Error generating posts:", err);
    res.status(500).json({ ok: false, error: "Failed to generate posts." });
  }
});

export default router;
