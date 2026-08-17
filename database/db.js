const mongoose = require("mongoose");
require("dotenv").config();

const mongo_URL = process.env.MONGO_URL;

if (!mongo_URL) {
  console.error("❌ MONGO_URL is not defined. Check your .env file.");
  process.exit(1);
}

const connectDB = async () => {
  try {
    await mongoose.connect(mongo_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  }
};

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB Disconnected. Trying to reconnect...");
  connectDB();
});

mongoose.connection.on("error", (err) => {
  console.error("🚨 MongoDB Connection Error:", err);
});

process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("🛑 MongoDB Connection Closed. Exiting...");
  process.exit(0);
});

module.exports = connectDB;