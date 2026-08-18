require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./database/db");
const urlRoutes = require("./routes/urlRoutes");

const app = express();
const PORT = process.env.PORT || 8080;

connectDB();

app.use(cors());
app.use(express.json());

// Serve the built React frontend
app.use(express.static(path.join(__dirname, "views", "dist")));

// API routes
app.use(urlRoutes);

// Fallback: non-API routes serve the React app
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "views", "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});