const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: __dirname + "/.env" });
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();
const verifyToken = require("./middleware/authMiddleware");
const electionRoutes = require("./routes/electionRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const voteRoutes = require("./routes/voteRoutes");
const resultRoutes = require("./routes/resultRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/admin", adminRoutes);

// Test API
app.get("/", (req, res) => {
    res.send("Online Voting System Backend is Running!");
});

// Protected test API
app.get("/api/protected", verifyToken, (req, res) => {
    res.json({
        message: "You accessed a protected API successfully!",
        user: req.user
    });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});