import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import api from "../services/app";
import "../css/history.css";

function getErrorMessage(error) {
    return error.response?.data?.message || error.message || "Unable to load your history.";
}

function formatHistoryDate(value) {
    if (!value) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function History() {
    const [entries, setEntries] = useState([]);
    const [aiEntries, setAiEntries] = useState([]);
    const [darkTheme] = useState(
        () => window.localStorage.getItem("ownit.dashboardTheme") === "dark"
    );
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(true);
    const [error, setError] = useState("");
    const [aiHistoryError, setAiHistoryError] = useState("");
    const [reloadCount, setReloadCount] = useState(0);
    const [aiReloadCount, setAiReloadCount] = useState(0);

    useEffect(() => {
        document.documentElement.classList.toggle("ownit-dark-theme", darkTheme);
        document.body.classList.toggle("ownit-dark-theme", darkTheme);

        return () => {
            document.documentElement.classList.remove("ownit-dark-theme");
            document.body.classList.remove("ownit-dark-theme");
        };
    }, [darkTheme]);

    useEffect(() => {
        let active = true;

        async function loadHistory() {
            setLoading(true);
            setError("");
            try {
                const response = await api.get("/api/history");
                if (!Array.isArray(response.data?.history)) {
                    throw new Error("The history service returned an unexpected response.");
                }
                if (active) setEntries(response.data.history);
            } catch (requestError) {
                if (active) setError(getErrorMessage(requestError));
            } finally {
                if (active) setLoading(false);
            }
        }

        loadHistory();
        return () => {
            active = false;
        };
    }, [reloadCount]);

    useEffect(() => {
        let active = true;

        async function loadAiHistory() {
            setAiLoading(true);
            setAiHistoryError("");
            try {
                const response = await api.get("/ai/history");
                if (!Array.isArray(response.data?.history)) {
                    throw new Error("The AI history service returned an unexpected response.");
                }
                if (active) setAiEntries(response.data.history);
            } catch (historyError) {
                if (active) setAiHistoryError(getErrorMessage(historyError));
            } finally {
                if (active) setAiLoading(false);
            }
        }

        loadAiHistory();
        return () => {
            active = false;
        };
    }, [aiReloadCount]);

    return (
        <div className={`ownit-history${darkTheme ? " history-dark" : ""}`}>
            <aside className="history-sidebar">
                <NavLink className="history-brand" to="/dashboard" aria-label="Own It dashboard">
                    <span className="history-brand-mark" aria-hidden="true">o</span>
                    <span>Own It</span>
                </NavLink>
                <p className="history-sidebar-label">WORKSPACE</p>
                <nav className="history-nav" aria-label="Main navigation">
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) => `history-nav-link${isActive ? " active" : ""}`}
                    >
                        <span aria-hidden="true">▦</span>
                        <span>Dashboard</span>
                    </NavLink>
                    <NavLink
                        to="/history"
                        className={({ isActive }) => `history-nav-link${isActive ? " active" : ""}`}
                    >
                        <span aria-hidden="true">◷</span>
                        <span>History</span>
                    </NavLink>
                    <NavLink
                        to="/ai"
                        className={({ isActive }) => `history-nav-link${isActive ? " active" : ""}`}
                    >
                        <span aria-hidden="true">✳</span>
                        <span>AI Enhance</span>
                    </NavLink>
                </nav>
            </aside>

            <main className="history-main">
                <header className="history-topbar">
                    <span>YOUR ACTIVITY</span>
                    <NavLink to="/dashboard" className="history-back-link">Back to dashboard <span aria-hidden="true">→</span></NavLink>
                </header>
                <section className="history-content" aria-labelledby="history-title">
                    <p className="history-eyebrow">LOOK HOW FAR YOU'VE COME</p>
                    <h1 id="history-title">History<span>.</span></h1>
                    <p className="history-intro">Your task activity and AI conversations, all in one place.</p>

                    <div className="history-columns">
                        <div className="history-panel">
                            <div className="history-panel-heading">
                                <div>
                                    <h2>Past tasks</h2>
                                    <p>Finished tasks and things you cleared from your list.</p>
                                </div>
                                {!loading && <span className="history-total">{entries.length}</span>}
                            </div>

                            {error && (
                                <div className="history-error" role="alert">
                                    <p>{error}</p>
                                    <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
                                        Try again
                                    </button>
                                </div>
                            )}

                            {loading ? (
                                <div className="history-state" role="status">Loading your history...</div>
                            ) : error ? null : entries.length === 0 ? (
                                <div className="history-state history-empty">
                                    <span aria-hidden="true">◷</span>
                                    <h3>No history yet</h3>
                                    <p>Tasks you complete or delete will show up here.</p>
                                </div>
                            ) : (
                                <ul className="history-list">
                                    {entries.map((entry) => {
                                        const completed = Boolean(entry.isCompleted);
                                        return (
                                            <li className="history-row" key={entry._id}>
                                                <span className={`history-indicator${completed ? " completed" : ""}`} aria-hidden="true">
                                                    {completed ? "✓" : "×"}
                                                </span>
                                                <div className="history-description">
                                                    <p>{entry.description}</p>
                                                    <time dateTime={entry.createdAt || undefined}>
                                                        {formatHistoryDate(entry.createdAt)}
                                                    </time>
                                                </div>
                                                <span className={`history-status${completed ? " completed" : " deleted"}`}>
                                                    {completed ? "Done" : "Deleted"}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <div className="history-panel ai-history-panel">
                            <div className="history-panel-heading">
                                <div>
                                    <h2>AI conversations</h2>
                                    <p>Your prompts and the answers they received.</p>
                                </div>
                                <span className="history-total">{aiEntries.length}</span>
                            </div>

                            {aiHistoryError ? (
                                <div className="history-error" role="alert">
                                    <p>{aiHistoryError}</p>
                                    <button type="button" onClick={() => setAiReloadCount((count) => count + 1)}>
                                        Try again
                                    </button>
                                </div>
                            ) : aiLoading ? (
                                <div className="history-state" role="status">Loading AI conversations...</div>
                            ) : aiEntries.length === 0 ? (
                                <div className="history-state history-empty">
                                    <span aria-hidden="true">✳</span>
                                    <h3>No AI conversations yet</h3>
                                    <p>Your successful AI prompts and answers will appear here.</p>
                                </div>
                            ) : (
                                <ul className="history-list ai-history-list">
                                    {aiEntries.map((entry) => (
                                        <li className="ai-history-row" key={entry._id}>
                                            <div className="ai-history-prompt">
                                                <span>YOU ASKED</span>
                                                <p>{entry.prompt}</p>
                                            </div>
                                            <div className="ai-history-reply">
                                                <span>AI RESPONSE</span>
                                                <p>{entry.reply}</p>
                                                <time dateTime={entry.createdAt}>
                                                    {formatHistoryDate(entry.createdAt)}
                                                </time>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default History;
