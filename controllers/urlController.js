const UrlModel = require("../models/urlSchema"); // renamed from URL
const { nanoid } = require("nanoid");
const createShortUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;
    if (!originalUrl) {
      return res.status(400).json({ error: "originalUrl is required" });
    }
    try {
      new URL(originalUrl); // Node's built-in URL, now unambiguous
    } catch {
      return res.status(400).json({ error: "Invalid URL format" });
    }
    const existing = await UrlModel.findOne({ originalUrl });
    if (existing) {
      return res.status(200).json({
        shortUrl: `${process.env.BASE_URL}/${existing.shortUrl}`,
      });
    }
    const shortCode = nanoid(7);
    const newUrl = await UrlModel.create({ originalUrl, shortUrl: shortCode });
    return res.status(201).json({
      shortUrl: `${process.env.BASE_URL}/${newUrl.shortUrl}`,
    });
  } catch (error) {
    console.error("❌ Error creating short URL:", error);
    return res.status(500).json({ error: "Server error" });
  }
};
const redirectToOriginalUrl = async (req, res) => {
  try {
    const { code } = req.params;
    const url = await UrlModel.findOne({ shortUrl: code });
    if (!url) {
      return res.status(404).json({ error: "Short URL not found" });
    }
    url.clicks += 1;
    await url.save();
    return res.redirect(url.originalUrl);
  } catch (error) {
    console.error("❌ Error redirecting:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

// @desc    Get click stats for a short URL (does NOT increment clicks)
// @route   GET /api/stats/:code
const getUrlStats = async (req, res) => {
  try {
    const { code } = req.params;
    const url = await UrlModel.findOne({ shortUrl: code });

    if (!url) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    return res.status(200).json({
      originalUrl: url.originalUrl,
      shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
      clicks: url.clicks,
    });
  } catch (error) {
    console.error("❌ Error fetching stats:", error);
    return res.status(500).json({ error: "Server error" });
  }
};
module.exports = { createShortUrl, redirectToOriginalUrl, getUrlStats };