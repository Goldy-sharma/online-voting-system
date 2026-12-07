
const express = require("express");
const router = express.Router();

const {
    addCandidate,
    getCandidates,
    updateCandidate,
    deleteCandidate
} = require("../controllers/candidateController");

const verifyToken = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");

// Add candidate (Admin only)
router.post(
    "/",
    verifyToken,
    requireAdmin,
    addCandidate
);

// View candidates (Logged-in users)
router.get(
    "/election/:election_id",
    verifyToken,
    getCandidates
);

// Update candidate (Admin only)
router.put(
    "/:id",
    verifyToken,
    requireAdmin,
    updateCandidate
);

// Delete candidate (Admin only)
router.delete(
    "/:id",
    verifyToken,
    requireAdmin,
    deleteCandidate
);

module.exports = router;
