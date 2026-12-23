
const Course = require("../models/Course");

// 1. CREATE COURSE (Instructor only)
const createCourse = async (req, res) => {
    try {
        console.log("Received request body:", req.body);
        const { title, description, category, level } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, description and category"
            });
        }

        const course = await Course.create({
            title,
            description,
            category,
            level,
            instructor: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            course
        });

   } catch (error) {
    console.error("Course creation error:", error);

    res.status(500).json({
        success: false,
        message: "Unable to create course",
        error: error.message
    });
}
};

// 2. GET ALL ACTIVE COURSES
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isActive: true })
            .populate("instructor", "name email");

        res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch courses"
        });
    }
};

// 3. ENROLL STUDENT IN COURSE
const enrollCourse = async (req, res) => {
    try {
        const course = await Course.findOne({
            _id: req.params.courseId,
            isActive: true
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const studentId = req.user.id;

        // Prevent duplicate enrollment
        if (course.enrolledStudents.some(
            id => id.toString() === studentId
        )) {
            return res.status(409).json({
                success: false,
                message: "Already enrolled in this course"
            });
        }

        course.enrolledStudents.push(studentId);
        await course.save();

        res.status(200).json({
            success: true,
            message: "Enrolled successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to enroll in course"
        });
    }
};

module.exports = {
    createCourse,
    getAllCourses,
    enrollCourse
};

