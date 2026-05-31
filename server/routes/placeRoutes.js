const express = require("express");
const axios = require("axios");

const router = express.Router();

// ✅ SMART AI TRAVEL ROUTE
router.post("/:city", async (req, res) => {

  try {

    const city = req.params.city;

    const { preferences, budget, mode } = req.body;

    // ✅ GET CITY COORDINATES
    const geoRes = await axios.get(
      `https://nominatim.openstreetmap.org/search`,
  {
    params: {
      format: "json",
      q: city,
      limit: 1
    },
    headers: {
      "User-Agent": "HappyJourney/1.0 (happyjourneyproject@gmail.com)"
    },
    timeout: 15000
  }
);

    if (!geoRes.data.length) {

      return res.status(404).json({
        error: "City not found"
      });

    }

    const lat = geoRes.data[0].lat;
    const lon = geoRes.data[0].lon;

    // ✅ DYNAMIC QUERY PART
    let attractionQuery = `
      node["tourism"](around:8000,${lat},${lon});
    `;

    // ✅ NATURE
    if (preferences?.attraction === "nature") {

      attractionQuery = `
        node["natural"](around:15000,${lat},${lon});
        node["tourism"="viewpoint"](around:15000,${lat},${lon});
        node["waterway"="waterfall"](around:15000,${lat},${lon});
        node["leisure"="park"](around:15000,${lat},${lon});
      `;
    }

    // ✅ HISTORY
    if (preferences?.attraction === "history") {

      attractionQuery = `
        node["historic"](around:15000,${lat},${lon});
        node["tourism"="museum"](around:15000,${lat},${lon});
        node["historic"="monument"](around:15000,${lat},${lon});
      `;
    }

    // ✅ FOOD
    if (preferences?.attraction === "food") {

      attractionQuery = `
        node["amenity"="restaurant"](around:10000,${lat},${lon});
        node["amenity"="cafe"](around:10000,${lat},${lon});
        node["amenity"="fast_food"](around:10000,${lat},${lon});
      `;
    }

    // ✅ ADVENTURE
    if (preferences?.attraction === "adventure") {

      attractionQuery = `
        node["leisure"](around:15000,${lat},${lon});
        node["sport"](around:15000,${lat},${lon});
        node["tourism"="theme_park"](around:15000,${lat},${lon});
      `;
    }

    // ✅ RELIGIOUS QUERY ENGINE
    if (preferences?.religiousInterest === "yes") {

      // ✅ HINDU
      if (preferences?.religion === "hindu") {

        attractionQuery += `
          node["religion"="hindu"](around:15000,${lat},${lon});
          node["amenity"="place_of_worship"](around:15000,${lat},${lon});
        `;
      }

      // ✅ MUSLIM
      if (preferences?.religion === "muslim") {

        attractionQuery += `
          node["religion"="muslim"](around:15000,${lat},${lon});
          node["amenity"="place_of_worship"](around:15000,${lat},${lon});
        `;
      }

      // ✅ CHRISTIAN
      if (preferences?.religion === "christian") {

        attractionQuery += `
          node["religion"="christian"](around:15000,${lat},${lon});
          node["amenity"="place_of_worship"](around:15000,${lat},${lon});
        `;
      }

      // ✅ SIKH
      if (preferences?.religion === "sikh") {

        attractionQuery += `
          node["religion"="sikh"](around:15000,${lat},${lon});
          node["amenity"="place_of_worship"](around:15000,${lat},${lon});
        `;
      }

      // ✅ BUDDHIST
      if (preferences?.religion === "buddhist") {

        attractionQuery += `
          node["religion"="buddhist"](around:15000,${lat},${lon});
          node["amenity"="place_of_worship"](around:15000,${lat},${lon});
        `;
      }

    }

    // ✅ FINAL OVERPASS QUERY
    const overpassQuery = `
    [out:json];

    (
      node["tourism"="hotel"](around:8000,${lat},${lon});

      node["amenity"="restaurant"](around:8000,${lat},${lon});

      ${attractionQuery}
    );

    out;
    `;

    // ✅ FETCH DATA
    const overpassRes = await axios.post(
      "https://overpass-api.de/api/interpreter",
      overpassQuery,
      {
        headers: {
          "Content-Type": "text/plain",
          "User-Agent": "HappyJourney/1.0"
      },
    timeout: 30000
      }
   );

    const elements = overpassRes.data.elements;

    // ✅ HOTELS
    const hotels = elements.filter(
      e => e.tags?.tourism === "hotel"
    );

    // ✅ RESTAURANTS
    const restaurants = elements.filter(
      e =>
        e.tags?.amenity === "restaurant" ||
        e.tags?.amenity === "cafe" ||
        e.tags?.amenity === "fast_food"
    );

    // ✅ ATTRACTIONS
    const attractions = elements.filter(
      e =>
        e.tags?.tourism ||
        e.tags?.historic ||
        e.tags?.natural ||
        e.tags?.leisure ||
        e.tags?.sport ||
        e.tags?.waterway === "waterfall" ||
        e.tags?.amenity === "place_of_worship"
    );

    // ✅ RESPONSE
    res.json({
      hotels,
      restaurants,
      attractions,
      budget,
      mode,
      selectedCategory: preferences?.attraction || "general"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: "Server Error"
    });

  }

});

module.exports = router;