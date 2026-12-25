import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/app";
import "../css/login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await api.post("/api/auth/login", { email, password });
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
        <main className="login-page">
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
                    <label htmlFor="login-email">Email address</label>
                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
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
