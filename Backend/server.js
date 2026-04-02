const express = require("express");
const app = express();
const dbconnect = require("./config/dbconnect");
const cors = require("cors");
require("dotenv").config();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());
// IMAGE ACCESS
app.use("/uploads", express.static("uploads"))

// Connect to MongoDB
dbconnect();

// Routers
const adminRoutes = require("./routes/adminRoutes");
const userRouter = require("./routes/userRouter");
const authRouter = require("./routes/authRouter");
const expoRouter = require("./routes/expoRouter");
const contactRouter = require("./routes/contactRouter");
const exhibitorRouter = require("./routes/exhibitorRouter");
const boothRouter = require("./routes/boothRouter");
const sessionRouter = require("./routes/sessionRouter");
const registrationRouter = require("./routes/registrationRouter");
const feedbackRouter = require("./routes/feedbackRouter");
const contact2Router = require('./routes/contact2Routes');

// API Routes
app.use("/api/admin", adminRoutes);           // Admin panel routes
app.use("/api/user", userRouter);             // User management
app.use("/api/auth", authRouter);             // Authentication (login/register/logout)
app.use("/api/expo", expoRouter);             // Expo events
app.use("/api/exhibitor", exhibitorRouter);   // Exhibitor management
app.use("/api/booth", boothRouter);           // Booth allocation
app.use("/api/session", sessionRouter);       // Event sessions/schedule
app.use("/api/registration", registrationRouter); // Attendee registration
app.use("/api/feedback", feedbackRouter);     // Feedback
app.use("/api/contact",contactRouter);
app.use("/api/contact2", contact2Router);     // Contact form management (new version)


// Default route
app.get("/", (req, res) => {
  res.send("Expo Management System API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});