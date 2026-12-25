import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../services/app";
import "../css/dashboard.css";

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || error.message || fallback;
}

function formatTaskDate(value) {
    if (!value) return "Added to your list";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Added to your list";

    return `Added ${date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric"
    })}`;
}

function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newDescription, setNewDescription] = useState("");
    const [editingTask, setEditingTask] = useState(null);
    const [openTaskMenu, setOpenTaskMenu] = useState(null);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [completingTaskId, setCompletingTaskId] = useState(null);
    const [reloadCount, setReloadCount] = useState(0);
    const [taskLoadFailed, setTaskLoadFailed] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        let active = true;

        async function loadTasks() {
            setLoading(true);
            setError("");
            setTaskLoadFailed(false);

            try {
                const response = await api.get("/api/tasks");
                const fetchedTasks = response.data?.task;
                if (!Array.isArray(fetchedTasks)) {
                    throw new Error("The task service returned an unexpected response.");
                }
                if (active) setTasks(fetchedTasks);
            } catch (requestError) {
                if (active) {
                    setTaskLoadFailed(true);
                    setError(getErrorMessage(requestError, "Unable to load your tasks."));
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadTasks();
        return () => {
            active = false;
        };
    }, [reloadCount]);

    async function handleCreateTask(event) {
        event.preventDefault();
        const description = newDescription.trim();
        if (!description) {
            setError("Enter a task description before adding it.");
            return;
        }

        setSaving(true);
        setError("");
        setNotice("");
        try {
            const response = await api.post("/api/createtask", { description });
            if (!response.data?.task) {
                throw new Error("The task service did not return the created task.");
            }
            setTasks((currentTasks) => [response.data.task, ...currentTasks]);
            setNewDescription("");
            setShowCreateForm(false);
            setNotice("Task added.");
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to add this task."));
        } finally {
            setSaving(false);
        }
    }

    async function handleSaveEdit(event) {
        event.preventDefault();
        const description = editingTask?.description.trim();
        if (!editingTask || !description) {
            setError("Task descriptions cannot be empty.");
            return;
        }

        setSaving(true);
        setError("");
        setNotice("");
        try {
            const response = await api.patch(
                `/api/updatetask/${editingTask.id}`,
                { description }
            );
            if (!response.data?.task) {
                throw new Error("The task service did not return the updated task.");
            }
            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task._id === editingTask.id ? response.data.task : task
                )
            );
            setEditingTask(null);
            setOpenTaskMenu(null);
            setNotice("Task updated.");
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to update this task."));
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteTask(task) {
        const confirmed = window.confirm(`Delete "${task.description}"?`);
        if (!confirmed) return;

        setError("");
        setNotice("");
        try {
            await api.delete(`/api/deletetask/${task._id}`);
            setTasks((currentTasks) =>
                currentTasks.filter((currentTask) => currentTask._id !== task._id)
            );
            setOpenTaskMenu(null);
            setNotice("Task deleted.");
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to delete this task."));
        }
    }

    async function handleCompleteTask(task) {
        setError("");
        setNotice("");
        setCompletingTaskId(task._id);
        try {
            await api.delete(`/api/done/${task._id}`);
            setTasks((currentTasks) =>
                currentTasks.filter((currentTask) => currentTask._id !== task._id)
            );
            setOpenTaskMenu(null);
            setNotice("Task completed and moved to history.");
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to complete this task."));
        } finally {
            setCompletingTaskId(null);
        }
    }

    async function handleLogout() {
        setError("");
        try {
            await api.post("/api/auth/logout");
            navigate("/", { replace: true });
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to log out."));
            setProfileMenuOpen(false);
        }
    }

    const activeCount = tasks.filter((task) => !task.isCompleted).length;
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
                    <div className="profile-wrap">
                        <button
                            type="button"
                            className="profile-button"
                            aria-label="Open profile menu"
                            aria-expanded={profileMenuOpen}
                            onClick={() => setProfileMenuOpen((open) => !open)}
                        >
                            W
                        </button>
                        {profileMenuOpen && (
                            <div className="profile-menu">
                                <p className="profile-menu-name">My workspace</p>
                                <button type="button" onClick={handleLogout}>Log out</button>
                            </div>
                        )}
                    </div>
                </header>

                <main className="dashboard-content">
                    <section className="welcome-section">
                        <div>
                            <p className="eyebrow">YOUR SPACE, YOUR PACE</p>
                            <h1>Today<span className="heading-period">.</span></h1>
                            <p className="welcome-copy">A little progress adds up. What would you like to focus on?</p>
                        </div>
                        <div className="progress-card" aria-label={`${activeCount} active tasks`}>
                            <span className="progress-number">{String(activeCount).padStart(2, "0")}</span>
                            <span className="progress-caption">active tasks</span>
                        </div>
                    </section>

                    {error && (
                        <div className="dashboard-message error-message" role="alert">
                            <span>{error}</span>
                            <button type="button" aria-label="Dismiss error" onClick={() => setError("")}>×</button>
                        </div>
                    )}
                    {notice && (
                        <div className="dashboard-message success-message" role="status">
                            <span>{notice}</span>
                            <button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}>×</button>
                        </div>
                    )}

                    <section className="task-panel" aria-labelledby="tasks-heading">
                        <div className="task-panel-header">
                            <div>
                                <div className="task-heading-line">
                                    <h2 id="tasks-heading">Your tasks</h2>
                                    <span className="task-count">{activeCount} active</span>
                                </div>
                                <p>Keep it simple. One thing at a time.</p>
                            </div>
                            <button
                                className="add-task-button"
                                type="button"
                                onClick={() => {
                                    setShowCreateForm((shown) => !shown);
                                    setError("");
                                    setNotice("");
                                }}
                                aria-expanded={showCreateForm}
                            >
                                <span aria-hidden="true">+</span>
                                <span>Add task</span>
                            </button>
                        </div>

                        {showCreateForm && (
                            <form className="task-form create-form" onSubmit={handleCreateTask}>
                                <label className="visually-hidden" htmlFor="new-task-description">Task description</label>
                                <input
                                    id="new-task-description"
                                    autoFocus
                                    maxLength={500}
                                    placeholder="What needs to get done?"
                                    value={newDescription}
                                    onChange={(event) => setNewDescription(event.target.value)}
                                />
                                <div className="form-actions">
                                    <button type="button" className="text-button" onClick={() => setShowCreateForm(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="primary-button" disabled={saving}>
                                        {saving ? "Adding..." : "Add task"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {loading ? (
                            <div className="task-loading" role="status">Loading your tasks...</div>
                        ) : tasks.length === 0 ? (
                            taskLoadFailed ? (
                                <div className="empty-state">
                                    <h3>Tasks couldn’t be loaded</h3>
                                    <p>Check your connection and try again.</p>
                                    <button
                                        type="button"
                                        className="text-button empty-add-button"
                                        onClick={() => setReloadCount((count) => count + 1)}
                                    >
                                        Try again <span aria-hidden="true">→</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <span className="empty-illustration" aria-hidden="true">✳</span>
                                    <h3>Your list is clear</h3>
                                    <p>Add a task when you’re ready to get started.</p>
                                    {!showCreateForm && (
                                        <button type="button" className="text-button empty-add-button" onClick={() => setShowCreateForm(true)}>
                                            Add your first task <span aria-hidden="true">→</span>
                                        </button>
                                    )}
                                </div>
                            )
                        ) : (
                            <div className="task-list">
                                {tasks.map((task) => (
                                    <article className={`task-row${task.isCompleted ? " task-completed" : ""}`} key={task._id}>
                                        <button
                                            type="button"
                                            className={`task-status${task.isCompleted ? " completed" : ""}`}
                                            aria-label={task.isCompleted ? `${task.description}, completed` : `Mark ${task.description} as done`}
                                            aria-pressed={Boolean(task.isCompleted)}
                                            disabled={Boolean(task.isCompleted) || completingTaskId === task._id}
                                            onClick={() => handleCompleteTask(task)}
                                        >
                                            {task.isCompleted ? "✓" : ""}
                                        </button>
                                        <div className="task-description-wrap">
                                            <p className="task-description">{task.description}</p>
                                            <span className="task-date">{formatTaskDate(task.createdAt)}</span>
                                        </div>
                                        <div className="task-menu-wrap">
                                            <button
                                                type="button"
                                                className="task-menu-trigger"
                                                aria-label={`Actions for ${task.description}`}
                                                aria-expanded={openTaskMenu === task._id}
                                                onClick={() => setOpenTaskMenu((current) => current === task._id ? null : task._id)}
                                            >
                                                <span aria-hidden="true">•••</span>
                                            </button>
                                            {openTaskMenu === task._id && (
                                                <div className="task-menu">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingTask({ id: task._id, description: task.description });
                                                            setOpenTaskMenu(null);
                                                            setError("");
                                                            setNotice("");
                                                        }}
                                                    >
                                                        Edit task
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="delete-action"
                                                        onClick={() => handleDeleteTask(task)}
                                                    >
                                                        Delete
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="done-action"
                                                        disabled={completingTaskId === task._id}
                                                        onClick={() => handleCompleteTask(task)}
                                                    >
                                                        {completingTaskId === task._id ? "Completing..." : "Mark done"}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {!loading && tasks.length > 0 && (
                            <div className="task-panel-footer">
                                <span>{activeCount} {activeCount === 1 ? "task" : "tasks"} in your list</span>
                                <span className="footer-decoration" aria-hidden="true">✦</span>
                            </div>
                        )}
                    </section>
                    <p className="dashboard-footnote">You’ve got this. Keep showing up for yourself.</p>
                </main>
            </div>

            {editingTask && (
                <div
                    className="modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !saving) setEditingTask(null);
                    }}
                >
                    <form className="edit-dialog" onSubmit={handleSaveEdit} aria-labelledby="edit-task-heading">
                        <p className="eyebrow">MAKE IT YOURS</p>
                        <h2 id="edit-task-heading">Edit task</h2>
                        {error && <div className="dashboard-message error-message" role="alert">{error}</div>}
                        <label htmlFor="edit-task-description">Description</label>
                        <input
                            id="edit-task-description"
                            autoFocus
                            maxLength={500}
                            value={editingTask.description}
                            onChange={(event) => setEditingTask((current) => ({
                                ...current,
                                description: event.target.value
                            }))}
                        />
                        <div className="form-actions">
                            <button type="button" className="text-button" onClick={() => setEditingTask(null)} disabled={saving}>
                                Cancel
                            </button>
                            <button type="submit" className="primary-button" disabled={saving}>
                                {saving ? "Saving..." : "Save changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
