
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
const InstructorDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showCourseForm, setShowCourseForm] = useState(false);
    const [courseMessage, setCourseMessage] = useState("");

    const [courseData, setCourseData] = useState({
        title: "",
        description: "",
        category: "",
        level: "Beginner"
    });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await API.get("/courses");
                setCourses(response.data.courses);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load courses"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        setCourseMessage("");
        setError("");

        try {
            const response = await API.post("/courses", courseData);

            setCourses((previousCourses) => [
                ...previousCourses,
                response.data.course
            ]);

            setCourseMessage("Course created successfully!");

            setCourseData({
                title: "",
                description: "",
                category: "",
                level: "Beginner"
            });

            setShowCourseForm(false);

        } catch (err) {
            setCourseMessage(
                err.response?.data?.message ||
                "Unable to create course"
            );
        }
    };

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <h2>EduTrack</h2>

                <nav>
                    <p>Dashboard</p>
                    <p>My Courses</p>
                    <p onClick={() => navigate("/instructor/materials")}>
                        Learning Materials
                    </p>
                    <p
                        onClick={() => navigate("/instructor/questions")}
                        style={{ cursor: "pointer" }}
                    >
                        Question Bank
                    </p>

                    <p
                        onClick={() => navigate("/instructor/ai-generator")}
                        style={{ cursor: "pointer" }}
                    >
                        AI Question Generator
                    </p>
                    <p
                        onClick={() => navigate("/instructor/assessments")}
                        style={{ cursor: "pointer" }}
                    >
                        Assessment Management
                    </p>
                    <p>Student Analytics</p>
                </nav>

                <button onClick={logout}>Logout</button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Instructor Dashboard</h1>
                        <p>Welcome back, {user.name}!</p>
                    </div>
                    <span>Instructor</span>
                </header>

                <section className="dashboard-welcome">
                    <h2>Teaching Overview</h2>
                    <p>
                        Manage your courses, questions and
                        student assessments in one place.
                    </p>
                </section>

                <section className="dashboard-stats">
                    <div className="stat-card">
                        <h3>{courses.length}</h3>
                        <p>Total Courses</p>
                    </div>

                    <div className="stat-card">
                        <h3>0</h3>
                        <p>Assessments</p>
                    </div>

                    <div className="stat-card">
                        <h3>0</h3>
                        <p>Students</p>
                    </div>

                    <div className="stat-card">
                        <h3>AI</h3>
                        <p>Question Generator</p>
                    </div>
                </section>

                <section className="courses-section">

                    <div className="courses-heading">
                        <h2>My Courses</h2>

                        <button
                            className="create-course-btn"
                            onClick={() => {
                                setShowCourseForm(!showCourseForm);
                                setCourseMessage("");
                            }}
                        >
                            + Create Course
                        </button>
                    </div>

                    {courseMessage && (
                        <p className="success-message">
                            {courseMessage}
                        </p>
                    )}

                    {showCourseForm && (
                        <form
                            className="course-form"
                            onSubmit={handleCreateCourse}
                        >
                            <h3>Create New Course</h3>

                            <input
                                type="text"
                                placeholder="Course Title"
                                value={courseData.title}
                                onChange={(e) =>
                                    setCourseData({
                                        ...courseData,
                                        title: e.target.value
                                    })
                                }
                                required
                            />

                            <textarea
                                placeholder="Course Description"
                                value={courseData.description}
                                onChange={(e) =>
                                    setCourseData({
                                        ...courseData,
                                        description: e.target.value
                                    })
                                }
                                required
                            />

                            <input
                                type="text"
                                placeholder="Category"
                                value={courseData.category}
                                onChange={(e) =>
                                    setCourseData({
                                        ...courseData,
                                        category: e.target.value
                                    })
                                }
                                required
                            />

                            <select
                                value={courseData.level}
                                onChange={(e) =>
                                    setCourseData({
                                        ...courseData,
                                        level: e.target.value
                                    })
                                }
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>

                            <button type="submit">
                                Save Course
                            </button>
                        </form>
                    )}

                    {loading && <p>Loading courses...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && courses.length === 0 && (
                        <p>No courses available yet.</p>
                    )}

                    <div className="course-grid">
                        {courses.map((course) => (
                            <div className="course-card" key={course._id}>
                                <h3>{course.title}</h3>
                                <p>{course.description}</p>
                                <span>{course.category}</span>
                                <p>Level: {course.level}</p>
                            </div>
                        ))}
                    </div>

                </section>

            </main>
        </div>
    );
};

export default InstructorDashboard;
