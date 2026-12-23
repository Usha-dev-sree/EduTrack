
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const TakeAssessment = () => {
    const { assessmentId } = useParams();
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const startTest = async () => {
            try {
                const response = await API.post(
                    `/assessments/${assessmentId}/start`
                );

                setQuestions(response.data.questions || []);

                const expiresAt = new Date(
                    response.data.expiresAt
                ).getTime();

                setTimeLeft(
                    Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to start assessment."
                );
            } finally {
                setLoading(false);
            }
        };

        startTest();
    }, [assessmentId]);

    useEffect(() => {
        if (loading || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((previous) => Math.max(0, previous - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [loading, timeLeft]);

    const handleAnswer = (questionId, optionIndex) => {
        setAnswers((previous) => ({
            ...previous,
            [questionId]: optionIndex
        }));
    };

   const handleSubmit = useCallback(async () => {
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
                const formattedAnswers = Object.entries(answers).map(
            ([questionId, selectedOption]) => ({
                question: questionId,
                selectedOption: Number(selectedOption)
            })
        );

await API.post(
    `/assessments/${assessmentId}/submit`,
    { answers: formattedAnswers }
);

        alert("Assessment submitted successfully!");
        navigate("/student/assessments");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to submit assessment."
        );
    } finally {
        setSubmitting(false);
    }
}, [assessmentId, answers, submitting, navigate]);
useEffect(() => {
    if (!loading && timeLeft === 0 && questions.length > 0) {
        const timeoutId = setTimeout(() => {
            handleSubmit();
        }, 0);

        return () => clearTimeout(timeoutId);
    }
}, [timeLeft, loading, questions.length, handleSubmit]);
    if (loading) return <p>Loading assessment...</p>;

    if (error && questions.length === 0) {
        return <p className="error-message">{error}</p>;
    }

    return (
        <div className="dashboard-main">
            <header className="dashboard-header">
                <h1>Take Assessment</h1>
                <h2>
                    Time Left: {Math.floor(timeLeft / 60)}:
                    {String(timeLeft % 60).padStart(2, "0")}
                </h2>
            </header>

            {error && <p className="error-message">{error}</p>}

            {questions.map((question, index) => (
                <section className="courses-section" key={question._id}>
                    <h3>{index + 1}. {question.questionText}</h3>

                    {question.options.map((option, optionIndex) => (
                        <label key={optionIndex} style={{ display: "block" }}>
                            <input
                                type="radio"
                                name={question._id}
                                checked={answers[question._id] === optionIndex}
                                onChange={() =>
                                    handleAnswer(question._id, optionIndex)
                                }
                            />
                            {option}
                        </label>
                    ))}
                </section>
            ))}

            <button
                onClick={handleSubmit}
                disabled={submitting || timeLeft === 0}
            >
                {submitting ? "Submitting..." : "Submit Assessment"}
            </button>
        </div>
    );
};

export default TakeAssessment;
