const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  expo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ExpoEvent",
  },

  title: {
    type: String,
    required: true,
  },

  speaker: String,

  topic: String,

  location: String,

  startTime: Date,

  endTime: Date,

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Session", sessionSchema);