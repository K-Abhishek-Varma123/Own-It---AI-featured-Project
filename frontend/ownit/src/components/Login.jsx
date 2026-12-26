import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/app";
import "../css/login.css";

const EMAIL_MIN_LENGTH = 5;
const EMAIL_MAX_LENGTH = 254;

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [darkTheme, setDarkTheme] = useState(
        () => window.localStorage.getItem("ownit.dashboardTheme") === "dark"
    );
    const navigate = useNavigate();

    useEffect(() => {
        document.documentElement.classList.toggle("ownit-dark-theme", darkTheme);
        document.body.classList.toggle("ownit-dark-theme", darkTheme);

        return () => {
            document.documentElement.classList.remove("ownit-dark-theme");
            document.body.classList.remove("ownit-dark-theme");
        };
    }, [darkTheme]);

    function handleThemeToggle() {
        const nextTheme = !darkTheme;
        setDarkTheme(nextTheme);

        try {
            window.localStorage.setItem("ownit.dashboardTheme", nextTheme ? "dark" : "light");
        } catch (storageError) {
            setError(storageError.message || "Unable to save your theme preference.");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const normalizedEmail = email.trim();
        if (normalizedEmail.length < EMAIL_MIN_LENGTH || normalizedEmail.length > EMAIL_MAX_LENGTH) {
            setError("Email must be between 5 and 254 characters.");
            return;
        }
        setSubmitting(true);

        try {
            const response = await api.post("/api/auth/login", {
                email: normalizedEmail,
                password
            });
            const user = response.data?.user;
            if (!user?.username || !user?.id) {
                throw new Error("The account service did not return your profile details.");
            }
            window.localStorage.setItem("ownit.username", user.username);
            window.localStorage.setItem("ownit.userId", user.id);
            navigate("/dashboard", { replace: true });
        } catch (requestError) {
            setError(
                requestError.response?.data?.message
                || requestError.message
                || "Login failed. Please check your details and try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className={`login-page${darkTheme ? " login-dark" : ""}`}>
            <button
                type="button"
                className="login-theme-toggle"
                aria-label={`Switch to ${darkTheme ? "light" : "dark"} theme`}
                aria-pressed={darkTheme}
                onClick={handleThemeToggle}
            >
                <span aria-hidden="true">{darkTheme ? "☀" : "◐"}</span>
                <span>{darkTheme ? "Light mode" : "Dark mode"}</span>
            </button>
            <section className="login-card" aria-labelledby="login-title">
                <div className="login-brand">
                    <span className="login-brand-mark" aria-hidden="true">o</span>
                    <span>Own It</span>
                </div>
                <p className="login-eyebrow">YOUR SPACE TO FOCUS</p>
                <h1 id="login-title">Welcome back<span>.</span></h1>
                <p className="login-subtitle">Sign in and pick up where you left off.</p>

                {error && <div className="login-error" role="alert">{error}</div>}

                <form className="login-form" onSubmit={handleSubmit}>
                    <label htmlFor="login-email">
                        Email address <span className="login-field-limit">5–254 characters</span>
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        minLength={EMAIL_MIN_LENGTH}
                        maxLength={EMAIL_MAX_LENGTH}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                    <button type="submit" disabled={submitting}>
                        {submitting ? "Signing in..." : "Sign in"}
                        {!submitting && <span aria-hidden="true">→</span>}
                    </button>
                </form>
                <p className="login-footer">Small steps. Real progress.</p>
                <div className="login-new-user">
                    <span>New to Own It?</span>
                    <Link to="/register">New User</Link>
                </div>
            </section>
        </main>
    );
}

export default Login;
