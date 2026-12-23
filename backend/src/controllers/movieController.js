const TMDB_BASE = "https://api.themoviedb.org/3";
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data, ttlMs) {
  if (cache.size > 500) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

async function fetchTmdb(path, params = {}, ttlMs = 5 * 60 * 1000, timeoutMs = 10000) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    const err = new Error("TMDB_API_KEY is not configured on the server");
    err.status = 503;
    throw err;
  }

  const searchParams = new URLSearchParams({ ...params, api_key: apiKey });
  const cacheKey = `${path}?${new URLSearchParams(params).toString()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${TMDB_BASE}${path}?${searchParams}`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const err = new Error("Failed to fetch from TMDB");
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  setCached(cacheKey, data, ttlMs);
  return data;
}

exports.getPopular = async (req, res, next) => {
  try {
    const page = String(Math.max(1, Number(req.query.page) || 1));
    res.json(await fetchTmdb("/movie/popular", { page }));
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const query = String(req.query.query || "").trim();
    if (!query) return res.json({ results: [], page: 1, total_pages: 1 });
    const page = String(Math.max(1, Number(req.query.page) || 1));
    res.json(await fetchTmdb("/search/movie", { query, page }));
  } catch (err) {
    next(err);
  }
};

exports.getGenres = async (req, res, next) => {
  try {
    const data = await fetchTmdb("/genre/movie/list", {}, 60 * 60 * 1000);
    const genres = [...(data.genres || [])];
    const animIdx = genres.findIndex((g) => g.id === 16);
    const animeGenre = { id: "anime", name: "Anime" };
    if (animIdx !== -1) {
      genres.splice(animIdx + 1, 0, animeGenre);
    } else {
      genres.unshift(animeGenre);
    }
    res.json(genres);
  } catch (err) {
    next(err);
  }
};

exports.discover = async (req, res, next) => {
  try {
    const page = String(Math.max(1, Number(req.query.page) || 1));
    const sortBy = String(req.query.sortBy || "popularity.desc");
    const genre = req.query.genre ? String(req.query.genre) : "";

    const params = {
      page,
      sort_by: sortBy,
      include_adult: "false",
    };
    if (genre === "anime") {
      params.with_genres = "16";
      params.with_original_language = "ja";
    } else if (genre) {
      params.with_genres = genre;
    }
    if (sortBy.startsWith("vote_average")) params["vote_count.gte"] = "300";
    if (sortBy.startsWith("primary_release_date")) {
      params["primary_release_date.lte"] = new Date().toISOString().slice(0, 10);
      params["vote_count.gte"] = "20";
    }

    res.json(await fetchTmdb("/discover/movie", params));
  } catch (err) {
    next(err);
  }
};

exports.getMovieById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid movie id" });
    }
    res.json(
      await fetchTmdb(
        `/movie/${id}`,
        { append_to_response: "videos,credits,watch/providers,recommendations" },
        10 * 60 * 1000
      )
    );
  } catch (err) {
    next(err);
  }
};

const ADULT_KEYWORD_RE =
  /\b(sex|porn|porno|pornography|erotic|erotica|xxx|nudist|nude|adult|stag|burlesque|strip|fetish|nsfw)\b/i;

function isAdultContent({ title = "", description = "", subject = "", identifier = "" }) {
  const subj = Array.isArray(subject) ? subject.join(" ") : String(subject || "");
  const desc = Array.isArray(description) ? description.join(" ") : String(description || "");
  return (
    ADULT_KEYWORD_RE.test(String(title)) ||
    ADULT_KEYWORD_RE.test(String(identifier).replace(/[_-]/g, " ")) ||
    ADULT_KEYWORD_RE.test(subj) ||
    ADULT_KEYWORD_RE.test(desc)
  );
}

async function resolveHighResPoster(title, year, fallbackUrl) {
  if (!process.env.TMDB_API_KEY || !title) return fallbackUrl;
  const cleanTitle = String(title)
    .replace(/\([^)]*\)|\[[^\]]*\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleanTitle) return fallbackUrl;

  try {
    if (year && /^\d{4}$/.test(String(year))) {
      const withYear = await fetchTmdb(
        "/search/movie",
        { query: cleanTitle, year: String(year), include_adult: "false" },
        60 * 60 * 1000,
        4000
      );
      const match = (withYear?.results || []).find((m) => !m.adult && m.poster_path);
      if (match) return `https://image.tmdb.org/t/p/w500${match.poster_path}`;
    }

    const withoutYear = await fetchTmdb(
      "/search/movie",
      { query: cleanTitle, include_adult: "false" },
      60 * 60 * 1000,
      4000
    );
    const match = (withoutYear?.results || []).find((m) => !m.adult && m.poster_path);
    return match
      ? `https://image.tmdb.org/t/p/w500${match.poster_path}`
      : fallbackUrl;
  } catch {
    return fallbackUrl;
  }
}

