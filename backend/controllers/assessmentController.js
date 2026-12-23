
const Assessment = require("../models/Assessment");
const Course = require("../models/Course");
const Question = require("../models/Question");
const Submission = require("../models/Submission");
// Create an assessment
const createAssessment = async (req, res) => {
    try {
        const {
            title,
            description,
            courseId,
            questionIds,
            duration
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !description ||
            !courseId ||
            !questionIds ||
            !Array.isArray(questionIds) ||
            questionIds.length === 0 ||
            !duration
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required assessment details"
            });
        }

        if (!Number.isInteger(duration) || duration < 1) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive number of minutes"
            });
        }

        // Check course
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        // Only the course instructor can create assessments
        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot create an assessment for this course"
            });
        }

        // Check approved questions
        const questions = await Question.find({
            _id: { $in: questionIds },
            course: courseId,
            status: "approved"
        });

        if (questions.length !== questionIds.length) {
            return res.status(400).json({
                success: false,
                message: "Some questions are invalid or not approved"
            });
        }

        // One mark per question
        const totalMarks = questions.length;

        const assessment = await Assessment.create({
            title,
            description,
            course: courseId,
            questions: questionIds,
            duration,
            totalMarks,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Assessment created successfully",
            assessment
        });

    } catch (error) {
        console.error("Assessment creation error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create assessment"
        });
    }
};

const publishAssessment = async (req, res) => {
    try {
        const assessment = await Assessment.findById(
            req.params.assessmentId
        );

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Assessment not found"
            });
        }

        const course = await Course.findById(assessment.course);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot publish this assessment"
            });
        }

        assessment.isPublished = true;
        await assessment.save();

        res.status(200).json({
            success: true,
            message: "Assessment published successfully",
            assessment
        });

    } catch (error) {
        console.error("Publish assessment error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to publish assessment"
        });
    }
};

const getStudentAssessments = async (req, res) => {
    try {
        // Find courses in which the student is enrolled
        const courses = await Course.find({
            enrolledStudents: req.user.id,
            isActive: true
        }).select("_id");

        const courseIds = courses.map(course => course._id);

        // Find published assessments for those courses
        const assessments = await Assessment.find({
            course: { $in: courseIds },
            isPublished: true
        })
            .select("-questions")
            .populate("course", "title category");

        res.status(200).json({
            success: true,
            count: assessments.length,
            assessments
        });

    } catch (error) {
        console.error("Student assessments error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch assessments"
        });
    }
};

const getInstructorAssessments = async (req, res) => {
    try {
        // Find courses created by this instructor
        const courses = await Course.find({
            instructor: req.user.id
        }).select("_id");

        const courseIds = courses.map(course => course._id);

        // Find assessments belonging to those courses
        const assessments = await Assessment.find({
            course: { $in: courseIds }
        })
            .populate("course", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: assessments.length,
            assessments
        });

    } catch (error) {
        console.error("Instructor assessments error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch instructor assessments"
        });
    }
};

