
import { useEffect, useState } from "react";
import { Heart, Star, Gamepad2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getFavorites,
  removeFavorite,
} from "../services/favorites";
import { auth } from "../services/firebase-app.js";
import { useAuth } from "../context/useAuth.js";
import "./Favorites.css";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;

    async function loadFavorites() {
      try {
        const data = await getFavorites(user.uid);
        if (active) setFavorites(data);
      } catch (err) {
        if (active) setError(err.message || "Could not load favorites.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFavorites();
    return () => { active = false; };
  }, [user?.uid]);

  async function handleRemove(favoriteId) {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Please sign in again to update favorites.");
      await removeFavorite(favoriteId, user.uid);
      setFavorites((current) =>
        current.filter((item) => item.id !== favoriteId)
      );
      setSuccessMessage("Removed from your saved games.");
      setError("");
    } catch (err) {
      setError(err.message || "Could not remove favorite.");
    }
  }

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h1>Favorite Games</h1>
          <p>Your personal collection of favorite games.</p>
        </div>

        <div className="favorites-count">
          <Heart size={18} />
          {favorites.length} Games
        </div>
      </div>

      {error && <p className="favorites-error">{error}</p>}
      {successMessage && <p className="favorites-success" role="status" aria-live="polite">{successMessage}</p>}

      {loading ? (
        <div className="favorites-message">
          Loading your favorites...
        </div>
      ) : favorites.length === 0 ? (
        <div className="favorites-empty">
          <Heart size={40} />
          <h3>No favorites yet</h3>
          <p>Explore the game catalog and save games you like.</p>
          <Link to="/games" className="favorites-explore">
            Explore Games
          </Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((game) => (
            <div className="favorite-card" key={game.id}>
              <div className="favorite-image">
                {game.backgroundImage ? (
                  <img
                    src={game.backgroundImage}
                    alt={game.name}
                  />
                ) : (
                  <Gamepad2 size={40} />
                )}

                <button
                  className="favorite-remove"
                  onClick={() => handleRemove(game.id)}
                  title="Remove from favorites"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="favorite-content">
                <div className="favorite-rating">
                  <Star size={15} fill="currentColor" />
                  {game.rating || "No rating"}
                </div>

                <h3>{game.name}</h3>

                <Link
                  to={`/games/${game.gameId}`}
                  className="favorite-details"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
