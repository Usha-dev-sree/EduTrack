
const express = require("express");
const router = express.Router();

const {
    addMaterial,
    getCourseMaterials
} = require("../controllers/materialController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Instructor adds course material
router.post(
    "/",
    authenticateUser,
    authorizeRoles("instructor"),
    addMaterial
);

// Student or instructor views course materials
router.get(
    "/:courseId",
    authenticateUser,
    getCourseMaterials
);

module.exports = router;
