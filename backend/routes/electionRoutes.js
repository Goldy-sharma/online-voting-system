
const express = require("express");
const router = express.Router();

const {
    createElection,
    getElections,
    updateElection,
    deleteElection
} = require("../controllers/electionController");

const verifyToken = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");

// Create Election (Admin only)
router.post(
    "/",
    verifyToken,
    requireAdmin,
    createElection
);

// Get All Elections (Logged-in users)
router.get(
    "/",
    verifyToken,
    getElections
);

// Update Election (Admin only)
router.put(
    "/:id",
    verifyToken,
    requireAdmin,
    updateElection
);

// Delete Election (Admin only)
router.delete(
    "/:id",
    verifyToken,
    requireAdmin,
    deleteElection
);

module.exports = router;
