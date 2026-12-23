
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createTestUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const testUsers = [
            {
                name: "EduTrack Admin",
                email: process.env.TEST_ADMIN_EMAIL,
                password: process.env.TEST_ADMIN_PASSWORD,
                role: "admin"
            },
            {
                name: "EduTrack Instructor",
                email: process.env.TEST_INSTRUCTOR_EMAIL,
                password: process.env.TEST_INSTRUCTOR_PASSWORD,
                role: "instructor"
            }
        ];

        for (const userData of testUsers) {
            const existingUser = await User.findOne({
                email: userData.email
            });

            if (existingUser) {
                console.log(`${userData.role} already exists`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(
                userData.password,
                10
            );

            await User.create({
                ...userData,
                password: hashedPassword
            });

            console.log(`${userData.role} created successfully`);
        }

    } catch (error) {
        console.error("Error creating test users:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createTestUsers();
