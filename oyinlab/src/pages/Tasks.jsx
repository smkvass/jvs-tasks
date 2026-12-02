
import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, ListTodo } from "lucide-react";

import { getGames } from "../services/rawg.js";
import { auth } from "../services/firebase-app.js";
import { useAppDispatch, useAppSelector } from "../redux/hooks.js";
import { fetchDevelopers } from "../redux/slices/developersSlice.js";

import useTasks from "../hooks/useTasks.js";
import { useAuth } from "../context/useAuth.js";

import "./Tasks.css";

const initialForm = {
  title: "",
  game: "",
  gameId: "",
  developerId: "",
  developerName: "",
  status: "Planning",
  estimateHours: 4,
};

const statuses = ["Planning", "In Progress", "Completed"];

export default function Tasks() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  const {
    tasks,
    loading,
    error,
    loadTasks,
    createNewTask,
    updateExistingTask,
    deleteExistingTask,
  } = useTasks();

  const developers = useAppSelector(
    (state) => state.developers.items
  );

  const developersLoading = useAppSelector(
    (state) => state.developers.loading
  );

  const mutationLoading = useAppSelector(
    (state) => state.tasks.mutationLoading
  );

  const [games, setGames] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [gamesError, setGamesError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) return;

    loadTasks(user.uid);
    dispatch(fetchDevelopers(user.uid));

    async function loadGames() {
      try {
        const response = await getGames({
          page: 1,
          ordering: "-added",
        });

        setGames(response.results || []);
      } catch (err) {
        setGamesError(
          err.message || "Could not load games from RAWG."
        );
      }
    }

    loadGames();
  }, [loadTasks, dispatch]);

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "gameId") {
      const selectedGame = games.find((game) => String(game.id) === value);
      setForm((current) => ({
        ...current,
        gameId: value,
        game: selectedGame?.name || "",
      }));
      return;
    }

    if (name === "developerId") {
      const selectedDeveloper = developers.find(
        (developer) => developer.id === value
      );

      setForm((current) => ({
        ...current,
        developerId: value,
        developerName: selectedDeveloper?.name || "",
      }));

      return;
    }

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage("");

    if (!user) return;
    if (!form.title.trim()) {
      setSuccessMessage("Error: Task title is required.");
      return;
    }

    try {
      const cleanedForm = {
        ...form,
        title: form.title.trim(),
        estimateHours: Number(form.estimateHours) || 4,
      };
      if (editingId) {
        await updateExistingTask(editingId, cleanedForm, user.uid);
        setSuccessMessage("Task updated successfully.");
      } else {
        await createNewTask(cleanedForm, user.uid);
        setSuccessMessage("Task created and assigned to your project.");
      }

      setForm(initialForm);
      setEditingId(null);
    } catch (err) {
      setSuccessMessage(`Error: ${err.message || "Could not save task."}`);
    }
  }

  function handleEdit(task) {
    setEditingId(task.id);

    setForm({
      title: task.title || "",
      game: task.game || "",
      gameId: task.gameId || String(games.find((game) => game.name === task.game)?.id || ""),
      developerId: task.developerId || "",
      developerName: task.developerName || "",
      status: task.status || "Planning",
      estimateHours: task.estimateHours || 4,
    });
  }

  async function handleDelete(id) {
    try {
      await deleteExistingTask(id, user.uid);
      setSuccessMessage("Task deleted.");
    } catch (err) {
      setSuccessMessage(`Error: ${err.message || "Could not delete task."}`);
    }
  }

  function handleCancel() {
    setEditingId(null);
    setForm(initialForm);
  }

  return (
    <div className="tasks-page">
      <header className="tasks-header">
        <div>
          <p className="eyebrow">PROJECT MANAGEMENT</p>
          <h1>Development Tasks</h1>
          <p>Organize work and assign responsibilities.</p>
        </div>

        <div className="tasks-count">
          <ListTodo size={20} />
          {tasks.length} Tasks
        </div>
      </header>

      <form className="task-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit Task" : "Create New Task"}</h3>

        <input
          name="title"
          placeholder="Task title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <select
          name="gameId"
          value={form.gameId}
          onChange={handleChange}
          required
        >
          <option value="">Select a game</option>

          {games.map((game) => (
            <option key={game.id} value={game.id}>
              {game.name}
            </option>
          ))}
        </select>

          <label className="task-estimate-field">
            Estimated effort (hours)
            <input
              name="estimateHours"
              type="number"
              min="0.5"
              max="500"
              step="0.5"
              value={form.estimateHours}
              onChange={handleChange}
              required
            />
          </label>

        <select
          name="developerId"
          value={form.developerId}
          onChange={handleChange}
          required
        >
          <option value="">
            {developersLoading
              ? "Loading developers..."
              : "Assign developer"}
          </option>

          {developers.map((developer) => (
            <option key={developer.id} value={developer.id}>
              {developer.name} — {developer.role}
            </option>
          ))}
        </select>

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="task-form-actions">
          <button type="submit" disabled={mutationLoading}>
            <Plus size={18} />
            {mutationLoading
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : "Add Task"}
          </button>

          {editingId && (
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && !successMessage.startsWith("Error:") && <p className="task-error">{error}</p>}
      {successMessage && (
        <p className={successMessage.startsWith("Error:")
          ? "task-error"
          : "task-success"} role="status" aria-live="polite">
          {successMessage.replace(/^Error: /, "")}
        </p>
      )}

      {gamesError && (
        <p className="task-error">Games: {gamesError}</p>
      )}

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="tasks-empty">
          <ListTodo size={36} />
          <h3>No tasks yet</h3>
          <p>Create your first development task above.</p>
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map((task) => (
            <article className="task-card" key={task.id}>
              <div className="task-info">
                <h3>{task.title}</h3>
                <p>Game: {task.game}</p>
                <p>Estimated effort: {Number(task.estimateHours) || 4}h</p>
                <p>
                  Developer: {task.developerName || "Not assigned"}
                </p>

                <span
                  className={`task-status ${(task.status || "Planning")
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                >
                  {task.status || "Planning"}
                </span>
              </div>

              <div className="task-actions">
                <button
                  type="button"
                  onClick={() => handleEdit(task)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  className="task-delete"
                  onClick={() => handleDelete(task.id)}
                  disabled={mutationLoading}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
