
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const StudentAssessments = () => {
    const [assessments, setAssessments] = useState([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAssessments = async () => {
            try {
                const response = await API.get("/assessments/student");
                setAssessments(response.data.assessments || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load assessments."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssessments();
    }, []);

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>My Assessments</h1>
                    <p>View your available assessments.</p>
                </div>
                <span>Student</span>
            </header>

            <section className="courses-section">
                <h2>Available Assessments</h2>

                {loading && <p>Loading assessments...</p>}

                {error && <p className="error-message">{error}</p>}

                {!loading && !error && assessments.length === 0 && (
                    <p>No published assessments available.</p>
                )}

                {!loading && assessments.map((assessment) => (
                    <div className="course-card" key={assessment._id}>
                        <h3>{assessment.title}</h3>
                        <p>{assessment.description}</p>
                        <p>
                            Duration: {assessment.duration} minutes
                        </p>
                        <p>
                            Total Marks: {assessment.totalMarks}
                        </p>
                        <p>
                            Course: {assessment.course?.title || "Course"}
                        </p>
                        <button
                            onClick={() =>
                                navigate(`/student/assessments/${assessment._id}/start`)
                            }
                        >
                            Start Test
                        </button>

                        <button
                            onClick={() =>
                                navigate(`/student/assessments/${assessment._id}/result`)
                            }
                        >
                            View Result
                        </button>

                    </div>
                ))}
            </section>
        </div>
    );
};

export default StudentAssessments;
