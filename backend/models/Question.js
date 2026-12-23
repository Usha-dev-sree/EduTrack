
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },

        topic: {
            type: String,
            required: true,
            trim: true
        },

        questionText: {
            type: String,
            required: true
        },

        options: {
            type: [String],
            required: true,
            validate: {
                validator: function (options) {
                    return options.length === 4;
                },
                message: "A question must have exactly 4 options"
            }
        },

        correctAnswer: {
            type: Number,
            required: true,
            min: 0,
            max: 3
        },

        explanation: {
            type: String,
            default: ""
        },

        source: {
            type: String,
            enum: ["manual", "AI"],
            default: "manual"
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Question = mongoose.model("Question", questionSchema);

module.exports = Question;
