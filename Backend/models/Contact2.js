// const mongoose = require("mongoose");

// const contactSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//   },
//   email: {
//     type: String,
//     required: true,
//   },
//   phone: {
//     type: String,
//     required: true,
//   },
//   message: {
//     type: String,
//     required: true,
//   },
//   status: {
//     type: String,
//     enum: ["new", "read", "replied"],
//     default: "new",
//   },
//   createdAt: {
//     type: Date,
//     default: Date.now,
//   },
// });

// module.exports = mongoose.model("Contact2", contactSchema);



const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  // User info (from logged-in user or guest)
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  
  // Reference to user if logged in
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  userRole: {
    type: String,
    enum: ["exhibitor", "attendee", "guest"],
    default: "guest"
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ["new", "read", "replied"],
    default: "new",
  },
  
  // Reply info
  reply: {
    type: String,
    default: null,
  },
  repliedAt: {
    type: Date,
    default: null,
  },
  repliedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Contact2", contactSchema);