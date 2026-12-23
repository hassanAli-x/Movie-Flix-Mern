import { API_URL } from "../utils/api";

export async function getFreeMovies({ page = 1, query = "" } = {}) {
  const params = new URLSearchParams({ page: String(page) });
  if (query.trim()) params.set("query", query.trim());

  const res = await fetch(`${API_URL}/api/movies/free?${params}`);
  if (!res.ok) throw new Error("Failed to load free movies");
  return res.json();
}

export async function getFreeMovieById(identifier) {
  const res = await fetch(
    `${API_URL}/api/movies/free/${encodeURIComponent(identifier)}`
  );
  if (!res.ok) throw new Error("Failed to load movie");
  return res.json();
}
