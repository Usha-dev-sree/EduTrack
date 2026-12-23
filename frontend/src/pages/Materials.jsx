
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const Materials = () => {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [materials, setMaterials] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [materialData, setMaterialData] = useState({
        title: "",
        description: "",
        type: "PDF",
        resourceUrl: ""
    });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await API.get("/courses");
                setCourses(response.data.courses);
          } catch {
              setError("Unable to load courses");
          } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    const fetchMaterials = async (courseId) => {
        if (!courseId) return;

        try {
            const response = await API.get(`/materials/${courseId}`);
            setMaterials(response.data.materials || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load learning materials"
            );
            setMaterials([]);
        }
    };

    const handleCourseChange = (courseId) => {
        setSelectedCourse(courseId);
        setMessage("");
        setError("");
        setMaterials([]);
        fetchMaterials(courseId);
    };

    const handleAddMaterial = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            await API.post("/materials", {
                ...materialData,
                courseId: selectedCourse
            });

            setMessage("Learning material added successfully!");

            setMaterialData({
                title: "",
                description: "",
                type: "PDF",
                resourceUrl: ""
            });

            fetchMaterials(selectedCourse);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add learning material"
            );
        }
    };

    if (loading) {
        return <p>Loading courses...</p>;
    }

    return (
        <div className="materials-page">

            <header className="dashboard-header">
                <div>
                    <h1>Learning Materials</h1>
                    <p>Welcome, {user.name}</p>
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

                <select
                    value={selectedCourse}
                    onChange={(e) => handleCourseChange(e.target.value)}
                >
                    <option value="">Choose a course</option>

                    {courses.map((course) => (
                        <option key={course._id} value={course._id}>
                            {course.title}
                        </option>
                    ))}
                </select>

            </section>

            {selectedCourse && (
                <>
                    <section className="courses-section material-form-section">

                        <h2>Add Learning Material</h2>

                        <form
                            className="course-form"
                            onSubmit={handleAddMaterial}
                        >

                            <input
                                type="text"
                                placeholder="Material Title"
                                value={materialData.title}
                                onChange={(e) =>
                                    setMaterialData({
                                        ...materialData,
                                        title: e.target.value
                                    })
                                }
                                required
                            />

                            <textarea
                                placeholder="Material Description"
                                value={materialData.description}
                                onChange={(e) =>
                                    setMaterialData({
                                        ...materialData,
                                        description: e.target.value
                                    })
                                }
                                required
                            />

                            <select
                                value={materialData.type}
                                onChange={(e) =>
                                    setMaterialData({
                                        ...materialData,
                                        type: e.target.value
                                    })
                                }
                            >
                                <option value="PDF">PDF</option>
                                <option value="Video">Video</option>
                                <option value="Link">Link</option>
                                <option value="Document">Document</option>
                            </select>

                            <input
                                type="url"
                                placeholder="Resource URL"
                                value={materialData.resourceUrl}
                                onChange={(e) =>
                                    setMaterialData({
                                        ...materialData,
                                        resourceUrl: e.target.value
                                    })
                                }
                                required
                            />

                            <button type="submit">
                                Add Material
                            </button>

                        </form>

                    </section>

                    <section className="courses-section">

                        <h2>Available Materials</h2>

                        {materials.length === 0 ? (
                            <p>No materials available for this course.</p>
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
                                            {material.uploadedBy?.name || "Instructor"}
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
                </>
            )}

        </div>
    );
};

export default Materials;
