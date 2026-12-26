import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import api from "../services/app";
import "../css/dashboard.css";
import "../css/ai.css";

const MAX_PROMPT_LENGTH = 300;

function getErrorMessage(error) {
    return error.response?.data?.message || error.message || "Unable to get an AI response.";
}

function Ai() {
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState(null);
    const [remainingRequests, setRemainingRequests] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showTaskNotice, setShowTaskNotice] = useState(true);
    const [darkTheme] = useState(
        () => window.localStorage.getItem("ownit.dashboardTheme") === "dark"
    );
    useEffect(() => {
        document.documentElement.classList.toggle("ownit-dark-theme", darkTheme);
        document.body.classList.toggle("ownit-dark-theme", darkTheme);

        return () => {
            document.documentElement.classList.remove("ownit-dark-theme");
            document.body.classList.remove("ownit-dark-theme");
        };
    }, [darkTheme]);
    const today = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
    async function handleSubmit(event) {
        event.preventDefault();
        const question = prompt.trim();

        if (!question) {
            setError("Write a prompt before asking AI.");
            return;
        }
        if (question.length > MAX_PROMPT_LENGTH) {
            setError(`Keep your prompt to 300 characters or fewer. It currently has ${question.length}.`);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.post("/ai/tasksolution", { prompt: question });
            if (typeof response.data?.reply !== "string") {
                throw new Error("The AI service returned an unexpected response.");
            }

            setReply(response.data.reply);
            setRemainingRequests(
                Number.isFinite(response.data.remainingRequests)
                    ? response.data.remainingRequests
                    : null
            );

        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={`ownit-dashboard ownit-ai${darkTheme ? " dashboard-dark" : ""}`}>
            <aside className="dashboard-sidebar">
                <NavLink className="dashboard-brand" to="/dashboard" aria-label="Own It dashboard">
                    <span className="brand-mark" aria-hidden="true">o</span>
                    <span>Own It</span>
                </NavLink>

                <p className="sidebar-label">WORKSPACE</p>
                <nav className="dashboard-nav" aria-label="Main navigation">
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                    >
                        <span className="nav-icon" aria-hidden="true">▦</span>
                        <span>Dashboard</span>
                    </NavLink>
                    <NavLink
                        to="/history"
                        className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                    >
                        <span className="nav-icon" aria-hidden="true">◷</span>
                        <span>History</span>
                    </NavLink>
                    <NavLink
                        to="/ai"
                        className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                        onClick={() => setShowTaskNotice(true)}
                    >
                        <span className="nav-icon" aria-hidden="true">✳</span>
                        <span>AI Enhance</span>
                    </NavLink>
                </nav>

                <div className="sidebar-note">
                    <span className="note-sparkle" aria-hidden="true">✦</span>
                    <p>Make room for what matters, one task at a time.</p>
                </div>
            </aside>

            <div className="dashboard-main">
                <header className="dashboard-topbar">
                    <p className="topbar-date">{today}</p>
                    <NavLink className="ai-history-link" to="/history">View history <span aria-hidden="true">→</span></NavLink>
                </header>

                <main className="dashboard-content ai-content">
                    <section className="welcome-section ai-welcome">
                        <div>
                            <p className="eyebrow">A LITTLE HELP WITH WHAT MATTERS</p>
                            <h1>AI Enhance<span className="heading-period">.</span></h1>
                            <p className="welcome-copy">Ask for a practical next step based on the tasks in your list.</p>
                        </div>
                    </section>

                    <section className="ai-panel" aria-labelledby="ai-heading">
                        <div className="ai-panel-heading">
                            <span className="ai-mark" aria-hidden="true">✳</span>
                            <div>
                                <h2 id="ai-heading">Your task assistant</h2>
                                <p>Get focused advice, one question at a time.</p>
                            </div>
                        </div>

                        {error && <div className="ai-error" role="alert">{error}</div>}

                        <div className={`ai-answer${reply !== null ? " has-answer" : ""}`} aria-live="polite">
                            {reply !== null ? (
                                <>
                                    <div className="ai-answer-heading">
                                        <span>AI RESPONSE</span>
                                        {remainingRequests !== null && (
                                            <span className="ai-remaining">{remainingRequests} requests left</span>
                                        )}
                                    </div>
                                    <p>{reply || "The AI returned an empty response."}</p>
                                </>
                            ) : loading ? (
                                <div className="ai-answer-placeholder" role="status">
                                    <span className="ai-loading-dot" aria-hidden="true" />
                                    <span>Thinking through your tasks...</span>
                                </div>
                            ) : (
                                <div className="ai-answer-placeholder">
                                    <span className="ai-empty-mark" aria-hidden="true">✦</span>
                                    <span>Your answer will appear here.</span>
                                </div>
                            )}
                        </div>

                        <form className="ai-prompt-form" onSubmit={handleSubmit}>
                            <label htmlFor="ai-prompt">Your prompt</label>
                            <textarea
                                id="ai-prompt"
                                value={prompt}
                                onChange={(event) => setPrompt(event.target.value)}
                                placeholder="e.g. Which task should I start with today?"
                                maxLength={MAX_PROMPT_LENGTH}
                                rows={3}
                                aria-describedby="ai-prompt-hint ai-character-count"
                                aria-invalid={prompt.length > MAX_PROMPT_LENGTH}
                                disabled={loading}
                            />
                            <div className="ai-prompt-footer">
                                <span id="ai-prompt-hint">Be specific for a more useful answer.</span>
                                <span
                                    id="ai-character-count"
                                    className={prompt.length > MAX_PROMPT_LENGTH ? "over-limit" : ""}
                                >
                                    {prompt.length}/{MAX_PROMPT_LENGTH} characters
                                </span>
                            </div>
                            <button
                                className="ai-submit-button"
                                type="submit"
                                disabled={loading || !prompt.trim() || prompt.length > MAX_PROMPT_LENGTH}
                            >
                                {loading ? "Asking..." : "Ask AI"}
                                <span aria-hidden="true">{loading ? "…" : "→"}</span>
                            </button>
                        </form>
                    </section>
                    <p className="ai-history-note">Successful prompts and answers are saved in your <NavLink to="/history">history</NavLink>.</p>
                </main>
            </div>
            {showTaskNotice && (
                <div className="ai-notice-backdrop">
                    <section
                        className="ai-notice"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="ai-notice-title"
                    >
                        <span className="ai-notice-mark" aria-hidden="true">✳</span>
                        <h2 id="ai-notice-title">Before you ask</h2>
                        <p>Your Recent top 3 tasks will automatically get fetched, so use ai accordingly.</p>
                        <button type="button" onClick={() => setShowTaskNotice(false)}>Got it</button>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Ai;
