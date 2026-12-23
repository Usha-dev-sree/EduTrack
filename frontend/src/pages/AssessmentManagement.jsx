
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const AssessmentManagement = () => {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [questions, setQuestions] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [assessmentData, setAssessmentData] = useState({
        title: "",
        description: "",
        duration: 10,
        totalMarks: 10,
        selectedQuestions: []
    });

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
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    useEffect(() => {
        if (!selectedCourse) return;

        const fetchQuestions = async () => {
            try {
                const response = await API.get(
                    `/questions/course/${selectedCourse}`
                );

                const approvedQuestions = (
                    response.data.questions || []
                ).filter((question) => question.status === "approved");

                setQuestions(approvedQuestions);
                setAssessmentData((previous) => ({
                    ...previous,
                    selectedQuestions: []
                }));
            } catch {
                setError("Unable to load approved questions.");
            }
        };
        

        fetchQuestions();
    }, [selectedCourse]);

    const handleQuestionSelection = (questionId) => {
        
        setAssessmentData((previous) => {
            const selected = previous.selectedQuestions;

            return {
                ...previous,
                selectedQuestions: selected.includes(questionId)
                    ? selected.filter((id) => id !== questionId)
                    : [...selected, questionId]
            };
        });
    };
    useEffect(() => {
    const fetchAssessments = async () => {
        try {
            const response = await API.get("/assessments/instructor");
            setAssessments(response.data.assessments || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load assessments."
            );
        }
    };

    fetchAssessments();
}, []);
    const handleCreateAssessment = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (assessmentData.selectedQuestions.length === 0) {
            setError("Please select at least one approved question.");
            return;
        }

        try {
            const response = await API.post("/assessments", {
                title: assessmentData.title,
                description: assessmentData.description,
                courseId: selectedCourse,
                duration: Number(assessmentData.duration),
                totalMarks: Number(assessmentData.totalMarks),
                questionIds: assessmentData.selectedQuestions
            });

            setMessage(
                response.data.message || "Assessment created successfully!"
            );
            const listResponse = await API.get("/assessments/instructor");
setAssessments(listResponse.data.assessments || []);

            setAssessmentData({
                title: "",
                description: "",
                duration: 10,
                totalMarks: 10,
                selectedQuestions: []
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create assessment."
            );
        }
    };

    const handlePublishAssessment = async (assessmentId) => {
        setMessage("");
        setError("");

        try {
            const response = await API.patch(
                `/assessments/${assessmentId}/publish`
            );

            setMessage(
                response.data.message || "Assessment published successfully!"
            );

            setAssessments((previous) =>
                previous.map((assessment) =>
                    assessment._id === assessmentId
                        ? { ...assessment, isPublished: true }
                        : assessment
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to publish assessment."
            );
        }
    };
    
const handleReleaseResults = async (assessmentId) => {
    setMessage("");
    setError("");

    try {
        const response = await API.patch(
            `/assessments/${assessmentId}/release-results`
        );

        setMessage(
            response.data.message || "Results released successfully!"
        );
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to release results."
        );
    }
};

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>Assessment Management</h1>
                    <p>Welcome, {user.name}!</p>
                </div>
                <span>Instructor</span>
            </header>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="courses-section">
                <h2>Select Course</h2>

                {loading ? (
                    <p>Loading courses...</p>
                ) : (
                    <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                    >
                        <option value="">Select a course</option>
                        {courses.map((course) => (
                            <option key={course._id} value={course._id}>
                                {course.title}
                            </option>
                        ))}
                    </select>
                )}
            </section>

            {selectedCourse && (
                <section className="courses-section">
                    <h2>Create New Assessment</h2>

                    <form
                        className="course-form"
                        onSubmit={handleCreateAssessment}
                    >
                        <input
                            type="text"
                            placeholder="Assessment Title"
                            value={assessmentData.title}
                            onChange={(e) =>
                                setAssessmentData({
                                    ...assessmentData,
                                    title: e.target.value
                                })
                            }
                            required
                        />

                        <textarea
                            placeholder="Assessment Description"
                            value={assessmentData.description}
                            onChange={(e) =>
                                setAssessmentData({
                                    ...assessmentData,
                                    description: e.target.value
                                })
                            }
                        />

                        <label>Duration (minutes)</label>
                        <input
                            type="number"
                            min="1"
                            value={assessmentData.duration}
                            onChange={(e) =>
                                setAssessmentData({
                                    ...assessmentData,
                                    duration: e.target.value
                                })
                            }
                            required
                        />

                        <label>Total Marks</label>
                        <input
                            type="number"
                            min="1"
                            value={assessmentData.totalMarks}
                            onChange={(e) =>
                                setAssessmentData({
                                    ...assessmentData,
                                    totalMarks: e.target.value
                                })
                            }
                            required
                        />

                        <h3>Select Approved Questions</h3>

                        {questions.length === 0 ? (
                            <p>No approved questions available.</p>
                        ) : (
                            questions.map((question) => (
                                <label key={question._id}>
                                    <input
                                        type="checkbox"
                                        checked={assessmentData.selectedQuestions.includes(
                                            question._id
                                        )}
                                        onChange={() =>
                                            handleQuestionSelection(
                                                question._id
                                            )
                                        }
                                    />
                                    {question.questionText}
                                </label>
                            ))
                        )}

                        <button
                            type="submit"
                            disabled={questions.length === 0}
                        >
                            Create Assessment
                        </button>
                    </form>
                </section>
            )}

            <section className="courses-section">
                <h2>Created Assessments</h2>

                {assessments.length === 0 ? (
                    <p>No assessments loaded yet.</p>
                ) : (
                    assessments.map((assessment) => (
                        <div className="course-card" key={assessment._id}>
                            <h3>{assessment.title}</h3>
                            <p>Status: {assessment.isPublished ? "Published" : "Draft"}</p>

                            {!assessment.isPublished && (
                                <button
                                    onClick={() =>
                                        handlePublishAssessment(assessment._id)
                                    }
                                >
                                    Publish
                                </button>
                            )}
                            {assessment.isPublished && (
                                <button
                                    onClick={() =>
                                        handleReleaseResults(assessment._id)
                                    }
                                >
                                    Release Results
                                </button>
                            )}
                        </div>
                    ))
                )}
            </section>
        </div>
    );
};

export default AssessmentManagement;
