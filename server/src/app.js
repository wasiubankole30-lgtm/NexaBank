const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./routes/authRoutes");
const accountRoutes = require("./routes/accountRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Security headers
app.use(helmet());

// Only allow requests from our React app
app.use(cors({ origin: process.env.CLIENT_URL }));

// Read JSON request bodies (limited to 10kb)
app.use(express.json({ limit: "10kb" }));

// Vercel: trust its proxy, and connect to the database before handling requests
const mongoose = require("mongoose");
const connectDB = require("./config/db");
let dbPromise;
app.set("trust proxy", 1);
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    dbPromise = dbPromise || connectDB().finally(() => { dbPromise = null; });
    await dbPromise;
  }
  next();
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "NexaBank API is running",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/admin", adminRoutes);

// These two must stay LAST, after all routes
app.use(notFound);
app.use(errorHandler);

module.exports = app;
