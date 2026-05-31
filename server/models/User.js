const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      default: null,   // allow many nulls
    },
    name: {
      type: String,
      required: true,
    },
    culture: {
      type: String,
      required: true,
    },
    foodPreference: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
