const express = require("express");
const router = express.Router();
const axios = require("axios");

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// 🔥 CACHE (VERY IMPORTANT)
const cache = {};

// GET /api/geo?city=Delhi
router.get("/", async (req, res) => {
  try {
    let { city } = req.query;

    if (!city) {
      return res.status(400).json({ error: "City required" });
    }

    // 🔥 AUTO IMPROVE QUERY (VERY IMPORTANT)
    if (!city.toLowerCase().includes("india")) {
      city = `${city}, India`;
    }

    // ✅ CACHE CHECK
    if (cache[city]) {
      console.log("Using cache:", city);
      return res.json(cache[city]);
    }

    // 🔥 DELAY (PREVENT 429)
    await delay(1000);

    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: city,
          format: "json",
          limit: 1,
        },
        headers: {
          "User-Agent": "happy-journey-app",
        },
      }
    );

    const data = response.data[0];

    if (!data) {
      return res.status(404).json({ error: "Location not found" });
    }

    const result = {
      lat: data.lat,
      lon: data.lon,
      displayName: data.display_name,
    };

    // ✅ SAVE CACHE
    cache[city] = result;

    res.json(result);

  } catch (err) {
    console.error("Geo API ERROR:", err.message);
    res.status(500).json({ error: "Geo failed" });
  }
});

module.exports = router;