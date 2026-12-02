
import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Gamepad2,
  ListTodo,
  Users,
  Settings,
  UserRound,
  LogOut,
  Heart,
  Wifi,
  WifiOff,
  House,
  CircleHelp,
} from "lucide-react";

import { useAuth } from "../context/useAuth.js";
import "./MainLayout.css";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Games", path: "/games", icon: Gamepad2 },
  { name: "Favorites", path: "/favorites", icon: Heart },
  { name: "Tasks", path: "/tasks", icon: ListTodo },
  { name: "Developers", path: "/developers", icon: Users },
  { name: "Settings", path: "/settings", icon: Settings },
  { name: "About", path: "/about", icon: CircleHelp },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">
          <Gamepad2 size={28} />
          <span>
            Oyin<span className="logo-accent">Lab</span>
          </span>
        </div>
        <div className="connection-status">
          {isOnline ? <Wifi size={18} /> : <WifiOff size={18} />}

          <div>
            <strong>{isOnline ? "Online" : "Offline"}</strong>
            <p>
              {isOnline
                ? "Internet connected"
                : "No internet connection"}
            </p>
          </div>

          <span
            className={`connection-dot ${
              isOnline ? "online" : "offline"
            }`}
          />
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "nav-item active" : "nav-item"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

      

        <div className="sidebar-bottom">
          <Link to="/profile" className="profile-link">
            <div className="profile-avatar">
              <UserRound size={20} />
            </div>

            <div className="profile-user-info">
              <strong>
                {user?.email?.split("@")[0] || "User"}
              </strong>
              <p>Game Developer</p>
            </div>
          </Link>

          <button
            className="logout-button"
            onClick={handleLogout}
            title="Log out"
          >
            <LogOut size={19} />
          </button>
        </div>

      

      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
