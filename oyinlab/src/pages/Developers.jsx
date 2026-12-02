
import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Users } from "lucide-react";

import { useAuth } from "../context/useAuth.js";
import { useAppDispatch, useAppSelector } from "../redux/hooks.js";

import {
  fetchDevelopers,
  addDeveloper,
  editDeveloper,
  removeDeveloper,
} from "../redux/slices/developersSlice.js";

import "./Developers.css";

const initialForm = {
  name: "",
  role: "Frontend Developer",
  email: "",
};

const roles = [
  "Frontend Developer",
  "Backend Developer",
  "UI/UX Designer",
  "Game Developer",
  "3D Artist",
  "Project Manager",
];

export default function Developers() {
  const dispatch = useAppDispatch();
  const { user, loading: authLoading } = useAuth();

  const {
    items: developers,
    loading,
    mutationLoading,
    error,
  } = useAppSelector((state) => state.developers);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState("");

  // Load developers after authentication is ready
  useEffect(() => {
    if (user) {
      dispatch(fetchDevelopers(user.uid));
    }
  }, [user, dispatch]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // Add or edit developer
  async function handleSubmit(event) {
    event.preventDefault();

    if (!user) return;
    setFeedback("");

    const cleanedForm = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
    };

    if (!cleanedForm.name) {
      setFeedback("Error: Developer name is required.");
      return;
    }

    try {
      if (editingId) {
        await dispatch(
          editDeveloper({
            developerId: editingId,
            changes: cleanedForm,
            userId: user.uid,
          })
        ).unwrap();
      } else {
        await dispatch(
          addDeveloper({
            developer: cleanedForm,
            userId: user.uid,
          })
        ).unwrap();
      }

      setFeedback(editingId ? "Developer updated." : "Developer added to your team.");
      setForm(initialForm);
      setEditingId(null);
    } catch (err) {
      setFeedback(`Error: ${err.message || "Could not save developer."}`);
    }
  }

  function handleEdit(developer) {
    setEditingId(developer.id);

    setForm({
      name: developer.name || "",
      role: developer.role || "Frontend Developer",
      email: developer.email || "",
    });
  }

  // Delete developer
  async function handleDelete(id) {
    try {
      await dispatch(removeDeveloper({ developerId: id, userId: user.uid })).unwrap();
      setFeedback("Developer removed from your team.");
    } catch (err) {
      setFeedback(`Error: ${err.message || "Could not remove developer."}`);
    }
  }

  function handleCancel() {
    setEditingId(null);
    setForm(initialForm);
  }

  if (authLoading) {
    return <p>Loading account...</p>;
  }

  return (
    <div className="developers-page">
      <header className="developers-header">
        <div>
          <p className="eyebrow">TEAM MANAGEMENT</p>
          <h1>Developers</h1>
          <p>Manage the people behind your games.</p>
        </div>

        <div className="developers-count">
          <Users size={20} />
          {developers.length} Members
        </div>
      </header>

      <form className="developer-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit Developer" : "Add New Developer"}</h3>

        <input
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          required
        />

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>

        <div className="developer-form-actions">
          <button type="submit" disabled={mutationLoading}>
            <Plus size={18} />
            {mutationLoading
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : "Add Developer"}
          </button>

          {editingId && (
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && !feedback.startsWith("Error:") && <p className="developer-error">{error}</p>}
      {feedback && (
        <p className={feedback.startsWith("Error:") ? "developer-error" : "developer-success"}
          role="status" aria-live="polite">
          {feedback.replace(/^Error: /, "")}
        </p>
      )}

      {loading ? (
        <p>Loading developers...</p>
      ) : developers.length === 0 ? (
        <div className="developers-empty">
          <Users size={36} />
          <h3>No developers yet</h3>
          <p>Add your first team member above.</p>
        </div>
      ) : (
        <div className="developers-grid">
          {developers.map((developer) => (
            <article className="developer-card" key={developer.id}>
              <div className="developer-avatar">
                {(developer.name || "?").charAt(0).toUpperCase()}
              </div>

              <h3>{developer.name}</h3>
              <p className="developer-role">{developer.role}</p>
              <p className="developer-email">{developer.email}</p>

              <div className="developer-actions">
                <button
                  type="button"
                  onClick={() => handleEdit(developer)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  className="developer-delete"
                  onClick={() => handleDelete(developer.id)}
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
