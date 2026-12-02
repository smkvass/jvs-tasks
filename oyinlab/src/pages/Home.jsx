import { ArrowRight, Gamepad2, Layers3, UsersRound, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import "./InfoPages.css";

export default function Home() {
  return (
    <main className="info-page home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow">YOUR GAME STUDIO, IN SYNC</p>
          <h1>Make the next great game <span>together.</span></h1>
          <p>Keep your game ideas, team and production tasks moving in the same direction.</p>
          <div className="home-actions">
            <Link className="create-button" to="/dashboard">Open studio <ArrowRight size={17} /></Link>
            <Link className="home-secondary-link" to="/about">How OyinLab works</Link>
          </div>
        </div>
        <div className="home-orbit" aria-hidden="true">
          <span className="orbit-ring orbit-ring-one" />
          <span className="orbit-ring orbit-ring-two" />
          <span className="orbit-glow" />
          <Gamepad2 className="orbit-gamepad" size={82} strokeWidth={1.4} />
          <span className="orbit-spark orbit-spark-one">✦</span>
          <span className="orbit-spark orbit-spark-two">✧</span>
        </div>
      </section>

      <section className="home-pillars" aria-label="OyinLab features">
        <article><span><Gamepad2 size={19} /></span><h2>Game catalog</h2><p>Discover games and gather inspiration for your next project.</p></article>
        <article><span><UsersRound size={19} /></span><h2>One team</h2><p>Keep developer assignments and team workload visible.</p></article>
        <article><span><Layers3 size={19} /></span><h2>Clear progress</h2><p>Connect every task to a game and track the work as it moves.</p></article>
      </section>

      <div className="home-bottom-link"><Zap size={16} /> Your studio overview is ready <Link to="/dashboard">Go to Dashboard <ArrowRight size={15} /></Link></div>
    </main>
  );
}
