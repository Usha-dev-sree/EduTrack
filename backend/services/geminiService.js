const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateAIQuestions = async (topic, count = 5) => {
    try {
        const prompt = `
        Generate ${count} multiple-choice questions about ${topic}.

        Return ONLY valid JSON in this format:
        {
            "questions": [
                {
                    "questionText": "Question here",
                    "options": [
                        "Option A",
                        "Option B",
                        "Option C",
                        "Option D"
                    ],
                    "correctAnswer": 0,
                    "explanation": "Explanation here"
                }
            ]
        }

        Rules:
        - Each question must have exactly 4 options.
        - correctAnswer must be an index from 0 to 3.
        - Questions must be educational and accurate.
        - Do not include Markdown formatting.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });

        const result = JSON.parse(response.text);

        return result.questions;

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw new Error("Unable to generate AI questions");
    }
};

module.exports = { generateAIQuestions };