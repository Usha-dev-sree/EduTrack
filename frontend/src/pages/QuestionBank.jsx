
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const QuestionBank = () => {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [questions, setQuestions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [questionData, setQuestionData] = useState({
        topic: "",
        questionText: "",
        options: ["", "", "", ""],
        correctAnswer: "0",
        explanation: ""
    });

    // Fetch instructor courses
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await API.get("/courses");
                const courseList = response.data.courses || [];

                setCourses(courseList);

                if (courseList.length > 0) {
                    setSelectedCourse(courseList[0]._id);
                }
               } catch {
                setError("Unable to load courses");
            }finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // Fetch questions whenever course changes
    useEffect(() => {
        if (!selectedCourse) return;

        const fetchQuestions = async () => {
            try {
                const response = await API.get(
                    `/questions/course/${selectedCourse}`
                );
                setQuestions(response.data.questions || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load questions"
                );
            }
        };

        fetchQuestions();
    }, [selectedCourse]);

    // Update question form
    const handleOptionChange = (index, value) => {
        const updatedOptions = [...questionData.options];
        updatedOptions[index] = value;

        setQuestionData({
            ...questionData,
            options: updatedOptions
        });
    };

    // Create manual question
    const handleCreateQuestion = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            await API.post("/questions", {
                ...questionData,
                courseId: selectedCourse,
                correctAnswer: Number(questionData.correctAnswer)
            });

            setMessage("Question added successfully!");

            setQuestionData({
                topic: "",
                questionText: "",
                options: ["", "", "", ""],
                correctAnswer: "0",
                explanation: ""
            });

            const response = await API.get(
                `/questions/course/${selectedCourse}`
            );

            setQuestions(response.data.questions || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create question"
            );
        }
    };

    // Approve or reject question
    const handleQuestionStatus = async (questionId, status) => {
        setMessage("");
        setError("");

        try {
            await API.patch(
                `/questions/${questionId}/status`,
                { status }
            );

            setMessage(`Question ${status} successfully!`);

            const response = await API.get(
                `/questions/course/${selectedCourse}`
            );

            setQuestions(response.data.questions || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update question"
            );
        }
    };

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>Question Bank</h1>
                    <p>Welcome, {user.name}!</p>
                </div>
                <span>Instructor</span>
            </header>

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <section className="courses-section">
                <h2>Select Course</h2>

                {loading ? (
                    <p>Loading courses...</p>
                ) : (
                    <select
                        value={selectedCourse}
                        onChange={(e) =>
                            setSelectedCourse(e.target.value)
                        }
                    >
                        <option value="">Select a course</option>

                        {courses.map((course) => (
                            <option
                                key={course._id}
                                value={course._id}
                            >
                                {course.title}
                            </option>
                        ))}
                    </select>
                )}
            </section>

            {selectedCourse && (
                <>
                    <section className="courses-section">
                        <h2>Add New Question</h2>

                        <form
                            className="course-form"
                            onSubmit={handleCreateQuestion}
                        >
                            <input
                                type="text"
                                placeholder="Topic"
                                value={questionData.topic}
                                onChange={(e) =>
                                    setQuestionData({
                                        ...questionData,
                                        topic: e.target.value
                                    })
                                }
                                required
                            />

                            <textarea
                                placeholder="Enter your question"
                                value={questionData.questionText}
                                onChange={(e) =>
                                    setQuestionData({
                                        ...questionData,
                                        questionText: e.target.value
                                    })
                                }
                                required
                            />

                            {questionData.options.map((option, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    placeholder={`Option ${index + 1}`}
                                    value={option}
                                    onChange={(e) =>
                                        handleOptionChange(
                                            index,
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            ))}

                            <label>Correct Answer</label>

                            <select
                                value={questionData.correctAnswer}
                                onChange={(e) =>
                                    setQuestionData({
                                        ...questionData,
                                        correctAnswer: e.target.value
                                    })
                                }
                            >
                                <option value="0">Option 1</option>
                                <option value="1">Option 2</option>
                                <option value="2">Option 3</option>
                                <option value="3">Option 4</option>
                            </select>

                            <textarea
                                placeholder="Explanation (optional)"
                                value={questionData.explanation}
                                onChange={(e) =>
                                    setQuestionData({
                                        ...questionData,
                                        explanation: e.target.value
                                    })
                                }
                            />

                            <button type="submit">
                                Add Question
                            </button>
                        </form>
                    </section>

                    <section className="courses-section">
                        <h2>Available Questions</h2>

                        {questions.length === 0 ? (
                            <p>No questions available for this course.</p>
                        ) : (
                            questions.map((question) => (
                                <div
                                    className="course-card"
                                    key={question._id}
                                >
                                    <h3>{question.questionText}</h3>

                                    <p>Topic: {question.topic}</p>

                                    {question.options.map((option, index) => (
                                        <p key={index}>
                                            {index + 1}. {option}
                                        </p>
                                    ))}

                                    <p>
                                        Source: {question.source}
                                    </p>

                                    <p>
                                        Status: {question.status}
                                    </p>

                                    {question.status === "pending" && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    handleQuestionStatus(
                                                        question._id,
                                                        "approved"
                                                    )
                                                }
                                            >
                                                Approve
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleQuestionStatus(
                                                        question._id,
                                                        "rejected"
                                                    )
                                                }
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            ))
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default QuestionBank;
