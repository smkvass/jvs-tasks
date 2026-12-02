
import { useAuth } from "../context/useAuth.js";
import { UserRound, Mail, ShieldCheck } from "lucide-react";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="profile-page">
      <p className="eyebrow">ACCOUNT</p>
      <h1>My Profile</h1>
      <p className="profile-description">
        Manage your OyinLab account information.
      </p>

      <div className="profile-card">
        <div className="profile-large-avatar">
          <UserRound size={38} />
        </div>

        <h2>{user?.email?.split("@")[0] || "OyinLab User"}</h2>
        <p className="profile-role">Game Developer</p>

        <div className="profile-info">
          <div>
            <Mail size={19} />
            <span>Email</span>
            <strong>{user?.email}</strong>
          </div>

          <div>
            <ShieldCheck size={19} />
            <span>Account status</span>
            <strong>Authenticated</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