async function fetchFreeMoviesPage({ page = 1, query = "" }) {
  const cacheKey = `free:list:${page}:${query}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const baseFilter =
    "collection:(feature_films) AND mediatype:(movies) AND format:(MPEG4)" +
    " AND NOT subject:(adult OR erotica OR pornography OR xxx OR sex OR exploitation OR nudist)" +
    " AND NOT title:(sex OR porn OR erotica OR xxx OR nude OR nudist OR stag)";
  const safeQuery = query.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, " ").replace(/\s+/g, " ").trim();
  if (safeQuery && ADULT_KEYWORD_RE.test(safeQuery)) {
    return { results: [], page, total_pages: 1 };
  }
  const fullQuery = safeQuery ? `${baseFilter} AND (${safeQuery})` : baseFilter;

  const params = new URLSearchParams({
    q: fullQuery,
    "fl[]": "identifier,title,year,description,subject,downloads",
    "sort[]": "downloads desc",
    rows: "20",
    page: String(page),
    output: "json",
  });

  const response = await fetch(`https://archive.org/advancedsearch.php?${params}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch free movies from Internet Archive");
  }

  const data = await response.json();
  const docs = (data?.response?.docs || []).filter(
    (doc) =>
      !isAdultContent({
        title: doc.title,
        description: doc.description,
        subject: doc.subject,
        identifier: doc.identifier,
      })
  );
  const numFound = data?.response?.numFound || 0;

  const results = await Promise.all(
    docs.map(async (doc) => {
      const title = doc.title || doc.identifier;
      const year = doc.year ? String(doc.year) : "";
      const archivePoster = `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`;
      const poster = await resolveHighResPoster(title, year, archivePoster);
      return {
        id: doc.identifier,
        title,
        year,
        description: Array.isArray(doc.description)
          ? doc.description[0]
          : doc.description || "",
        poster,
        downloads: doc.downloads || 0,
      };
    })
  );

  const payload = {
    results,
    page,
    total_pages: Math.max(1, Math.ceil(numFound / 20)),
  };

  setCached(cacheKey, payload, 60 * 60 * 1000);
  return payload;
}

exports.warmFreeMoviesCache = () => {
  fetchFreeMoviesPage({ page: 1, query: "" }).catch(() => {});
};

exports.getFreeMovies = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const query = String(req.query.query || "").trim();
    res.json(await fetchFreeMoviesPage({ page, query }));
  } catch (err) {
    next(err);
  }
};

exports.getFreeMovieById = async (req, res, next) => {
  try {
    const identifier = String(req.params.identifier || "").trim();
    if (!identifier || !/^[a-zA-Z0-9._-]+$/.test(identifier)) {
      return res.status(400).json({ message: "Invalid movie identifier" });
    }

    const cacheKey = `free:detail:${identifier}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const response = await fetch(
      `https://archive.org/metadata/${encodeURIComponent(identifier)}`,
      { signal: AbortSignal.timeout(10000) }
    );
    if (!response.ok) {
      throw new Error("Failed to fetch movie metadata");
    }

    const data = await response.json();
    const meta = data?.metadata || {};
    if (
      isAdultContent({
        title: meta.title,
        description: meta.description,
        subject: meta.subject,
        identifier,
      })
    ) {
      return res.status(404).json({ message: "Movie not available" });
    }
    const files = Array.isArray(data?.files) ? data.files : [];

    // Prefer h.264 / MPEG4 files sorted by size (largest is typically the full movie)
    const mp4Files = files
      .filter((f) => f.name && f.name.toLowerCase().endsWith(".mp4"))
      .sort((a, b) => Number(b.size || 0) - Number(a.size || 0));

    const bestFile = mp4Files[0];
    const streamUrl = bestFile
      ? `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(bestFile.name)}`
      : null;

    const title = meta.title || identifier;
    const year = meta.year ? String(meta.year) : "";
    const archivePoster = `https://archive.org/services/img/${encodeURIComponent(identifier)}`;
    const poster = await resolveHighResPoster(title, year, archivePoster);

    const payload = {
      id: identifier,
      title,
      year,
      creator: Array.isArray(meta.creator) ? meta.creator.join(", ") : meta.creator || "",
      description: Array.isArray(meta.description)
        ? meta.description[0]
        : meta.description || "",
      poster,
      streamUrl,
      archiveUrl: `https://archive.org/details/${encodeURIComponent(identifier)}`,
    };

    setCached(cacheKey, payload, 30 * 60 * 1000);
    res.json(payload);
  } catch (err) {
    next(err);
  }
};
