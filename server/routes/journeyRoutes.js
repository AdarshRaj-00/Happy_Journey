const express = require("express");
const router = express.Router();
const Journey = require("../models/Journey");

/**
 * GET /api/journeys
 * Fetch all journeys
 */
router.get("/", async (req, res) => {
  try {
    const journeys = await Journey.find().populate("user");
    res.json(journeys);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/journeys/:id
 * Fetch single journey by ID
 */
router.get("/:id", async (req, res) => {
  try {
    const journey = await Journey.findById(req.params.id).populate("user");

    if (!journey) {
      return res.status(404).json({ error: "Journey not found" });
    }

    res.json(journey);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/journeys
 * Create a journey
 */
router.post("/", async (req, res) => {
  try {
    const journey = new Journey(req.body);
    await journey.save();
    res.status(201).json(journey);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/journeys/:id
 * Update journey
 */
router.put("/:id", async (req, res) => {
  try {
    const journey = await Journey.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!journey) {
      return res.status(404).json({ error: "Journey not found" });
    }

    res.json(journey);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/journeys/:id
 * Delete journey
 */
router.delete("/:id", async (req, res) => {
  try {
    const journey = await Journey.findByIdAndDelete(req.params.id);

    if (!journey) {
      return res.status(404).json({ error: "Journey not found" });
    }

    res.json({ message: "Journey deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
