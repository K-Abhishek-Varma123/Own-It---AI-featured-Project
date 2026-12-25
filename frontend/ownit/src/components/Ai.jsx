import { NavLink } from "react-router-dom";
import "../css/dashboard.css";

function Ai() {
    const today = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

    return (
        <div className="ownit-dashboard">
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
                    <span className="profile-button" aria-label="Profile">W</span>
                </header>
                <main className="dashboard-content">
                    <div>Ai</div>
                </main>
            </div>
        </div>
    );
}

export default Ai;
