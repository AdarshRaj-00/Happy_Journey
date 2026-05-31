const mongoose = require("mongoose");

const journeySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    from: String,
    to: String,
    startDate: Date,
    endDate: Date,
    budget: Number,

    aiPlan: Object, // AI-generated travel plan
  },
  { timestamps: true }
);

module.exports = mongoose.model("Journey", journeySchema);
