
const express = require("express");
const router = express.Router();
const {
    createQuestion,
    getCourseQuestions,
    updateQuestionStatus,
    generateQuestionsWithAI
} = require("../controllers/questionController");
const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Instructor creates a question
router.post(
    "/",
    authenticateUser,
    authorizeRoles("instructor"),
    createQuestion
);
// Generate questions using Gemini AI - Instructor only
router.post(
    "/generate-ai",
    authenticateUser,
    authorizeRoles("instructor"),
    generateQuestionsWithAI
);
// Instructor views questions
router.get(
    "/course/:courseId",
    authenticateUser,
    authorizeRoles("instructor"),
    getCourseQuestions
);

// Instructor approves or rejects a question
router.patch(
    "/:questionId/status",
    authenticateUser,
    authorizeRoles("instructor"),
    updateQuestionStatus
);

module.exports = router;
