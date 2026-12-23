import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import InstructorDashboard from "./pages/InstructorDashboard";
import Materials from "./pages/Materials";
import QuestionBank from "./pages/QuestionBank";
import AIQuestionGenerator from "./pages/AIQuestionGenerator";
import AssessmentManagement from "./pages/AssessmentManagement";
import StudentAssessments from "./pages/StudentAssessments";
import TakeAssessment from "./pages/TakeAssessment";
import StudentResult from "./pages/StudentResult";
import StudentAnalytics from "./pages/StudentAnalytics";
import AdminDashboard from "./pages/AdminDashboard";
const ProtectedRoute = ({ children, allowedRole }) => {
    const { user, authLoading } = useAuth();

    if (authLoading) {
        return <p>Checking login...</p>;
    }

    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to={`/${user.role}`} replace />;
    }

    return children;
};
const Dashboard = ({ role }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div style={{ padding: "30px" }}>
            <h1>Welcome to EduTrack</h1>
            <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</h2>

            <p>Welcome, {user.name}!</p>
            <p>Your role: {user.role}</p>

                    
        {role === "student" && (
            <>
                <button
                    onClick={() => navigate("/student/assessments")}
                >
                    My Assessments
                </button>

                <button
                    onClick={() => navigate("/student/analytics")}
                >
                    My Performance Analytics
                </button>
            </>
        )}


            <button onClick={logout}>Logout</button>
        </div>
    );
};

function App() {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route
              path="/student/assessments"
              element={
                  <ProtectedRoute allowedRole="student">
                      <StudentAssessments />
                  </ProtectedRoute>
              }
          />
            <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRole="admin">
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />
          <Route
            path="/student/assessments/:assessmentId/result"
            element={
                <ProtectedRoute allowedRole="student">
                    <StudentResult />
                </ProtectedRoute>
            }
        />
        <Route
          path="/student/analytics"
          element={
              <ProtectedRoute allowedRole="student">
                  <StudentAnalytics />
              </ProtectedRoute>
          }
      />
          <Route
              path="/student/assessments/:assessmentId/start"
              element={
                  <ProtectedRoute allowedRole="student">
                      <TakeAssessment />
                  </ProtectedRoute>
              }
          />
            <Route
                  path="/instructor/ai-generator"
                  element={
                      <ProtectedRoute allowedRole="instructor">
                          <AIQuestionGenerator />
                      </ProtectedRoute>
                  }
              />
              <Route
                    path="/instructor/assessments"
                    element={
                        <ProtectedRoute allowedRole="instructor">
                            <AssessmentManagement />
                        </ProtectedRoute>
                    }
                />
                      <Route
              path="/instructor"
              element={
                  <ProtectedRoute allowedRole="instructor">
                      <InstructorDashboard />
                  </ProtectedRoute>
              }
          />

          <Route
              path="/instructor/materials"
              element={
                  <ProtectedRoute allowedRole="instructor">
                      <Materials />
                  </ProtectedRoute>
              }
          />
          <Route
              path="/instructor/questions"
              element={
                  <ProtectedRoute allowedRole="instructor">
                      <QuestionBank />
                  </ProtectedRoute>
              }
          />

            <Route
                path="/student"
                element={
                    <ProtectedRoute allowedRole="student">
                        <Dashboard role="student" />
                    </ProtectedRoute>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;