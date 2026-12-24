
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="dashboard-container student-dashboard">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2>EduTrack</h2>

                <nav>
                    <p className="active">Dashboard</p>

                    <p onClick={() => navigate("/student/materials")}>
                        Learning Materials
                    </p>

                    <p onClick={() => navigate("/student/assessments")}>
                        My Assessments
                    </p>

                    <p onClick={() => navigate("/student/analytics")}>
                        Performance Analytics
                    </p>
                </nav>

                <button onClick={logout}>Logout</button>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Student Dashboard</h1>
                        <p>Welcome back! Continue your learning journey.</p>
                    </div>

                    <span>Student</span>
                </header>

                {/* Welcome Section */}
                <section className="dashboard-welcome">
                    <h2>Hello, {user?.name || "Student"}! 👋</h2>
                    <p>
                        Welcome to EduTrack. Learn, practice, and
                        track your academic progress.
                    </p>
                </section>

                {/* Dashboard Cards */}
                <section className="student-dashboard-cards">

                    <div
                        className="student-feature-card"
                        onClick={() => navigate("/student/materials")}
                    >
                        <div className="feature-icon">📚</div>
                        <h3>Learning Materials</h3>
                        <p>
                            Access course-wise notes, PDFs, videos,
                            and other learning resources.
                        </p>
                        <button>View Materials →</button>
                    </div>

                    <div
                        className="student-feature-card"
                        onClick={() => navigate("/student/assessments")}
                    >
                        <div className="feature-icon">📝</div>
                        <h3>My Assessments</h3>
                        <p>
                            View available assessments, take tests,
                            and check your results.
                        </p>
                        <button>View Assessments →</button>
                    </div>

                    <div
                        className="student-feature-card"
                        onClick={() => navigate("/student/analytics")}
                    >
                        <div className="feature-icon">📊</div>
                        <h3>Performance Analytics</h3>
                        <p>
                            Track your performance, understand
                            your strengths, and improve weak topics.
                        </p>
                        <button>View Analytics →</button>
                    </div>

                </section>

                {/* Learning Message */}
                <section className="courses-section student-message">
                    <h2>Keep Learning!</h2>
                    <p>
                        Every assessment is an opportunity to improve.
                        Stay consistent and achieve your learning goals.
                    </p>
                </section>

            </main>
        </div>
    );
};

export default StudentDashboard;
