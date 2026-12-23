
const mongoose = require("mongoose");

// Define the structure of a user
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["admin", "instructor", "student"],
            default: "student"
        }
    },
    {
        timestamps: true
    }
);

// Create User model
const User = mongoose.model("User", userSchema);

module.exports = User;
