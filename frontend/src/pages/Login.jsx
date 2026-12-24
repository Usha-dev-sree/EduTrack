
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const result = await login(email, password);

        if (result.success) {
            navigate(`/${result.user.role}`);
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <h1>EduTrack</h1>

                <p className="login-subtitle">
                    Student Learning and Performance Analytics
                </p>

                <h2>Welcome Back!</h2>

                <p>Login to continue your learning journey.</p>

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <div className="register-link">
                    <p>
                        New to EduTrack?{" "}
                        <Link to="/register">
                            Create an Account
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Login;
