const mongoose = require("mongoose");

const expoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  description: String,

  theme: String,

  location: String,

  startDate: Date,

  endDate: Date,

  floorPlanImage: String,

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ExpoEvent", expoSchema);