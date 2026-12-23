const express = require("express");
const router = express.Router();
const {
    createAssessment,
    getInstructorAssessments,
    publishAssessment,
    getStudentAssessments,
    startAssessment,
    submitAssessment,
    releaseAssessmentResults,
    getStudentResult,
    getStudentAnalytics
} = require("../controllers/assessmentController");
const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Create assessment
router.post("/", authenticateUser, authorizeRoles("instructor"), createAssessment);
// Get instructor assessments
router.get(
    "/instructor",
    authenticateUser,
    authorizeRoles("instructor"),
    getInstructorAssessments
);
// Publish assessment
router.patch("/:assessmentId/publish", authenticateUser, authorizeRoles("instructor"), publishAssessment);


// Get student assessments
router.get(
    "/student",
    authenticateUser,
    authorizeRoles("student"),
    getStudentAssessments
);
// Get student performance analytics
router.get(
    "/student/analytics",
    authenticateUser,
    authorizeRoles("student"),
    getStudentAnalytics
);
// Start assessment
router.post("/:assessmentId/start", authenticateUser, authorizeRoles("student"), startAssessment);

// Submit assessment
router.post("/:assessmentId/submit", authenticateUser, authorizeRoles("student"), submitAssessment);

// Release results
router.patch("/:assessmentId/release-results", authenticateUser, authorizeRoles("instructor"), releaseAssessmentResults);

// Get student result
router.get("/:assessmentId/result", authenticateUser, authorizeRoles("student"), getStudentResult);

module.exports = router;