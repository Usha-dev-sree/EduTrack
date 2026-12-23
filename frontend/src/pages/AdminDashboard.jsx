
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";

const AdminDashboard = () => {
    const [statistics, setStatistics] = useState(null);
    const { logout } = useAuth();
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [dashboardResponse, usersResponse] =
                    await Promise.all([
                        API.get("/admin/dashboard"),
                        API.get("/admin/users")
                    ]);

                setStatistics(dashboardResponse.data.statistics);
                setUsers(usersResponse.data.users || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load admin dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, []);
    const handleRoleChange = async (userId, newRole) => {
    try {
        const response = await API.patch(
            `/admin/users/${userId}/role`,
            { role: newRole }
        );

        setUsers((currentUsers) =>
            currentUsers.map((user) =>
                user._id === userId
                    ? { ...user, role: response.data.user.role }
                    : user
            )
        );

        alert("User role updated successfully!");
    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Unable to update user role."
        );
    }
};
        const filteredUsers = users.filter((user) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search);

        const matchesRole =
            selectedRole === "all" || user.role === selectedRole;

        return matchesSearch && matchesRole;
    });
    if (loading) {
        return (
            <div className="dashboard-main">
                <p>Loading admin dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-main">
                <p className="error-message">{error}</p>
            </div>
        );
    }

    return (
        <div className="dashboard-main">
        <header className="dashboard-header">
            <div>
                <h1>Admin Dashboard</h1>
                <p>Welcome to EduTrack Administration.</p>
            </div>

            <div>
                <span>Admin</span>
                <button onClick={logout}>Logout</button>
            </div>
        </header>
            <section className="courses-section">
                <h2>Platform Statistics</h2>

                <div className="course-card">
                    <h3>Total Users</h3>
                    <h1>{statistics.totalUsers}</h1>
                </div>

                <div className="course-card">
                    <h3>Total Students</h3>
                    <h1>{statistics.totalStudents}</h1>
                </div>

                <div className="course-card">
                    <h3>Total Instructors</h3>
                    <h1>{statistics.totalInstructors}</h1>
                </div>

                <div className="course-card">
                    <h3>Total Courses</h3>
                    <h1>{statistics.totalCourses}</h1>
                </div>

                <div className="course-card">
                    <h3>Total Assessments</h3>
                    <h1>{statistics.totalAssessments}</h1>
                </div>
            </section>

            <section className="courses-section">
                <h2>Registered Users</h2>

                <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                        >
                            <option value="all">All Roles</option>
                            <option value="admin">Admin</option>
                            <option value="instructor">Instructor</option>
                            <option value="student">Student</option>
                        </select>
               {filteredUsers.length === 0 ? (
                    <p>No matching users found.</p>
                ) : (
                    filteredUsers.map((user) => (
    <div className="course-card" key={user._id}>
        <h3>{user.name}</h3>
        <p>Email: {user.email}</p>
        <p>Current Role: {user.role}</p>

        {user.role !== "admin" && (
            <select
                value={user.role}
                onChange={(e) =>
                    handleRoleChange(user._id, e.target.value)
                }
            >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
            </select>
        )}
    </div>
))
                )}
            </section>
        </div>
    );
};

export default AdminDashboard;
