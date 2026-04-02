
const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema({
  attendee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  expo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ExpoEvent",
    required: true
  },

  ticketId: {
    type: String,
    unique: true,
    sparse: true
  },

  ticketType: {
    type: String,
    enum: ['standard', 'vip', 'group'],
    default: 'standard'
  },

  ticketPrice: {
    type: Number,
    default: 149
  },

  ticketName: {
    type: String,
    default: 'Standard Pass'
  },

  registeredAt: {
    type: Date,
    default: Date.now,
  },
});

// Create a compound index to prevent duplicate registrations
registrationSchema.index({ attendee: 1, expo: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);