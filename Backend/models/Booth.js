const mongoose = require("mongoose");

const boothSchema = new mongoose.Schema({
  expo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ExpoEvent",
  },

  boothNumber: {
    type: String,
    required: true,
  },

  size: String,

  location: String,

 

  status: {
    type: String,
    enum: ["available", "reserved", "occupied"],
    default: "available",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Booth", boothSchema);