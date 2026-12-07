const express = require("express");
const router = express.Router();

const {
    getElectionResults
} = require("../controllers/resultController");

const verifyToken = require("../middleware/authMiddleware");

// Get election results (Logged-in users)
router.get(
    "/:election_id",
    verifyToken,
    getElectionResults
);

module.exports = router;