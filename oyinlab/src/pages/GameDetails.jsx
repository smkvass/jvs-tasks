import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Calendar,
  Clock3,
  ExternalLink,
  RotateCcw,
} from "lucide-react";

import "./GameDetails.css";

const API_KEY = import.meta.env.VITE_RAWG_API_KEY;

export default function GameDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGame() {
      setLoading(true);
      setError("");
      setGame(null);

      try {
        if (!API_KEY) {
          throw new Error("RAWG API key is missing.");
        }

        const response = await fetch(
          `https://api.rawg.io/api/games/${encodeURIComponent(id)}?key=${API_KEY}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Game not found."
              : "Could not load game details. Please try again."
          );
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setGame(data);
        }
      } catch (err) {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadGame();

    return () => controller.abort();
  }, [id, retry]);

  if (loading) {
    return (
      <div className="details-message">
        <p>Loading game details...</p>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="details-message">
        <p>{error || "Game not found."}</p>

        <button onClick={() => setRetry((value) => value + 1)}>
          <RotateCcw size={16} />
          Try Again
        </button>

        <button onClick={() => navigate("/games")}>
          Back to Games
        </button>
      </div>
    );
  }

  return (
    <div className="game-details">
      <button
        className="back-button"
        onClick={() => navigate("/games")}
      >
        <ArrowLeft size={18} />
        Back to Games
      </button>

      <div
        className="details-hero"
        style={{
          backgroundImage: `
            linear-gradient(90deg, #0d0d12 10%, rgba(13,13,18,0.4)),
            url(${game.background_image || ""})
          `,
        }}
      >
        <div className="details-content">
          <p className="eyebrow">GAME INFORMATION</p>

          <h1>{game.name}</h1>

          <div className="details-meta">
            <span>
              <Star size={16} />
              {game.rating || "N/A"}
            </span>

            <span>
              <Calendar size={16} />
              {game.released || "Unknown"}
            </span>

            <span>
              <Clock3 size={16} />
              {game.playtime || 0} hours
            </span>
          </div>
        </div>
      </div>

      <section className="details-section">
        <h2>About this game</h2>

        <p>
          {game.description_raw || "No description available."}
        </p>
      </section>

      <section className="details-section">
        <h2>Game Information</h2>

        <div className="details-tags">
          <span>
            Metacritic: {game.metacritic || "N/A"}
          </span>

          <span>
            Rating: {game.rating || "N/A"} / 5
          </span>

          <span>
            Released: {game.released || "Unknown"}
          </span>
        </div>

        {game.website && (
          <a
            className="game-website"
            href={game.website}
            target="_blank"
            rel="noreferrer"
          >
            Official Website
            <ExternalLink size={15} />
          </a>
        )}
      </section>

      <section className="details-section">
        <h2>Genres</h2>

        <div className="details-tags">
          {(game.genres || []).map((item) => (
            <span key={item.id}>{item.name}</span>
          ))}
        </div>
      </section>

      <section className="details-section">
        <h2>Platforms</h2>

        <div className="details-tags">
          {(game.platforms || []).map((item) => (
            <span key={item.platform.id}>
              {item.platform.name}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
