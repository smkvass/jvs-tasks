import { ArrowLeft, Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import "./InfoPages.css";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-mark"><Gamepad2 size={30} /></div>
      <p className="eyebrow">404 · LOST IN THE BACKLOG</p>
      <h1>This level isn’t here.</h1>
      <p>The page may have moved, or the link may be out of date.</p>
      <Link to="/" className="create-button"><ArrowLeft size={17} /> Back to studio</Link>
    </main>
  );
}
