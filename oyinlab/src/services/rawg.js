
const API_KEY = import.meta.env.VITE_RAWG_API_KEY;
const BASE_URL = "https://api.rawg.io/api";

async function fetchRawg(endpoint, params = {}, signal) {
  if (!API_KEY) {
    throw new Error("RAWG API key is missing. Check your .env file.");
  }

  const query = new URLSearchParams({
    key: API_KEY,
    ...params,
  });

  const response = await fetch(
    `${BASE_URL}/${endpoint}?${query.toString()}`,
    { signal }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("RAWG API error:", response.status, errorText);

    throw new Error(
      `RAWG API error: ${response.status}. ${errorText}`
    );
  }

  return response.json();
}

export async function getGames({
  search = "",
  genre = "",
  platform = "",
  store = "",
  tag = "",
  dates = "",
  ordering = "-rating",
  page = 1,
  pageSize = 12,
  signal,
} = {}) {
  const params = {
    page: String(page),
    page_size: String(pageSize),
    ordering,
  };

  if (search.trim()) params.search = search.trim();
  if (genre) params.genres = genre;
  if (platform) params.platforms = platform;
  if (store) params.stores = store;
  if (tag) params.tags = tag;
  if (dates) params.dates = dates;

  return fetchRawg("games", params, signal);
}

export async function getGenres({ signal } = {}) {
  return fetchRawg("genres", { page_size: "40" }, signal);
}

export async function getPlatforms({ signal } = {}) {
  return fetchRawg("platforms", { page_size: "40" }, signal);
}

export async function getStores({ signal } = {}) {
  return fetchRawg("stores", { page_size: "40" }, signal);
}

export async function getTags({ signal } = {}) {
  return fetchRawg("tags", { page_size: "40" }, signal);
}
