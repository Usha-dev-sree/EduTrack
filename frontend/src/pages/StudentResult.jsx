
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const StudentResult = () => {
    const { assessmentId } = useParams();
    const navigate = useNavigate();

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const response = await API.get(
                    `/assessments/${assessmentId}/result`
                );

                setResult(response.data.result);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load result."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResult();
    }, [assessmentId]);

    if (loading) {
        return <div className="dashboard-main">
            <p>Loading result...</p>
        </div>;
    }

    if (error) {
        return (
            <div className="dashboard-main">
                <h2>Result Not Available</h2>
                <p className="error-message">{error}</p>
                <button onClick={() => navigate("/student/assessments")}>
                    Back to Assessments
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>Assessment Result</h1>
                    <p>{result.assessmentTitle}</p>
                </div>
                <span>Student</span>
            </header>

            <section className="courses-section">
                <h2>Your Performance</h2>

                <div className="course-card">
                    <h3>Score</h3>
                    <h1>{result.score} / {result.totalMarks}</h1>

                    <h3>Percentage</h3>
                    <h1>{result.percentage}%</h1>

                    <h3>Result Status</h3>
                    <p>{result.status}</p>

                    <h3>Submitted At</h3>
                    <p>
                        {new Date(result.submittedAt).toLocaleString()}
                    </p>
                </div>

                <button
                    onClick={() => navigate("/student/assessments")}
                >
                    Back to Assessments
                </button>
            </section>
        </div>
    );
};

export default StudentResult;
