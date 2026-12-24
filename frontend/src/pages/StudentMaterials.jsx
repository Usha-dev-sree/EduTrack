
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const StudentMaterials = () => {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEnrolledCourses = async () => {
            try {
                const response = await API.get("/courses");

                const allCourses = response.data.courses || [];

                const enrolledCourses = allCourses.filter((course) =>
                    course.enrolledStudents?.some((student) => {
                        const studentId =
                            typeof student === "string"
                                ? student
                                : student._id;

                        return studentId === user?._id;
                    })
                );

                setCourses(enrolledCourses);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load enrolled courses"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEnrolledCourses();
    }, [user?._id]);

    const handleCourseChange = async (courseId) => {
        setSelectedCourse(courseId);
        setMaterials([]);
        setError("");

        if (!courseId) return;

        try {
            const response = await API.get(`/materials/${courseId}`);
            setMaterials(response.data.materials || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load learning materials"
            );
        }
    };

    if (loading) {
        return <p>Loading learning materials...</p>;
    }

    return (
        <div className="materials-page">

            <header className="dashboard-header">
                <div>
                    <h1>Learning Materials</h1>
                    <p>Welcome, {user?.name}</p>
                </div>
                <span>Student</span>
            </header>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <section className="courses-section">
                <h2>My Enrolled Courses</h2>

                {courses.length === 0 ? (
                    <p>
                        You are not enrolled in any courses yet.
                    </p>
                ) : (
                    <select
                        value={selectedCourse}
                        onChange={(e) =>
                            handleCourseChange(e.target.value)
                        }
                    >
                        <option value="">Choose a course</option>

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
                <section className="courses-section">
                    <h2>Available Learning Materials</h2>

                    {materials.length === 0 ? (
                        <p>
                            No learning materials available for this course.
                        </p>
                    ) : (
                        <div className="course-grid">
                            {materials.map((material) => (
                                <div
                                    className="course-card"
                                    key={material._id}
                                >
                                    <h3>{material.title}</h3>

                                    <p>{material.description}</p>

                                    <span>{material.type}</span>

                                    <p>
                                        Uploaded by:{" "}
                                        {material.uploadedBy?.name ||
                                            "Instructor"}
                                    </p>

                                    <a
                                        href={material.resourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open Material
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

        </div>
    );
};

export default StudentMaterials;