const submitAssessment = async (req, res) => {
    try {
        const { assessmentId } = req.params;
        const { answers } = req.body;
        const studentId = req.user.id;

        // Check whether answers were provided
        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "Please provide answers as an array"
            });
        }

        // Find the student's submission
        const submission = await Submission.findOne({
            assessment: assessmentId,
            student: studentId
        });

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Assessment attempt not found"
            });
        }

        if (submission.submittedAt) {
            return res.status(409).json({
                success: false,
                message: "Assessment already submitted"
            });
        }

        if (new Date() > submission.expiresAt) {
            return res.status(400).json({
                success: false,
                message: "Assessment time has expired"
            });
        }

        // Find the assessment
        const assessment = await Assessment.findById(assessmentId);

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Assessment not found"
            });
        }

        // Get approved questions
        const questions = await Question.find({
            _id: { $in: assessment.questions },
            status: "approved"
        });

        const questionMap = new Map(
            questions.map(q => [q._id.toString(), q])
        );

        const answerMap = new Map();

        // Validate student answers
        for (const answer of answers) {
            const questionId = String(answer.question);

            if (
                !questionMap.has(questionId) ||
                answerMap.has(questionId) ||
                !Number.isInteger(answer.selectedOption) ||
                answer.selectedOption < 0 ||
                answer.selectedOption > 3
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate answer"
                });
            }

            answerMap.set(questionId, answer.selectedOption);
        }

        // Calculate marks
        let score = 0;

        const savedAnswers = assessment.questions.map(questionId => {
            const id = questionId.toString();
            const selectedOption = answerMap.get(id);

            if (
                selectedOption !== undefined &&
                questionMap.get(id).correctAnswer === selectedOption
            ) {
                score++;
            }

            return {
                question: questionId,
                ...(selectedOption !== undefined && { selectedOption })
            };
        });

        // Save submission and result
        submission.answers = savedAnswers;
        submission.score = score;
        submission.totalMarks = assessment.totalMarks;
        submission.percentage =
            (score / assessment.totalMarks) * 100;
        submission.submittedAt = new Date();

        await submission.save();

        res.status(200).json({
            success: true,
            message: "Assessment submitted successfully",
            submittedAt: submission.submittedAt,
            resultReleased: submission.resultReleased
        });

    } catch (error) {
        console.error("Submit assessment error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to submit assessment"
        });
    }
};
const releaseAssessmentResults = async (req, res) => {
    try {
        const { assessmentId } = req.params;

        // Find the assessment
        const assessment = await Assessment.findById(assessmentId);

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Assessment not found"
            });
        }

        // Check whether the instructor owns the course
        const course = await Course.findOne({
            _id: assessment.course,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to release these results"
            });
        }

        // Release results for submitted attempts
        const result = await Submission.updateMany(
            {
                assessment: assessmentId,
                submittedAt: { $ne: null }
            },
            {
                $set: { resultReleased: true }
            }
        );

        res.status(200).json({
            success: true,
            message: "Assessment results released successfully",
            releasedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("Release results error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to release assessment results"
        });
    }
};
const getStudentResult = async (req, res) => {
    try {
        const { assessmentId } = req.params;
        const studentId = req.user.id;

        // Find the student's submission
        const submission = await Submission.findOne({
            assessment: assessmentId,
            student: studentId
        }).populate("assessment", "title totalMarks");

        if (!submission || !submission.submittedAt) {
            return res.status(404).json({
                success: false,
                message: "Submitted assessment result not found"
            });
        }

        // Check whether instructor released the result
        if (!submission.resultReleased) {
            return res.status(403).json({
                success: false,
                message: "Your result has not been released yet"
            });
        }

        // Send result to student
        res.status(200).json({
            success: true,
            message: "Result fetched successfully",
            result: {
                assessmentTitle: submission.assessment.title,
                score: submission.score,
                totalMarks: submission.totalMarks,
                percentage: submission.percentage,
                submittedAt: submission.submittedAt,
                status: submission.percentage >= 50
                    ? "Passed"
                    : "Needs Improvement"
            }
        });

    } catch (error) {
        console.error("Get student result error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch result"
        });
    }
};
const getStudentAnalytics = async (req, res) => {
    try {
        const studentId = req.user.id;

        // Find all submitted and released assessments
        const submissions = await Submission.find({
            student: studentId,
            submittedAt: { $ne: null },
            resultReleased: true
        }).populate("answers.question");

        if (submissions.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No released assessment results available",
                topicAnalytics: [],
                recommendations: []
            });
        }

        // Store topic-wise performance
        const topicStats = {};

        submissions.forEach(submission => {
            submission.answers.forEach(answer => {
                const question = answer.question;

                if (!question) return;

                const topic = question.topic;

                if (!topicStats[topic]) {
                    topicStats[topic] = {
                        topic,
                        totalQuestions: 0,
                        attempted: 0,
                        correct: 0
                    };
                }

                topicStats[topic].totalQuestions++;

                if (answer.selectedOption !== undefined) {
                    topicStats[topic].attempted++;

                    if (
                        answer.selectedOption === question.correctAnswer
                    ) {
                        topicStats[topic].correct++;
                    }
                }
            });
        });

        // Calculate topic-wise percentages
        const topicAnalytics = Object.values(topicStats).map(item => {
            const percentage = item.attempted > 0
                ? (item.correct / item.attempted) * 100
                : 0;

            return {
                ...item,
                percentage: Number(percentage.toFixed(2))
            };
        });

        // Generate personalized recommendations
        const recommendations = topicAnalytics
            .filter(item => item.percentage < 50)
            .map(item => ({
                topic: item.topic,
                message: `Your performance in ${item.topic} is below 50%. Please revise this topic and practice more questions.`
            }));

        res.status(200).json({
            success: true,
            message: "Student analytics fetched successfully",
            totalAssessments: submissions.length,
            topicAnalytics,
            recommendations
        });

    } catch (error) {
        console.error("Student analytics error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch student analytics"
        });
    }
};
const startAssessment = async (req, res) => {
    try {
        const { assessmentId } = req.params;
        const studentId = req.user.id;

        // Find published assessment
        const assessment = await Assessment.findOne({
            _id: assessmentId,
            isPublished: true
        });

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Published assessment not found"
            });
        }

        // Verify student enrollment
        const course = await Course.findOne({
            _id: assessment.course,
            enrolledStudents: studentId,
            isActive: true
        });

        if (!course) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this course"
            });
        }

        // Check existing attempt
        let submission = await Submission.findOne({
            assessment: assessmentId,
            student: studentId
        });

        if (submission) {
            if (submission.submittedAt) {
                return res.status(409).json({
                    success: false,
                    message: "You have already submitted this assessment"
                });
            }

            if (new Date() > submission.expiresAt) {
                return res.status(409).json({
                    success: false,
                    message: "Your assessment time has expired"
                });
            }
        } else {
            const startedAt = new Date();
            const expiresAt = new Date(
                startedAt.getTime() + assessment.duration * 60 * 1000
            );

            submission = await Submission.create({
                assessment: assessmentId,
                student: studentId,
                startedAt,
                expiresAt,
                totalMarks: assessment.totalMarks
            });
        }

        // Return questions without correct answers
        const questions = await Question.find({
            _id: { $in: assessment.questions },
            status: "approved"
        }).select("topic questionText options");

        res.status(200).json({
            success: true,
            message: "Assessment started successfully",
            submissionId: submission._id,
            startedAt: submission.startedAt,
            expiresAt: submission.expiresAt,
            duration: assessment.duration,
            questions
        });

    } catch (error) {
        console.error("Start assessment error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to start assessment"
        });
    }
};
module.exports = {
    createAssessment,
    getInstructorAssessments,
    publishAssessment,
    getStudentAssessments,
    startAssessment,
    submitAssessment,
    releaseAssessmentResults,
    getStudentResult,
    getStudentAnalytics
};