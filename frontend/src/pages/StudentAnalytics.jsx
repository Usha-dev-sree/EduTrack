
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Dashboard.css";

const StudentAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await API.get(
                    "/assessments/student/analytics"
                );

                setAnalytics(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load student analytics."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-main">
                <p>Loading performance analytics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-main">
                <h2>Analytics</h2>
                <p className="error-message">{error}</p>
            </div>
        );
    }

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <div>
                    <h1>My Performance Analytics</h1>
                    <p>Track your learning progress.</p>
                </div>
                <span>Student</span>
            </header>

            <section className="courses-section">
                <h2>Overall Performance</h2>

                <div className="course-card">
                    <h3>Completed Assessments</h3>
                    <h1>{analytics.totalAssessments || 0}</h1>
                </div>
            </section>

            <section className="courses-section">
                <h2>Topic-wise Performance</h2>

                {analytics.topicAnalytics.length === 0 ? (
                    <p>No released assessment data available yet.</p>
                ) : (
                    analytics.topicAnalytics.map((item) => (
                        <div className="course-card" key={item.topic}>
                            <h3>{item.topic}</h3>

                            <p>
                                Correct Answers: {item.correct}
                            </p>

                            <p>
                                Attempted: {item.attempted}
                            </p>

                            <p>
                                Total Questions: {item.totalQuestions}
                            </p>

                            <h3>{item.percentage}%</h3>

                            <progress
                                value={item.percentage}
                                max="100"
                            />
                        </div>
                    ))
                )}
            </section>

            <section className="courses-section">
                <h2>Personalized Recommendations</h2>

                {analytics.recommendations.length === 0 ? (
                    <p>
                        Great work! No weak topics identified.
                    </p>
                ) : (
                    analytics.recommendations.map((item) => (
                        <div className="course-card" key={item.topic}>
                            <h3>{item.topic}</h3>
                            <p>{item.message}</p>
                        </div>
                    ))
                )}
            </section>
        </div>
    );
};

export default StudentAnalytics;
