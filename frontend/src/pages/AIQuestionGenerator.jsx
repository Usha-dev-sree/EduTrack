
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const AIQuestionGenerator = () => {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [topic, setTopic] = useState("");
    const [count, setCount] = useState(5);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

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
                setError("Unable to load courses.");
            }
        };

        fetchCourses();
    }, []);

    const handleGenerate = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");
        setQuestions([]);

        try {
            const response = await API.post("/questions/generate-ai", {
                courseId: selectedCourse,
                topic,
                count: Number(count)
            });

            setQuestions(response.data.questions || []);
            setMessage(response.data.message);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate questions."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>AI Question Generator</h1>
                    <p>Welcome, {user.name}!</p>
                </div>
                <span>Instructor</span>
            </header>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="courses-section">
                <h2>Generate Questions with AI</h2>

                <form className="course-form" onSubmit={handleGenerate}>
                    <label>Select Course</label>

                    <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        required
                    >
                        <option value="">Select a course</option>
                        {courses.map((course) => (
                            <option key={course._id} value={course._id}>
                                {course.title}
                            </option>
                        ))}
                    </select>

                    <label>Topic</label>
                    <input
                        type="text"
                        placeholder="Example: Python Basics"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required
                    />

                    <label>Number of Questions (1–10)</label>
                    <input
                        type="number"
                        min="1"
                        max="10"
                        value={count}
                        onChange={(e) => setCount(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading || !selectedCourse}>
                        {loading ? "Generating..." : "Generate Questions"}
                    </button>
                </form>
            </section>

            {questions.length > 0 && (
                <section className="courses-section">
                    <h2>Generated Questions</h2>

                    {questions.map((question, index) => (
                        <div className="course-card" key={question._id}>
                            <h3>{index + 1}. {question.questionText}</h3>

                            {question.options.map((option, optionIndex) => (
                                <p key={optionIndex}>
                                    {optionIndex + 1}. {option}
                                </p>
                            ))}

                            <p><strong>Topic:</strong> {question.topic}</p>
                            <p><strong>Source:</strong> {question.source}</p>
                            <p><strong>Status:</strong> {question.status}</p>
                            <p>
                                <strong>Explanation:</strong>{" "}
                                {question.explanation}
                            </p>
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
};

export default AIQuestionGenerator;
