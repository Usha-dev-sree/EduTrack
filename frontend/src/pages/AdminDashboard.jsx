
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    const [statistics, setStatistics] = useState(null);
    const [users, setUsers] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState("all");

    const [loading, setLoading] = useState(true);
    const [updatingUser, setUpdatingUser] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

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
        setError("");
        setMessage("");
        setUpdatingUser(userId);

        try {
            const response = await API.patch(
                `/admin/users/${userId}/role`,
                { role: newRole }
            );

            setUsers((currentUsers) =>
                currentUsers.map((item) =>
                    item._id === userId
                        ? {
                            ...item,
                            role: response.data.user.role
                        }
                        : item
                )
            );

            setMessage("User role updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update user role."
            );
        } finally {
            setUpdatingUser("");
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((item) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                (item.name || "").toLowerCase().includes(search) ||
                (item.email || "").toLowerCase().includes(search);

            const matchesRole =
                selectedRole === "all" ||
                item.role === selectedRole;

            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, selectedRole]);

    const statCards = [
        {
            title: "Total Users",
            value: statistics?.totalUsers ?? 0,
            icon: "👥",
            description: "Registered platform users"
        },
        {
            title: "Total Students",
            value: statistics?.totalStudents ?? 0,
            icon: "🎓",
            description: "Active student accounts"
        },
        {
            title: "Total Instructors",
            value: statistics?.totalInstructors ?? 0,
            icon: "👨‍🏫",
            description: "Registered instructors"
        },
        {
            title: "Total Courses",
            value: statistics?.totalCourses ?? 0,
            icon: "📚",
            description: "Courses on the platform"
        },
        {
            title: "Total Assessments",
            value: statistics?.totalAssessments ?? 0,
            icon: "📝",
            description: "Created assessments"
        }
    ];

    if (loading) {
        return (
            <div className="admin-loading">
                <p>Loading admin dashboard...</p>
            </div>
        );
    }

    if (error && !statistics) {
        return (
            <div className="admin-loading">
                <p className="error-message">{error}</p>
                <button onClick={logout}>Logout</button>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">

            {/* Sidebar */}
            <aside className="admin-sidebar">
                <h2>EduTrack</h2>

                <p className="admin-sidebar-label">ADMINISTRATION</p>

                <nav>
                    <a href="#overview" className="admin-nav-active">
                        <span>📊</span> Overview
                    </a>

                    <a href="#users">
                        <span>👥</span> User Management
                    </a>
                </nav>

                <div className="admin-sidebar-bottom">
                    <p>{user?.name || "Administrator"}</p>
                    <span>Administrator</span>
                    <button onClick={logout}>Logout</button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">

                <header className="admin-header">
                    <div>
                        <p className="admin-breadcrumb">
                            EduTrack / Administration
                        </p>
                        <h1>Admin Dashboard</h1>
                        <p>
                            Monitor platform activity and manage registered users.
                        </p>
                    </div>

                    <div className="admin-header-profile">
                        <span className="admin-profile-icon">A</span>
                        <div>
                            <strong>{user?.name || "Admin"}</strong>
                            <p>Administrator</p>
                        </div>
                    </div>
                </header>

                {error && (
                    <div className="admin-alert admin-alert-error">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="admin-alert admin-alert-success">
                        {message}
                    </div>
                )}

                {/* Statistics */}
                <section className="admin-section" id="overview">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Platform Overview</h2>
                            <p>Summary of your EduTrack platform.</p>
                        </div>
                    </div>

                    <div className="admin-stats-grid">
                        {statCards.map((card) => (
                            <div
                                className="admin-stat-card"
                                key={card.title}
                            >
                                <div className="admin-stat-top">
                                    <span>{card.title}</span>
                                    <span className="admin-stat-icon">
                                        {card.icon}
                                    </span>
                                </div>

                                <h3>{card.value}</h3>
                                <p>{card.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* User Management */}
                <section className="admin-section" id="users">
                    <div className="admin-section-heading">
                        <div>
                            <h2>User Management</h2>
                            <p>
                                Search users and manage their platform roles.
                            </p>
                        </div>

                        <span className="admin-user-count">
                            {filteredUsers.length} Users
                        </span>
                    </div>

                    {/* Search and Filters */}
                    <div className="admin-filters">
                        <input
                            type="search"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) =>
                                setSearchTerm(e.target.value)
                            }
                        />

                        <select
                            value={selectedRole}
                            onChange={(e) =>
                                setSelectedRole(e.target.value)
                            }
                        >
                            <option value="all">All Roles</option>
                            <option value="admin">Admin</option>
                            <option value="instructor">Instructor</option>
                            <option value="student">Student</option>
                        </select>
                    </div>

                    {/* Users Table */}
                    <div className="admin-table-container">
                        <table className="admin-users-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email Address</th>
                                    <th>Current Role</th>
                                    <th>Manage Role</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="admin-empty"
                                        >
                                            No matching users found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((item) => (
                                        <tr key={item._id}>
                                            <td>
                                                <div className="admin-user-cell">
                                                    <span className="admin-user-avatar">
                                                        {(item.name || "U")
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </span>

                                                    <strong>
                                                        {item.name}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td>{item.email}</td>

                                            <td>
                                                <span
                                                    className={`admin-role-badge admin-role-${item.role}`}
                                                >
                                                    {item.role}
                                                </span>
                                            </td>

                                            <td>
                                                {item.role === "admin" ? (
                                                    <span className="admin-protected-label">
                                                        Protected
                                                    </span>
                                                ) : (
                                                    <select
                                                        value={item.role}
                                                        disabled={
                                                            updatingUser === item._id
                                                        }
                                                        onChange={(e) =>
                                                            handleRoleChange(
                                                                item._id,
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="student">
                                                            Student
                                                        </option>
                                                        <option value="instructor">
                                                            Instructor
                                                        </option>
                                                    </select>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="admin-table-footer">
                        Showing {filteredUsers.length} of {users.length} registered users
                    </p>
                </section>

            </main>
        </div>
    );
};

export default AdminDashboard;
