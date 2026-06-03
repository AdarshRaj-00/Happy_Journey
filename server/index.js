require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://happy-journey.vercel.app",
  "https://happy-journey-pfsgriqe5-adarsh-raj-s-projects4.vercel.app",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : [])
];

app.use(cors({
  origin(origin, callback) {
    const isAllowedVercelDomain =
      origin &&
      origin.endsWith(".vercel.app") &&
      origin.includes("happy-journey");

    if (!origin || allowedOrigins.includes(origin) || isAllowedVercelDomain) {
      callback(null, true);
      return;
    }

    callback(new Error("Not allowed by CORS"));
  }
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("HappyJourney API Running...");
});

const placeRoutes = require("./routes/placeRoutes");
app.use("/api/places", placeRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("Mongo Error:", err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
