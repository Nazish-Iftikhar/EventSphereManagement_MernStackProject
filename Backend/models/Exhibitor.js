const mongoose = require("mongoose");

const exhibitorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  expo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ExpoEvent",
  },

    booth: {                    // 👈 ADD ONLY THIS
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booth",
    default: null
  },
  
  companyName: {
    type: String,
    required: true,
  },

  description: String,

  logo: String,

  products: [String],

  contactEmail: String,

  contactPhone: String,

  approved: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Exhibitor", exhibitorSchema);