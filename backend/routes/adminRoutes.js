
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    getAdminStats,
    getAllUsers,
    deleteUser
} = require("../controllers/adminController");

// Get admin dashboard statistics
router.get("/stats", verifyToken, adminMiddleware, getAdminStats);

// Get all registered users
router.get("/users", verifyToken, adminMiddleware, getAllUsers);

// Delete a registered user
router.delete("/users/:id", verifyToken, adminMiddleware, deleteUser);

module.exports = router;
