import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/app";
import "../css/login.css";
import "../css/register.css";

function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            await api.post("/api/auth/register", {
                username: username.trim(),
                email: email.trim(),
                password
            });
            navigate("/dashboard", { replace: true });
        } catch (requestError) {
            setError(
                requestError.response?.data?.message
                || requestError.message
                || "Unable to create your account. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="login-page register-page">
            <section className="login-card register-card" aria-labelledby="register-title">
                <div className="login-brand">
                    <span className="login-brand-mark" aria-hidden="true">o</span>
                    <span>Own It</span>
                </div>
                <p className="login-eyebrow">START YOUR NEXT CHAPTER</p>
                <h1 id="register-title">Create account<span>.</span></h1>
                <p className="login-subtitle">A little space to organize what matters.</p>

                {error && <div className="login-error" role="alert">{error}</div>}

                <form className="login-form register-form" onSubmit={handleSubmit}>
                    <label htmlFor="register-username">Name</label>
                    <input
                        id="register-username"
                        type="text"
                        name="username"
                        placeholder="Your name"
                        autoComplete="name"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                    />
                    <label htmlFor="register-email">Email address</label>
                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                    <label htmlFor="register-password">Password</label>
                    <input
                        id="register-password"
                        type="password"
                        name="password"
                        placeholder="Create a password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                    <label htmlFor="register-confirm-password">Confirm password</label>
                    <input
                        id="register-confirm-password"
                        type="password"
                        name="confirmPassword"
                        placeholder="Enter your password again"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                    />
                    <button type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Create account"}
                        {!submitting && <span aria-hidden="true">→</span>}
                    </button>
                </form>
                <p className="register-signin">
                    Already have an account? <Link to="/">Sign in</Link>
                </p>
            </section>
        </main>
    );
}

export default Register;
