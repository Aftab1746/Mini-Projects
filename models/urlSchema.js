const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema({
    originalUrl: {
   type: String,
   required: true,
  },
  shortUrl: {
   type: String,
   required: true,
   unique: true,
   index: true,
  },
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: "30d" }, // Auto-delete after 30 days
 },
 { versionKey: false } // prevents mongoose from adding version key  `__v` to document ;
);

const URL = mongoose.model("URL", urlSchema);
module.exports = URL;