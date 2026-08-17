require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./database/db");
const urlRoutes = require("./routes/urlRoutes");

const app = express();
const PORT = process.env.PORT || 8080;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use(urlRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});