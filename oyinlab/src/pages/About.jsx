import { ArrowRight, Compass, Gamepad2, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import "./InfoPages.css";

const steps = [
  { number: "01", icon: Gamepad2, title: "Choose a game", copy: "Explore the RAWG catalog and pick the project your team wants to build around." },
  { number: "02", icon: UsersRound, title: "Bring in your team", copy: "Add developers and keep roles and assignments together in one studio workspace." },
  { number: "03", icon: Compass, title: "Move work forward", copy: "Create tasks linked to a game, assign an owner, and watch the project progress." },
];

export default function About() {
  return (
    <main className="info-page about-page">
      <header className="info-page-header">
        <p className="eyebrow">ABOUT OYINLAB</p>
        <h1>A calmer way to build games.</h1>
        <p>OyinLab brings a game catalog, a small studio team and day-to-day production work into one connected workspace.</p>
      </header>
      <section className="about-steps">
        {steps.map(({ number, icon: Icon, title, copy }) => (
          <article className="about-step-card" key={number}>
            <div className="about-step-top"><span>{number}</span><Icon size={21} /></div>
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </section>
      <section className="about-note">
        <div><span className="about-note-icon"><Compass size={22} /></span><div><h2>Made for connected work</h2><p>Every project task can point to a game and a developer, so progress is visible across the studio.</p></div></div>
        <Link to="/dashboard">Explore the dashboard <ArrowRight size={16} /></Link>
      </section>
    </main>
  );
}
