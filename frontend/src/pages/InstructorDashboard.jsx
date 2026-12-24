
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const InstructorDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [assessmentCount, setAssessmentCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [courseMessage, setCourseMessage] = useState("");

    const [showCourseForm, setShowCourseForm] = useState(false);

    const [courseData, setCourseData] = useState({
        title: "",
        description: "",
        category: "",
        level: "Beginner"
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const results = await Promise.allSettled([
                    API.get("/courses"),
                    API.get("/assessments/instructor")
                ]);

                if (results[0].status === "fulfilled") {
                    const allCourses =
                        results[0].value.data.courses || [];

                    const instructorCourses = allCourses.filter(
                        (course) => {
                            const instructorId =
                                typeof course.createdBy === "object"
                                    ? course.createdBy?._id
                                    : course.createdBy;

                            return !instructorId ||
                                instructorId === user?._id;
                        }
                    );

                    setCourses(instructorCourses);
                } else {
                    setError(
                        results[0].reason.response?.data?.message ||
                        "Unable to load courses."
                    );
                }

                if (results[1].status === "fulfilled") {
                    const assessments =
                        results[1].value.data.assessments || [];

                    setAssessmentCount(assessments.length);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user?._id]);

    const totalStudents = new Set(
        courses.flatMap((course) =>
            (course.enrolledStudents || []).map((student) =>
                typeof student === "object"
                    ? student._id
                    : student
            )
        )
    ).size;

    const handleCreateCourse = async (e) => {
        e.preventDefault();

        setCreating(true);
        setCourseMessage("");
        setError("");

        try {
            const response = await API.post(
                "/courses",
                courseData
            );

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
            setError(
                err.response?.data?.message ||
                "Unable to create course."
            );
        } finally {
            setCreating(false);
        }
    };

    const resetCourseForm = () => {
        setCourseData({
            title: "",
            description: "",
            category: "",
            level: "Beginner"
        });

        setShowCourseForm(false);
        setCourseMessage("");
    };

    return (
        <div className="dashboard-container instructor-dashboard">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2>EduTrack</h2>

                <nav>
                    <p
                        className="active"
                        onClick={() => navigate("/instructor")}
                    >
                        Dashboard
                    </p>

                    <p
                        onClick={() =>
                            document.getElementById("my-courses")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        My Courses
                    </p>

                    <p onClick={() =>
                        navigate("/instructor/materials")
                    }>
                        Learning Materials
                    </p>

                    <p onClick={() =>
                        navigate("/instructor/questions")
                    }>
                        Question Bank
                    </p>

                    <p onClick={() =>
                        navigate("/instructor/ai-generator")
                    }>
                        AI Question Generator
                    </p>

                    <p onClick={() =>
                        navigate("/instructor/assessments")
                    }>
                        Assessment Management
                    </p>
                </nav>

                <button onClick={logout}>Logout</button>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Instructor Dashboard</h1>
                        <p>
                            Welcome back, {user?.name || "Instructor"}!
                        </p>
                    </div>

                    <span>Instructor</span>
                </header>

                {/* Welcome Section */}
                <section className="dashboard-welcome">
                    <h2>Teaching Overview</h2>
                    <p>
                        Manage your courses, learning resources,
                        questions, and student assessments in one place.
                    </p>
                </section>

                {/* Dashboard Statistics */}
                <section className="dashboard-stats">

                    <div className="stat-card">
                        <h3>{courses.length}</h3>
                        <p>Total Courses</p>
                    </div>

                    <div className="stat-card">
                        <h3>{assessmentCount}</h3>
                        <p>Total Assessments</p>
                    </div>

                    <div className="stat-card">
                        <h3>{totalStudents}</h3>
                        <p>Enrolled Students</p>
                    </div>

                    <div className="stat-card">
                        <h3>AI</h3>
                        <p>Question Generator</p>
                    </div>

                </section>

                {/* Quick Actions */}
                <section className="instructor-quick-actions">
                    <h2>Quick Actions</h2>

                    <div className="instructor-action-grid">

                        <button
                            onClick={() =>
                                navigate("/instructor/materials")
                            }
                        >
                            📚 Manage Materials
                        </button>

                        <button
                            onClick={() =>
                                navigate("/instructor/questions")
                            }
                        >
                            ❓ Manage Questions
                        </button>

                        <button
                            onClick={() =>
                                navigate("/instructor/ai-generator")
                            }
                        >
                            ✨ Generate AI Questions
                        </button>

                        <button
                            onClick={() =>
                                navigate("/instructor/assessments")
                            }
                        >
                            📝 Manage Assessments
                        </button>

                    </div>
                </section>

                {/* Course Management */}
                <section
                    className="courses-section"
                    id="my-courses"
                >

                    <div className="courses-heading">
                        <div>
                            <h2>My Courses</h2>
                            <p>
                                Create and manage your learning courses.
                            </p>
                        </div>

                        <button
                            className="create-course-btn"
                            onClick={() => {
                                setShowCourseForm(!showCourseForm);
                                setCourseMessage("");
                                setError("");
                            }}
                        >
                            {showCourseForm
                                ? "Cancel"
                                : "+ Create Course"}
                        </button>
                    </div>

                    {courseMessage && (
                        <p className="success-message">
                            {courseMessage}
                        </p>
                    )}

                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                    {/* Create Course Form */}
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
                                <option value="Beginner">
                                    Beginner
                                </option>
                                <option value="Intermediate">
                                    Intermediate
                                </option>
                                <option value="Advanced">
                                    Advanced
                                </option>
                            </select>

                            <div className="course-form-actions">
                                <button
                                    type="submit"
                                    disabled={creating}
                                >
                                    {creating
                                        ? "Creating..."
                                        : "Save Course"}
                                </button>

                                <button
                                    type="button"
                                    onClick={resetCourseForm}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Course List */}
                    {loading ? (
                        <p>Loading courses...</p>
                    ) : courses.length === 0 ? (
                        <div className="instructor-empty-state">
                            <h3>No courses created yet</h3>
                            <p>
                                Create your first course to start
                                managing learning resources and assessments.
                            </p>
                        </div>
                    ) : (
                        <div className="course-grid">
                            {courses.map((course) => (
                                <div
                                    className="course-card"
                                    key={course._id}
                                >
                                    <h3>{course.title}</h3>

                                    <p>{course.description}</p>

                                    <span>
                                        {course.category}
                                    </span>

                                    <p>
                                        Level: {course.level}
                                    </p>

                                    <button
                                        onClick={() =>
                                            navigate("/instructor/materials")
                                        }
                                    >
                                        Manage Materials →
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                </section>

            </main>
        </div>
    );
};

export default InstructorDashboard;
