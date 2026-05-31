const express = require("express");
const router = express.Router();
const axios = require("axios");

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

router.post("/", async (req, res) => {
  try {
    const points = req.body.points;

    console.log("Incoming points:", points);

    // 🔥 HARD SAFETY CHECK
    if (!points || !Array.isArray(points) || points.length === 0) {
      return res.json([]); // return empty instead of error
    }

    let results = [];

    const safePoints = points || [];

    for (let i = 0; i < Math.min(2, safePoints.length); i++) {
      const p = safePoints[i];

      if (!p || !p.lat || !p.lon) continue;

      await delay(4000);

      const query = `
        [out:json];
        (
          node["amenity"="restaurant"](around:3000,${p.lat},${p.lon});
          node["tourism"="hotel"](around:3000,${p.lat},${p.lon});
        );
        out;
      `;

      try {
        const response = await axios.post(
          "https://overpass-api.de/api/interpreter",
          query,
          { headers: { "Content-Type": "text/plain" } }
        );

        const elements = response.data.elements || [];

        const place = elements.find((e) => e.tags?.name);

        if (place) {
          results.push({
            name: place.tags.name,
            lat: place.lat,
            lon: place.lon,
          });
        }
      } catch (apiErr) {
        console.log("Overpass error:", apiErr.response?.status);
      }
    }

    res.json(results);
  } catch (err) {
    console.error("Stops API ERROR FULL:", err);
    res.status(500).json({ error: "Stops failed" });
  }
});

module.exports = router;