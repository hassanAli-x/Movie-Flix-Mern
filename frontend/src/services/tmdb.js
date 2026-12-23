import { API_URL } from "../utils/api";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/original";

export function getPosterUrl(path) {
  return path ? `${IMAGE_BASE}${path}` : "https://placehold.co/500x750?text=No+Image";
}

async function fetchWithProxy(proxyPath, tmdbPath, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const proxyUrl = `${API_URL}/api/movies${proxyPath}${qs ? `?${qs}` : ""}`;

  try {
    const res = await fetch(proxyUrl);
    if (res.ok) return res.json();
    if (res.status !== 503 || !API_KEY) {
      throw new Error("Failed to fetch movies");
    }
  } catch (err) {
    if (!API_KEY) throw err;
  }

  // Fallback to direct TMDB if backend TMDB_API_KEY is not configured yet
  const tmdbParams = new URLSearchParams({ ...params, api_key: API_KEY });
  const res = await fetch(`${TMDB_BASE}${tmdbPath}?${tmdbParams}`);
  if (!res.ok) throw new Error("Failed to fetch from TMDB");
  return res.json();
}

export async function getPopularMovies(page = 1) {
  return fetchWithProxy("/popular", "/movie/popular", { page: String(page) });
}

export async function searchMovies(query, page = 1) {
  return fetchWithProxy("/search", "/search/movie", {
    query,
    page: String(page),
  });
}

export async function getMovieById(id) {
  return fetchWithProxy(`/${id}`, `/movie/${id}`, {
    append_to_response: "videos,credits,watch/providers,recommendations",
  });
}

export async function getGenres() {
  const data = await fetchWithProxy("/genres", "/genre/movie/list");
  const genres = Array.isArray(data) ? [...data] : [...(data.genres || [])];
  if (!genres.some((g) => g.id === "anime")) {
    const animIdx = genres.findIndex((g) => g.id === 16);
    const animeGenre = { id: "anime", name: "Anime" };
    if (animIdx !== -1) genres.splice(animIdx + 1, 0, animeGenre);
    else genres.unshift(animeGenre);
  }
  return genres;
}

export async function discoverMovies({
  page = 1,
  genre = "",
  sortBy = "popularity.desc",
} = {}) {
  const params = {
    page: String(page),
    sortBy,
  };
  if (genre) params.genre = String(genre);

  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/api/movies/discover?${qs}`);
    if (res.ok) return res.json();
    if (res.status !== 503 || !API_KEY) {
      throw new Error("Failed to fetch movies");
    }
  } catch (err) {
    if (!API_KEY) throw err;
  }

  const tmdbParams = new URLSearchParams({
    api_key: API_KEY,
    page: String(page),
    sort_by: sortBy,
    include_adult: "false",
  });
  if (genre === "anime") {
    tmdbParams.set("with_genres", "16");
    tmdbParams.set("with_original_language", "ja");
  } else if (genre) {
    tmdbParams.set("with_genres", String(genre));
  }
  if (sortBy.startsWith("vote_average")) tmdbParams.set("vote_count.gte", "300");
  if (sortBy.startsWith("primary_release_date")) {
    tmdbParams.set("primary_release_date.lte", new Date().toISOString().slice(0, 10));
    tmdbParams.set("vote_count.gte", "20");
  }
  const res = await fetch(`${TMDB_BASE}/discover/movie?${tmdbParams}`);
  if (!res.ok) throw new Error("Failed to fetch movies");
  return res.json();
}
