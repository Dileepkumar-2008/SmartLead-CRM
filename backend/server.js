const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Security and middleware
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10kb" }));

// Rate limit API requests
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200
}));

// API routes
app.use("/api/auth", require("./routes/authroutes"));
app.use("/api/leads", require("./routes/leadroutes"));
app.use("/api/customers", require("./routes/customerroutes"));
app.use("/api/followups", require("./routes/followuproutes"));
app.use("/api/analytics", require("./routes/analyticsroutes"));
app.use("/api/settings", require("./routes/settingsroutes"));
// Health check
app.get("/", (req, res) => {
  res.json({
    message: "SmartLead CRM API is running"
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();