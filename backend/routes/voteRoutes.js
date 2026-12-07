const express = require("express");
const router = express.Router();

const {
    castVote,
    getMyVotes
} = require("../controllers/voteController");
const verifyToken = require("../middleware/authMiddleware");

// Cast vote (Logged-in users only)
router.post("/",verifyToken,castVote);
router.get("/my-votes", verifyToken, getMyVotes);
module.exports = router;