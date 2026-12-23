
const Material = require("../models/Material");
const Course = require("../models/Course");

// 1. ADD COURSE MATERIAL (Instructor only)
const addMaterial = async (req, res) => {
    try {
        const {
            title,
            description,
            type,
            resourceUrl,
            courseId
        } = req.body;

        if (!title || !description || !type || !resourceUrl || !courseId) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // Check whether the course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        // Only the course instructor can add materials
        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only add materials to your own courses"
            });
        }

        const material = await Material.create({
            title,
            description,
            type,
            resourceUrl,
            course: courseId,
            uploadedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Course material added successfully",
            material
        });

    } catch (error) {
        console.error("Add material error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add course material"
        });
    }
};

// 2. GET COURSE MATERIALS
const getCourseMaterials = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        // Students can view materials only if enrolled
        if (req.user.role === "student") {
            const isEnrolled = course.enrolledStudents.some(
                id => id.toString() === req.user.id
            );

            if (!isEnrolled) {
                return res.status(403).json({
                    success: false,
                    message: "Please enroll in this course first"
                });
            }
        }

        // Instructors can view only their own course materials
        if (
            req.user.role === "instructor" &&
            course.instructor.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this course"
            });
        }

        const materials = await Material.find({
            course: courseId
        }).populate("uploadedBy", "name email");

        res.status(200).json({
            success: true,
            count: materials.length,
            materials
        });

    } catch (error) {
        console.error("Get materials error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch course materials"
        });
    }
};

module.exports = {
    addMaterial,
    getCourseMaterials
};
