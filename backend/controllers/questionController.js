
const Question = require("../models/Question");
const Course = require("../models/Course");
const { generateAIQuestions } = require("../services/geminiService");
// 1. CREATE QUESTION (Instructor only)
const createQuestion = async (req, res) => {
    try {
        const {
            courseId,
            topic,
            questionText,
            options,
            correctAnswer,
            explanation
        } = req.body;

        if (
            !courseId ||
            !topic ||
            !questionText ||
            !options ||
            correctAnswer === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (
            !Array.isArray(options) ||
            options.length !== 4 ||
            options.some(option => typeof option !== "string" || !option.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide exactly four valid options"
            });
        }

        if (
            !Number.isInteger(correctAnswer) ||
            correctAnswer < 0 ||
            correctAnswer > 3
        ) {
            return res.status(400).json({
                success: false,
                message: "Correct answer must be between 0 and 3"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only add questions to your own courses"
            });
        }

        const question = await Question.create({
            course: courseId,
            topic,
            questionText,
            options,
            correctAnswer,
            explanation,
            source: "manual",
            status: "pending",
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Question created and sent for approval",
            question
        });

    } catch (error) {
        console.error("Create question error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create question"
        });
    }
};

// 2. VIEW QUESTIONS FOR OWN COURSE
const getCourseQuestions = async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot access these questions"
            });
        }

        const questions = await Question.find({
            course: course._id
        });

        res.status(200).json({
            success: true,
            count: questions.length,
            questions
        });

    } catch (error) {
        console.error("Get questions error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch questions"
        });
    }
};

// 3. APPROVE OR REJECT QUESTION
const updateQuestionStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        const question = await Question.findById(req.params.questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found"
            });
        }

        const course = await Course.findById(question.course);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can review this question"
            });
        }

        question.status = status;
        await question.save();

        res.status(200).json({
            success: true,
            message: `Question ${status} successfully`,
            question
        });

    } catch (error) {
        console.error("Question review error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update question status"
        });
    }
};
const generateQuestionsWithAI = async (req, res) => {
    try {
        const { courseId, topic, count } = req.body;

        // Validate input
        if (!courseId || !topic) {
            return res.status(400).json({
                success: false,
                message: "Please provide courseId and topic"
            });
        }

        const questionCount = Number(count || 5);

        if (!Number.isInteger(questionCount) ||
            questionCount < 1 ||
            questionCount > 10) {
            return res.status(400).json({
                success: false,
                message: "Question count must be between 1 and 10"
            });
        }

        // Check whether course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        // Only the course instructor can generate questions
        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized for this course"
            });
        }

        // Generate questions using Gemini
        const generatedQuestions = await generateAIQuestions(
            topic,
            questionCount
        );

        // Validate AI response
        if (!Array.isArray(generatedQuestions) ||
            generatedQuestions.length !== questionCount) {
            throw new Error("Invalid AI question response");
        }

        const questionsToSave = generatedQuestions.map((q) => {
            if (
                !q.questionText ||
                !Array.isArray(q.options) ||
                q.options.length !== 4 ||
                q.options.some(option =>
                    typeof option !== "string" || !option.trim()
                ) ||
                !Number.isInteger(q.correctAnswer) ||
                q.correctAnswer < 0 ||
                q.correctAnswer > 3
            ) {
                throw new Error("AI generated an invalid question");
            }

            return {
                course: courseId,
                topic,
                questionText: q.questionText,
                options: q.options,
                correctAnswer: q.correctAnswer,
                explanation: q.explanation || "",
                source: "AI",
                status: "pending",
                createdBy: req.user.id
            };
        });

        // Save questions in MongoDB
        const savedQuestions = await Question.insertMany(
            questionsToSave
        );

        res.status(201).json({
            success: true,
            message: "AI questions generated successfully. Instructor approval required.",
            count: savedQuestions.length,
            questions: savedQuestions
        });

    } catch (error) {
        console.error("AI question generation error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate AI questions",
            error: error.message
        });
    }
};
module.exports = {
    createQuestion,
    getCourseQuestions,
    updateQuestionStatus,
    generateQuestionsWithAI
};