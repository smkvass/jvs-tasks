import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarClock, Check, CircleAlert, Gauge, Rocket, Save, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { getReleasePlan, saveReleasePlan } from "../services/releasePlans.js";
import "./ReleaseRadar.css";

const HOURS_PER_PERSON_PER_DAY = 5;

function getDaysRemaining(dateValue) {
  if (!dateValue) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateValue}T12:00:00`);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function getWorkdaysRemaining(dateValue) {
  if (!dateValue) return 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const target = new Date(`${dateValue}T12:00:00`);
  target.setHours(0, 0, 0, 0);
  let workdays = 0;

  while (cursor <= target) {
    if (cursor.getDay() !== 0 && cursor.getDay() !== 6) workdays += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  return workdays;
}

export default function ReleaseRadar({ tasks, developers, userId }) {
  const projects = useMemo(() => {
    const byName = new Map();
    tasks.forEach((task) => {
      if (!task.game) return;
      const current = byName.get(task.game);
      if (!current || (!current.gameId && task.gameId)) {
        byName.set(task.game, { name: task.game, gameId: task.gameId || "" });
      }
    });
    return [...byName.values()];
  }, [tasks]);

  const [selectedName, setSelectedName] = useState("");
  const [savedPlan, setSavedPlan] = useState({ key: "", targetDate: "" });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const selectedProject = projects.find((project) => project.name === selectedName) || projects[0] || null;
  const selectedKey = selectedProject?.gameId || selectedProject?.name || "";
  const targetDate = savedPlan.key === selectedKey ? savedPlan.targetDate : "";

  useEffect(() => {
    if (!selectedKey || !userId) return undefined;

    let active = true;

    getReleasePlan(userId, selectedKey)
      .then((plan) => {
        if (active) setSavedPlan({ key: selectedKey, targetDate: plan?.targetDate || "" });
      })
      .catch((error) => {
        if (active) setFeedback({ type: "error", text: error.message || "Could not load the release plan." });
      });

    return () => { active = false; };
  }, [selectedKey, userId]);

  const projectTasks = useMemo(
    () => tasks.filter((task) => task.game === selectedProject?.name),
    [tasks, selectedProject?.name]
  );
  const totalHours = projectTasks.reduce((sum, task) => sum + (Number(task.estimateHours) || 4), 0);
  const completedHours = projectTasks
    .filter((task) => task.status === "Completed")
    .reduce((sum, task) => sum + (Number(task.estimateHours) || 4), 0);
  const readiness = totalHours ? Math.round((completedHours / totalHours) * 100) : 0;
  const remainingTasks = useMemo(
    () => projectTasks.filter((task) => task.status !== "Completed"),
    [projectTasks]
  );
  const remainingHours = remainingTasks.reduce((sum, task) => sum + (Number(task.estimateHours) || 4), 0);

  const assignedDevelopers = useMemo(() => {
    const people = new Map();
    remainingTasks.forEach((task) => {
      const developer = developers.find((item) =>
        (task.developerId && item.id === task.developerId) ||
        (task.developerName && item.name === task.developerName)
      );
      if (developer) people.set(developer.id, developer);
    });
    return [...people.values()];
  }, [remainingTasks, developers]);

  const daysRemaining = getDaysRemaining(targetDate);
  const workdaysRemaining = getWorkdaysRemaining(targetDate);
  const teamCapacity = daysRemaining === null
    ? 0
    : assignedDevelopers.length * HOURS_PER_PERSON_PER_DAY * workdaysRemaining;

  let risk = { key: "date", label: "Choose a launch date", detail: "Set a target date to forecast your team's remaining work." };
  if (!projectTasks.length) {
    risk = { key: "empty", label: "Add project tasks", detail: "Create tasks linked to this game to start the release forecast." };
  } else if (readiness === 100) {
    risk = { key: "ready", label: "Ready for launch", detail: "Every estimated hour in this project is marked complete." };
  } else if (targetDate && daysRemaining < 0) {
    risk = { key: "late", label: "Target date passed", detail: `${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) === 1 ? "" : "s"} past the planned launch date.` };
  } else if (!assignedDevelopers.length && remainingHours > 0) {
    risk = { key: "owners", label: "Assign task owners", detail: "The forecast needs at least one developer assigned to open work." };
  } else if (targetDate && remainingHours > teamCapacity) {
    risk = { key: "risk", label: "Schedule at risk", detail: `${remainingHours}h remain, while the assigned team has about ${teamCapacity}h before launch.` };
  } else if (targetDate && remainingHours > teamCapacity * 0.8) {
    risk = { key: "watch", label: "Keep an eye on scope", detail: `About ${remainingHours}h remain for ${daysRemaining} calendar day${daysRemaining === 1 ? "" : "s"}.` };
  } else if (targetDate) {
    risk = { key: "on-track", label: "On track", detail: `The current estimate fits the team's ${teamCapacity}h capacity before launch.` };
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!selectedProject || !targetDate) return;
    setSaving(true);
    setFeedback(null);
    try {
      await saveReleasePlan(userId, selectedKey, {
        gameName: selectedProject.name,
        gameId: selectedProject.gameId || null,
        targetDate,
      });
      setSavedPlan({ key: selectedKey, targetDate });
      setFeedback({ type: "success", text: "Launch plan saved. Forecast updates as tasks change." });
    } catch (error) {
      setFeedback({ type: "error", text: error.message || "Could not save the launch plan." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={`release-radar release-radar-${risk.key}`} aria-labelledby="release-radar-title">
      <div className="release-radar-header">
        <div>
          <p className="release-radar-kicker"><Sparkles size={14} /> STUDIO INTELLIGENCE</p>
          <h2 id="release-radar-title">Release Radar</h2>
          <p>See how your current scope lines up with the launch date.</p>
        </div>
        <span className={`release-risk-badge risk-${risk.key}`}>
          {risk.key === "ready" ? <Check size={14} /> : <CircleAlert size={14} />}
          {risk.label}
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="release-radar-empty">
          <Rocket size={28} />
          <div><strong>No release plan to forecast yet</strong><p>Link a task to a game and the radar will build a live readiness forecast.</p></div>
          <Link to="/tasks">Create a task <ArrowUpRight size={15} /></Link>
        </div>
      ) : (
        <>
          <div className="release-radar-main">
            <div className="readiness-display">
              <div className="readiness-ring" aria-label={`${readiness}% estimated work completed`}>
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle className="readiness-ring-track" cx="60" cy="60" r="51" />
                  <circle className="readiness-ring-value" cx="60" cy="60" r="51" style={{ strokeDashoffset: 320.44 * (1 - readiness / 100) }} />
                </svg>
                <div className="readiness-ring-copy"><strong>{readiness}<small>%</small></strong><span>ready</span></div>
              </div>
              <div className="readiness-caption"><Gauge size={15} /> Weighted by estimated task hours</div>
            </div>

            <div className="release-plan-content">
              <form className="release-plan-form" onSubmit={handleSave}>
                <label>
                  Project
                  <select value={selectedProject?.name || ""} onChange={(event) => { setSelectedName(event.target.value); setFeedback(null); }}>
                    {projects.map((project) => <option key={project.name} value={project.name}>{project.name}</option>)}
                  </select>
                </label>
                <label>
                  Target launch
                  <span className="release-date-input"><CalendarClock size={16} /><input type="date" value={targetDate} onChange={(event) => setSavedPlan({ key: selectedKey, targetDate: event.target.value })} required /></span>
                </label>
                <button type="submit" disabled={!targetDate || saving}>
                  {saving ? <span className="release-button-spinner" /> : <Save size={15} />}
                  {saving ? "Saving plan" : "Save launch plan"}
                </button>
              </form>

              <div className={`release-forecast release-forecast-${risk.key}`} aria-live="polite">
                <div className="release-forecast-icon"><Rocket size={17} /></div>
                <div><strong>{risk.label}</strong><p>{risk.detail}</p></div>
              </div>

              <div className="release-metrics">
                <div><span>Tasks complete</span><strong>{projectTasks.filter((task) => task.status === "Completed").length}<small> / {projectTasks.length}</small></strong></div>
                <div><span>Effort remaining</span><strong>{remainingHours}<small> hours</small></strong></div>
                <div><span>Team capacity</span><strong>{targetDate ? teamCapacity : "—"}<small>{targetDate ? " hours" : " set date"}</small></strong></div>
              </div>
              <p className="release-method-note">Forecast assumes 5 focused hours per assigned developer on each weekday.</p>
            </div>
          </div>

          {assignedDevelopers.length > 0 && (
            <div className="release-team-strip">
              <div className="release-team-heading"><span>Assigned team</span><span>{assignedDevelopers.length} developer{assignedDevelopers.length === 1 ? "" : "s"} on open tasks</span></div>
              <div className="release-team-members">
                {assignedDevelopers.map((developer, index) => {
                  const workload = remainingTasks
                    .filter((task) => task.developerId === developer.id || task.developerName === developer.name)
                    .reduce((sum, task) => sum + (Number(task.estimateHours) || 4), 0);
                  return <span key={developer.id} className="release-team-member" style={{ "--member-index": index }}><i>{(developer.name || "?").charAt(0).toUpperCase()}</i>{developer.name}<b>{workload}h</b></span>;
                })}
              </div>
            </div>
          )}
        </>
      )}

      {feedback && <p className={`release-feedback release-feedback-${feedback.type}`} role="status" aria-live="polite">{feedback.text}</p>}
    </section>
  );
}
