const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
  {
    journey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Journey",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["hotel", "restaurant", "attraction"],
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    priceRange: {
      type: Number, // average cost
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
    },
    tags: [String], // veg, indian, family, budget
  },
  { timestamps: true }
);

module.exports = mongoose.model("Place", placeSchema);
