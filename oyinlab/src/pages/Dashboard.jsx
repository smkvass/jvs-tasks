
import { useEffect, useMemo } from "react";
import {
  Gamepad2,
  FolderKanban,
  CheckCircle2,
  Users,
  Plus,
  ArrowUpRight,
  Clock3,
  Sparkles,
  CircleDot,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/useAuth.js";
import { useAppDispatch, useAppSelector } from "../redux/hooks.js";

import { fetchGames } from "../redux/slices/gamesSlice.js";
import { fetchTasks } from "../redux/slices/tasksSlice.js";
import { fetchDevelopers } from "../redux/slices/developersSlice.js";
import ReleaseRadar from "../components/ReleaseRadar.jsx";

import "./Dashboard.css";

const projectColors = ["#a78bfa", "#38bdf8", "#f472b6", "#34d399"];

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { user, loading: authLoading } = useAuth();

  const {
    count: totalGames,
    loading: gamesLoading,
    error: gamesError,
  } = useAppSelector((state) => state.games);

  const {
    items: tasks,
    loading: tasksLoading,
    error: tasksError,
  } = useAppSelector((state) => state.tasks);

  const {
    items: developers,
    loading: developersLoading,
    error: developersError,
  } = useAppSelector((state) => state.developers);

  // Load dashboard data after authentication
  useEffect(() => {
    if (!user) return;

    dispatch(fetchGames({ page: 1, ordering: "-added" }));
    dispatch(fetchTasks(user.uid));
    dispatch(fetchDevelopers(user.uid));
  }, [user, dispatch]);

  // Calculate statistics
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const activeProjects = new Set(
    tasks
      .filter((task) => task.status !== "Completed")
      .map((task) => task.game)
      .filter(Boolean)
  ).size;

  // Group tasks by games
  const projects = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      const gameName = task.game || "Untitled Project";

      if (!grouped[gameName]) {
        grouped[gameName] = [];
      }

      grouped[gameName].push(task);
    });

    return Object.entries(grouped)
      .map(([name, projectTasks], index) => {
        const completed = projectTasks.filter(
          (task) => task.status === "Completed"
        ).length;

        const inProgress = projectTasks.some(
          (task) => task.status === "In Progress"
        );

        const allCompleted = completed === projectTasks.length;

        return {
          name,
          totalTasks: projectTasks.length,
          progress: Math.round(
            (completed / projectTasks.length) * 100
          ),
          status: allCompleted
            ? "Completed"
            : inProgress
              ? "In Progress"
              : "Planning",
          color: projectColors[index % projectColors.length],
        };
      })
      .slice(0, 4);
  }, [tasks]);

  // Calculate developer workload
  const developerWorkload = useMemo(() => {
    return developers.map((developer) => {
      const assignedTasks = tasks.filter(
        (task) =>
          (task.developerId &&
            task.developerId === developer.id) ||
          (task.developerName &&
            task.developerName === developer.name)
      );

      const completed = assignedTasks.filter(
        (task) => task.status === "Completed"
      ).length;

      const inProgress = assignedTasks.filter(
        (task) => task.status === "In Progress"
      ).length;

      const planning = assignedTasks.filter(
        (task) => task.status === "Planning"
      ).length;

      return {
        id: developer.id,
        name: developer.name || "Unnamed Developer",
        role: developer.role || "Team Member",
        total: assignedTasks.length,
        completed,
        inProgress,
        planning,
      };
    });
  }, [developers, tasks]);

  const stats = [
    {
      title: "Total Games",
      value: totalGames.toLocaleString(),
      description: "Games in RAWG catalog",
      icon: Gamepad2,
    },
    {
      title: "Active Projects",
      value: activeProjects.toString().padStart(2, "0"),
      description: "Projects in development",
      icon: FolderKanban,
    },
    {
      title: "Completed Tasks",
      value: completedTasks.toString(),
      description: "Successfully completed",
      icon: CheckCircle2,
    },
    {
      title: "Developers",
      value: developers.length.toString().padStart(2, "0"),
      description: "Team members",
      icon: Users,
    },
  ];

  const isLoading =
    authLoading ||
    gamesLoading ||
    tasksLoading ||
    developersLoading;

  const error = tasksError || developersError || gamesError;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="header-description">
            Welcome back! Here's what's happening in your studio.
          </p>
        </div>

        <Link to="/tasks" className="create-button">
          <Plus size={18} />
          New Project
        </Link>
      </header>

      <section className="welcome-banner">
        <div>
          <div className="welcome-label">
            <Sparkles size={15} />
            YOUR CREATIVE WORKSPACE
          </div>

          <h2>Build something extraordinary.</h2>

          <p>
            Manage your games, organize your team and bring ideas to life.
          </p>
        </div>

        <Gamepad2 className="banner-icon" size={110} />
      </section>

      {error && <p className="task-error">{error}</p>}

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <span>{stat.title}</span>

                <div className="stat-icon">
                  <Icon size={20} />
                </div>
              </div>

              <h2>{isLoading ? "..." : stat.value}</h2>

              <p>
                <span className="stat-change">
                  {stat.description}
                </span>
              </p>
            </div>
          );
        })}
      </section>

      <ReleaseRadar tasks={tasks} developers={developers} userId={user?.uid} />

      {/* Developer workload */}
      <section className="workload-section">
        <div className="section-heading">
          <div>
            <h2>Team Workload</h2>
            <p>Track tasks assigned to each developer.</p>
          </div>

          <Link to="/developers" className="view-all-button">
            Manage team <ArrowUpRight size={16} />
          </Link>
        </div>

        {isLoading ? (
          <p className="workload-loading">Loading team workload...</p>
        ) : developerWorkload.length === 0 ? (
          <div className="tasks-empty">
            <Users size={36} />
            <h3>No developers yet</h3>
            <p>Add team members to start tracking their workload.</p>
            <Link to="/developers" className="create-button">
              <Plus size={18} />
              Add Developer
            </Link>
          </div>
        ) : (
          <div className="workload-grid">
            {developerWorkload.map((developer) => (
              <article className="workload-card" key={developer.id}>
                <div className="workload-card-header">
                  <div className="developer-avatar">
                    {developer.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="developer-info">
                    <h3>{developer.name}</h3>
                    <p>{developer.role}</p>
                  </div>

                  <span className="workload-total">
                    {developer.total} tasks
                  </span>
                </div>

                <div className="workload-progress-info">
                  <span>Completed tasks</span>
                  <strong>
                    {developer.total > 0
                      ? Math.round(
                          (developer.completed / developer.total) * 100
                        )
                      : 0}%
                  </strong>
                </div>

                <div className="workload-progress-track">
                  <div
                    className="workload-progress-fill"
                    style={{
                      width: `${
                        developer.total > 0
                          ? (developer.completed / developer.total) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="workload-breakdown">
                  <span>
                    <CheckCircle2 size={14} />
                    {developer.completed} completed
                  </span>

                  <span>
                    <CircleDot size={14} />
                    {developer.inProgress} in progress
                  </span>

                  <span>
                    <Clock3 size={14} />
                    {developer.planning} planning
                  </span>
                </div>

                {developer.total === 0 && (
                  <p className="workload-empty-note">
                    No tasks assigned yet.
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent projects */}
      <section className="projects-section">
        <div className="section-heading">
          <div>
            <h2>Recent Projects</h2>
            <p>Track the progress of your latest games.</p>
          </div>

          <Link to="/tasks" className="view-all-button">
            View all <ArrowUpRight size={16} />
          </Link>
        </div>

        {isLoading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="tasks-empty">
            <FolderKanban size={36} />
            <h3>No projects yet</h3>
            <p>Create a development task to start your first project.</p>
            <Link to="/tasks" className="create-button">
              <Plus size={18} />
              Create Task
            </Link>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.name}>
                <div className="project-top">
                  <div className="project-icon">
                    <Gamepad2 size={23} />
                  </div>
                </div>

                <h3>{project.name}</h3>

                <p className="project-category">
                  {project.totalTasks} development tasks
                </p>

                <div className="project-progress-info">
                  <span>Development progress</span>
                  <strong>{project.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${project.progress}%`,
                      background: project.color,
                    }}
                  />
                </div>

                <div className="project-footer">
                  <span className="project-status">
                    <span
                      className="status-dot"
                      style={{ background: project.color }}
                    />
                    {project.status}
                  </span>

                  <span className="project-time">
                    <Clock3 size={13} />
                    {project.totalTasks} tasks
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
