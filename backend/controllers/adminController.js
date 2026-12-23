
const User = require("../models/User");
const Course = require("../models/Course");
const Assessment = require("../models/Assessment");

// Get platform statistics
const getAdminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: "student" });
        const totalInstructors = await User.countDocuments({ role: "instructor" });
        const totalCourses = await Course.countDocuments();
        const totalAssessments = await Assessment.countDocuments();

        res.status(200).json({
            success: true,
            statistics: {
                totalUsers,
                totalStudents,
                totalInstructors,
                totalCourses,
                totalAssessments
            }
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch admin dashboard statistics"
        });
    }
};

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get users error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch users"
        });
    }
};
// Update user role
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const { userId } = req.params;

        const allowedRoles = ["instructor", "student"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Only student and instructor roles are allowed."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin role cannot be changed"
            });
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Update user role error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update user role"
        });
    }
};
module.exports = {
    getAdminDashboard,
    getAllUsers,
    updateUserRole
};