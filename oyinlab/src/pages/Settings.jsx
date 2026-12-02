import { ArrowRight, Gamepad2, ListTodo, ShieldCheck, Users, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import "./Settings.css";

const workspaceLinks = [
  {
    title: "Team members",
    description: "Review developer profiles and manage your studio team.",
    path: "/developers",
    icon: Users,
    action: "Manage team",
  },
  {
    title: "Projects and tasks",
    description: "Organize development work and follow task progress.",
    path: "/tasks",
    icon: ListTodo,
    action: "Open tasks",
  },
  {
    title: "Game library",
    description: "Browse the catalog and keep track of favorite games.",
    path: "/games",
    icon: Gamepad2,
    action: "Browse games",
  },
];

export default function Settings() {
  const { user } = useAuth();
  const displayName = user?.displayName || user?.email?.split("@")[0] || "OyinLab User";

  return (
    <main className="settings-page">
      <header className="settings-header">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>Settings</h1>
          <p className="settings-description">
            Account details and shortcuts for managing your OyinLab workspace.
          </p>
        </div>
      </header>

      <section className="settings-account-card" aria-labelledby="account-heading">
        <div className="settings-account-icon"><UserRound size={24} /></div>
        <div className="settings-account-copy">
          <p className="settings-section-label">SIGNED IN AS</p>
          <h2 id="account-heading">{displayName}</h2>
          <p>{user?.email || "No email available"}</p>
        </div>
        <div className="settings-account-status"><ShieldCheck size={16} /> Account active</div>
        <Link to="/profile" className="settings-profile-link">
          View profile <ArrowRight size={16} />
        </Link>
      </section>

      <section className="settings-workspace-section">
        <div className="settings-section-heading">
          <div>
            <h2>Workspace shortcuts</h2>
            <p>Jump to the areas you can configure and manage.</p>
          </div>
        </div>

        <div className="settings-links-grid">
          {workspaceLinks.map(({ title, description, path, icon: Icon, action }) => (
            <Link to={path} className="settings-link-card" key={title}>
              <span className="settings-link-icon"><Icon size={21} /></span>
              <span className="settings-link-copy">
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
              <span className="settings-link-action">{action}<ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <aside className="settings-info-note">
        <ShieldCheck size={19} />
        <p><strong>Your account is protected.</strong> Sign-in and account security are handled by Firebase Authentication.</p>
      </aside>
    </main>
  );
}
