const express = require("express");
const router = express.Router();

const User = require("../models/User");

// TEST
router.get("/", (req, res) => {
  res.send("Users API working");
});

// CREATE USER
router.post("/", async (req, res) => {
  try {
    console.log("Incoming user:", req.body);

    const {
      name = "Guest",
      email,
      culture = "Indian",
      foodPreference = "Vegetarian",
    } = req.body;

    // 🔥 IMPORTANT: ensure email exists
    const finalEmail =
      email || `guest_${Date.now()}@gmail.com`;

    const user = new User({
      name,
      email: finalEmail,
      culture,
      foodPreference,
    });

    await user.save();

    res.status(201).json(user);
  } catch (err) {
    console.error("User creation error FULL:", err); // 🔥 IMPORTANT
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;