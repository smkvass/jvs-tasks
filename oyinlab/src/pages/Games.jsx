
import { useEffect, useState } from "react";
import {
  Search,
  Gamepad2,
  Star,
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import {
  getGenres,
  getPlatforms,
  getStores,
  getTags,
} from "../services/rawg.js";

import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "../services/favorites.js";

import { auth } from "../services/firebase-app.js";
import useDebounce from "../hooks/useDebounce.js";
import useGames from "../hooks/useGames.js";

import "./Games.css";

export default function Games() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [stores, setStores] = useState([]);
  const [tags, setTags] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const platform = searchParams.get("platform") || "";
  const store = searchParams.get("store") || "";
  const tag = searchParams.get("tag") || "";
  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const ordering = searchParams.get("ordering") || "-added";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const requestedPageSize = Number(searchParams.get("page_size"));
  const pageSize = [12, 24, 40].includes(requestedPageSize) ? requestedPageSize : 12;

  const [favoriteMessage, setFavoriteMessage] = useState("");
  const [filtersError, setFiltersError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const debouncedSearch = useDebounce(search, 400);

  const { games, count, loading, error, loadGames } = useGames();

  function updateFilter(name, value, { keepPage = false, pushHistory = false } = {}) {
    const params = new URLSearchParams(searchParams);
    if (value && !(name === "page_size" && Number(value) === 12)) {
      params.set(name, String(value));
    } else {
      params.delete(name);
    }
    if (!keepPage && name !== "page") params.delete("page");
    setSearchParams(params, { replace: !pushHistory });
  }

  // Load filter options
  useEffect(() => {
    async function loadFilters() {
      try {
        setFiltersError("");

        const [genreData, platformData, storeData, tagData] =
          await Promise.all([
            getGenres(),
            getPlatforms(),
            getStores(),
            getTags(),
          ]);

        setGenres(genreData.results || []);
        setPlatforms(platformData.results || []);
        setStores(storeData.results || []);
        setTags(tagData.results || []);
      } catch (err) {
        setFiltersError(err.message || "Could not load filter options.");
      }
    }

    loadFilters();
  }, []);

  // Load favorites
  useEffect(() => {
    async function loadFavorites() {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const data = await getFavorites(user.uid);
        setFavorites(data);
      } catch (err) {
        console.error("Favorites loading error:", err);
      }
    }

    loadFavorites();
  }, []);

  // Fetch games from RAWG API
  useEffect(() => {
    const dates = fromDate || toDate
      ? `${fromDate || "1970-01-01"},${toDate || "2099-12-31"}`
      : "";

    const request = loadGames({
      search: debouncedSearch,
      genre,
      platform,
      store,
      tag,
      dates,
      ordering,
      page,
      pageSize,
    });

    return () => {
      request.abort();
    };
  }, [
    loadGames,
    debouncedSearch,
    genre,
    platform,
    store,
    tag,
    fromDate,
    toDate,
    ordering,
    page,
    pageSize,
    retryCount,
  ]);

  // Toggle favorite
  async function toggleFavorite(game) {
    try {
      const user = auth.currentUser;

      if (!user) {
        setFavoriteMessage("Please log in to save favorites.");
        return;
      }

      const existing = favorites.find(
        (item) => item.gameId === game.id
      );

      if (existing) {
        await removeFavorite(existing.id, user.uid);

        setFavorites((current) =>
          current.filter((item) => item.id !== existing.id)
        );

        setFavoriteMessage("Removed from favorites.");
      } else {
        await addFavorite(game, user.uid);

        const updatedFavorites = await getFavorites(user.uid);
        setFavorites(updatedFavorites);

        setFavoriteMessage("Added to favorites!");
      }
    } catch (err) {
      setFavoriteMessage(
        err.message || "Could not update favorites."
      );
    }
  }

  function handleRetry() {
    setRetryCount((current) => current + 1);
  }

  const totalPages = Math.ceil(count / pageSize);

  return (
    <div className="games-page">
      <div className="games-header">
        <div>
          <span className="eyebrow">DISCOVER YOUR NEXT GAME</span>
          <h1>Game Library</h1>
          <p className="games-description">
            Explore games, discover new worlds and save your favorites.
          </p>
        </div>
      </div>

      <section className="games-filter-panel" aria-label="Game search and filters">
        <div className="games-toolbar">
        <div className="games-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search games..."
            value={search}
            onChange={(event) => {
              updateFilter("search", event.target.value);
            }}
          />
        </div>

        <label className="games-filter-field games-sort-field">
          <span>Sort by</span>
          <select
            value={ordering}
            onChange={(event) => {
              updateFilter("ordering", event.target.value);
            }}
          >
            <option value="-added">Most Popular</option>
            <option value="-rating">Highest Rated</option>
            <option value="-released">Newest Releases</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        </div>

        <div className="games-controls">

        <label className="games-filter-field">
          <span>Genre</span>
        <select
          value={genre}
          onChange={(event) => {
            updateFilter("genre", event.target.value);
          }}
        >
          <option value="">All Genres</option>
          {genres.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        </label>

        <label className="games-filter-field">
          <span>Platform</span>
        <select
          value={platform}
          onChange={(event) => {
            updateFilter("platform", event.target.value);
          }}
        >
          <option value="">All Platforms</option>
          {platforms.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        </label>

        <label className="games-filter-field">
          <span>Store</span>
        <select
          value={store}
          onChange={(event) => {
            updateFilter("store", event.target.value);
          }}
        >
          <option value="">All Stores</option>
          {stores.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        </label>

        <label className="games-filter-field">
          <span>Tag</span>
        <select
          value={tag}
          onChange={(event) => {
            updateFilter("tag", event.target.value);
          }}
        >
          <option value="">All Tags</option>
          {tags.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        </label>

        <label className="games-filter-field">
          <span>Per page</span>
          <select
            value={pageSize}
            onChange={(event) => {
              updateFilter("page_size", event.target.value);
            }}
          >
            <option value={12}>12 games</option>
            <option value={24}>24 games</option>
            <option value={40}>40 games</option>
          </select>
        </label>

        <div className="games-date-filter">
          <label>
            From
            <input
              type="date"
              value={fromDate}
              onChange={(event) => {
                updateFilter("from", event.target.value);
              }}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => {
                updateFilter("to", event.target.value);
              }}
            />
          </label>
        </div>

      </div>
      </section>

      {filtersError && (
        <p className="games-error">{filtersError}</p>
      )}

      {favoriteMessage && (
        <p className="favorite-message">{favoriteMessage}</p>
      )}

      {error ? (
        <div className="games-error">
          <p>{error}</p>
          <button onClick={handleRetry}>Try Again</button>
        </div>
      ) : loading ? (
        <div className="games-loading">Loading games...</div>
      ) : games.length === 0 ? (
        <div className="games-empty">
          <Gamepad2 size={40} />
          <h3>No games found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="games-grid">
            {games.map((game) => {
              const isFavorite = favorites.some(
                (item) => item.gameId === game.id
              );

              return (
                <article className="game-card" key={game.id}>
                  <div className="game-image-wrapper">
                    {game.background_image ? (
                      <img
                        src={game.background_image}
                        alt={game.name}
                        className="game-image"
                      />
                    ) : (
                      <div className="game-image-placeholder">
                        <Gamepad2 size={40} />
                      </div>
                    )}

                    <button
                      className={`favorite-button ${
                        isFavorite ? "is-favorite" : ""
                      }`}
                      onClick={() => toggleFavorite(game)}
                      title={
                        isFavorite
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                    >
                      <Heart
                        size={19}
                        fill={isFavorite ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="game-card-content">
                    <div className="game-rating">
                      <Star size={15} fill="currentColor" />
                      <span>{game.rating || "N/A"}</span>
                    </div>

                    <h3>{game.name}</h3>

                    <p className="game-date">
                      Released: {game.released || "Unknown"}
                    </p>

                    <div className="game-genres">
                      {(game.genres || [])
                        .slice(0, 3)
                        .map((item) => (
                          <span key={item.id}>{item.name}</span>
                        ))}
                    </div>

                    <Link
                      to={`/games/${game.id}`}
                      className="game-details-link"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="games-pagination">
            <button
              onClick={() => updateFilter("page", String(page - 1), { keepPage: true, pushHistory: true })}
              disabled={page <= 1}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span>
              Page {page}
              {totalPages > 0 ? ` of ${totalPages}` : ""}
            </span>

            <button
              onClick={() => updateFilter("page", String(page + 1), { keepPage: true, pushHistory: true })}
              disabled={
                totalPages > 0
                  ? page >= totalPages
                  : games.length < pageSize
              }
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
