
const express = require("express");
const router = express.Router();

const {
    getAdminDashboard,
    getAllUsers,
    updateUserRole
} = require("../controllers/adminController");
const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Admin dashboard statistics
router.get(
    "/dashboard",
    authenticateUser,
    authorizeRoles("admin"),
    getAdminDashboard
);

// Get all registered users
router.get(
    "/users",
    authenticateUser,
    authorizeRoles("admin"),
    getAllUsers
);
router.patch(
    "/users/:userId/role",
    authenticateUser,
    authorizeRoles("admin"),
    updateUserRole
);
module.exports = router;
