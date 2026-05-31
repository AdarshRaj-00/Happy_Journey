const express = require("express");
const router = express.Router();

const Journey = require("../models/Journey");
const Place = require("../models/Place");

/**
 * GET /api/recommendations/:journeyId
 */
router.get("/:journeyId", async (req, res) => {
  try {
    const journey = await Journey.findById(req.params.journeyId).populate("user");

    if (!journey) {
      return res.status(404).json({ error: "Journey not found" });
    }

    const user = journey.user;

    // 🔥 FIXED: Remove journey filter
    const places = await Place.find({
      location: journey.to.toLowerCase(),
    });

    console.log("Journey ID:", req.params.journeyId);
    console.log("Places found:", places.length);

    const scorePlace = (place) => {
      let score = place.rating || 3.5;

      if (
        user.foodPreference &&
        place.tags?.includes(user.foodPreference.toLowerCase())
      ) {
        score += 0.3;
      }

      const days = Math.max(
        1,
        (new Date(journey.endDate) - new Date(journey.startDate)) /
          (1000 * 60 * 60 * 24)
      );

      const perDayBudget = journey.budget / days;

      if (place.priceRange && place.priceRange <= perDayBudget) {
        score += 0.4;
      }

      if (place.rating >= 4.5) {
        score += 0.3;
      }

      return Math.min(5, Number(score.toFixed(1)));
    };

    const grouped = {
      hotels: [],
      restaurants: [],
      attractions: [],
    };

    places.forEach((place) => {
      const finalRating = scorePlace(place);

      const data = {
        _id: place._id,
        name: place.name,
        location: place.location,
        finalRating,
        type: place.type,
      };

      if (place.type === "hotel") grouped.hotels.push(data);
      if (place.type === "restaurant") grouped.restaurants.push(data);
      if (place.type === "attraction") grouped.attractions.push(data);
    });

    Object.keys(grouped).forEach((key) => {
      grouped[key] = grouped[key]
        .sort((a, b) => b.finalRating - a.finalRating)
        .slice(0, 3);
    });

    res.json({
      journey: {
        from: journey.from,
        to: journey.to,
        budget: journey.budget,
      },
      recommendations: grouped,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;