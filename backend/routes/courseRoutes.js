
const express = require("express");

const router = express.Router();

const {
    createCourse,
    getAllCourses,
    enrollCourse
} = require("../controllers/courseController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View courses - all logged-in users
router.get(
    "/",
    authenticateUser,
    getAllCourses
);

// Create course - Instructor only
router.post(
    "/",
    authenticateUser,
    authorizeRoles("instructor"),
    createCourse
);

// Enroll course - Student only
router.post(
    "/:courseId/enroll",
    authenticateUser,
    authorizeRoles("student"),
    enrollCourse
);

module.exports = router;
