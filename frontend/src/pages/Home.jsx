import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, Film, Play, SlidersHorizontal, Star } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import Navbar from "../components/Navbar";
import MovieCard from "../components/MovieCard";
import FreeMovieCard from "../components/FreeMovieCard";
import TrailerModal from "../components/TrailerModal";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { getFreeMovies } from "../services/freeMovies";
import {
  getPopularMovies,
  searchMovies,
  discoverMovies,
  getGenres,
  getMovieById,
  getPosterUrl,
} from "../services/tmdb";

const DEFAULT_SORT = "popularity.desc";
const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Top rated" },
  { value: "primary_release_date.desc", label: "Newest first" },
  { value: "primary_release_date.asc", label: "Oldest first" },
];

function Home() {
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [sortBy, setSortBy] = useState(DEFAULT_SORT);

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showFreeMovies, setShowFreeMovies] = useState(false);
  const [trailerMovie, setTrailerMovie] = useState(null);
  const [favoriteMovies, setFavoriteMovies] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const observerRef = useRef(null);
  const favoriteCacheRef = useRef(new Map());

  const isFiltered = selectedGenre !== "" || sortBy !== DEFAULT_SORT;

  const resetFeed = () => {
    setMovies([]);
    setPage(1);
    setTotalPages(1);
  };

  useEffect(() => {
    getGenres().then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    if (showFavoritesOnly) return;

    let cancelled = false;

    async function loadMovies() {
      page === 1 ? setLoading(true) : setLoadingMore(true);
      setError("");
      try {
        let data;
        if (showFreeMovies) {
          data = await getFreeMovies({ page, query: searchQuery });
        } else if (searchQuery) {
          data = await searchMovies(searchQuery, page);
        } else if (selectedGenre !== "" || sortBy !== DEFAULT_SORT) {
          data = await discoverMovies({ page, genre: selectedGenre, sortBy });
        } else {
          data = await getPopularMovies(page);
        }

        if (cancelled) return;
        setMovies((prev) => {
          if (page === 1) return data.results;
          const seen = new Set(prev.map((m) => m.id));
          const fresh = data.results.filter((m) => !seen.has(m.id));
          return [...prev, ...fresh];
        });
        setTotalPages(data.total_pages);
      } catch {
        if (!cancelled) setError("Couldn't load movies. Check your API key and connection.");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    }

    const delay = setTimeout(loadMovies, page === 1 && searchQuery ? 350 : 0);
    return () => {
      cancelled = true;
      clearTimeout(delay);
    };
  }, [page, searchQuery, selectedGenre, sortBy, showFavoritesOnly, showFreeMovies]);

  useEffect(() => {
    if (!showFavoritesOnly) return;

    let cancelled = false;

    async function loadFavoriteMovies() {
      if (favorites.length === 0) {
        setFavoriteMovies([]);
        setLoadingFavorites(false);
        return;
      }

      const missingIds = favorites.filter((id) => !favoriteCacheRef.current.has(id));
      if (missingIds.length === 0) {
        setFavoriteMovies(
          favorites.map((id) => favoriteCacheRef.current.get(id)).filter(Boolean)
        );
        setLoadingFavorites(false);
        return;
      }

      setLoadingFavorites(true);
      setError("");
      try {
        const results = await Promise.all(
          missingIds.map((id) => getMovieById(id).catch(() => null))
        );
        if (cancelled) return;
        for (const movie of results) {
          if (movie) favoriteCacheRef.current.set(movie.id, movie);
        }
        setFavoriteMovies(
          favorites.map((id) => favoriteCacheRef.current.get(id)).filter(Boolean)
        );
      } catch {
        if (!cancelled) setError("Couldn't load favorite movies.");
      } finally {
        if (!cancelled) setLoadingFavorites(false);
      }
    }

    loadFavoriteMovies();
    return () => {
      cancelled = true;
    };
  }, [showFavoritesOnly, favorites]);

  const lastMovieRef = useCallback(
    (node) => {
      if (loading || loadingMore || showFavoritesOnly) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && page < totalPages) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loading, loadingMore, page, totalPages, showFavoritesOnly]
  );

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const clearFilters = () => {
    setSelectedGenre("");
    setSortBy(DEFAULT_SORT);
    resetFeed();
  };

  const goHome = () => {
    setShowFreeMovies(false);
    setShowFavoritesOnly(false);
    setSearchQuery("");
    setSelectedGenre("");
    setSortBy(DEFAULT_SORT);
    resetFeed();
  };

  const handleSearchChange = (q) => {
    setSearchQuery(q);
    if (!showFavoritesOnly) resetFeed();
  };

  const handleGenreChange = (genreId) => {
    setSelectedGenre(genreId);
    resetFeed();
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    resetFeed();
  };

  const featuredMovies = movies.slice(0, 5);
  const filteredFavorites = searchQuery.trim()
    ? favoriteMovies.filter((m) =>
        m.title?.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : favoriteMovies;
  const visibleMovies = showFavoritesOnly ? filteredFavorites : movies;
  const isLoadingCurrentView = showFavoritesOnly ? loadingFavorites : loading;
  const showFilterBar = !searchQuery && !showFavoritesOnly && !showFreeMovies;

  const headingText = showFavoritesOnly
    ? "My Favorites"
    : showFreeMovies
      ? searchQuery
        ? `Free Movies matching "${searchQuery}"`
        : "Free Full Movies"
      : searchQuery
        ? `Results for "${searchQuery}"`
        : user?.name
          ? `Welcome back, ${user.name}`
          : "Trending Movies";

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        user={user}
        favoritesCount={favorites.length}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavorites={() => {
          setShowFreeMovies(false);
          setShowFavoritesOnly((prev) => !prev);
        }}
        showFreeMovies={showFreeMovies}
        onToggleFreeMovies={() => {
          setShowFavoritesOnly(false);
          setShowFreeMovies((prev) => !prev);
          resetFeed();
        }}
        onGoHome={goHome}
        onLogout={handleLogout}
      />

      {!searchQuery && !showFavoritesOnly && !showFreeMovies && !isFiltered && featuredMovies.length > 0 && (
        <Swiper
          navigation={true}
          modules={[Navigation, Autoplay]}
          autoplay={{ delay: 4500, disableOnInteraction: false }}
          loop={true}
          className="mySwiper h-[420px] sm:h-[480px] md:h-[520px] w-full"
        >
          {featuredMovies.map((movie) => (
            <SwiperSlide key={movie.id}>
              <div className="relative h-full w-full">
                <img
                  src={getPosterUrl(movie.backdrop_path || movie.poster_path)}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/40 to-transparent" />

                <div className="absolute inset-0 max-w-7xl mx-auto px-6 flex items-end pb-12">
                  <div className="max-w-xl space-y-3">
                    <div className="flex items-center gap-2.5 text-xs font-semibold">
                      <span className="px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 uppercase tracking-wider">
                        Featured
                      </span>
                      {movie.release_date && (
                        <span className="text-zinc-300">{movie.release_date.slice(0, 4)}</span>
                      )}
                      {movie.vote_average > 0 && (
                        <span className="flex items-center gap-1 text-amber-400">
                          <Star size={13} className="fill-amber-400" />
                          {movie.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
                      {movie.title}
                    </h2>

                    <p className="text-zinc-300 text-sm sm:text-base line-clamp-2 leading-relaxed">
                      {movie.overview}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => setTrailerMovie(movie)}
                        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-red-600/25 transition"
                      >
                        <Play size={16} className="fill-white" />
                        Watch Trailer
                      </button>
                      <Link
                        to={`/movie/${movie.id}`}
                        className="inline-flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-white/15 text-white text-sm font-semibold px-5 py-2.5 rounded-xl backdrop-blur-md transition"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            {(showFavoritesOnly || showFreeMovies) && (
              <button
                onClick={goHome}
                className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white mb-2 transition"
              >
                <ArrowLeft size={15} />
                Back to Home
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{headingText}</h1>
            {showFavoritesOnly && (
              <p className="text-zinc-400 text-sm mt-1">
                {favorites.length} {favorites.length === 1 ? "movie" : "movies"} saved to your list
              </p>
            )}
            {showFreeMovies && (
              <p className="text-zinc-400 text-sm mt-1">
                Stream full-length public domain classics for free via Internet Archive
              </p>
            )}
          </div>

          {showFilterBar && (
            <div className="flex items-center gap-3">
              {isFiltered && (
                <button
                  onClick={clearFilters}
                  className="text-xs sm:text-sm text-red-400 hover:text-red-300 font-medium px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition"
                >
                  Clear filters
                </button>
              )}

              <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2">
                <SlidersHorizontal size={15} className="text-zinc-400" />
                <select
                  id="sort"
                  aria-label="Sort movies"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-transparent text-sm text-white outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-zinc-900">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {showFilterBar && genres.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
            <button
              onClick={() => handleGenreChange("")}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                selectedGenre === ""
                  ? "bg-red-600 border-red-500 text-white shadow-md shadow-red-600/20"
                  : "bg-zinc-900/80 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              All Genres
            </button>
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => handleGenreChange(g.id)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                  selectedGenre === g.id
                    ? "bg-red-600 border-red-500 text-white shadow-md shadow-red-600/20"
                    : "bg-zinc-900/80 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        )}

        {isLoadingCurrentView ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="bg-zinc-900/70 border border-white/5 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-[2/3] bg-zinc-800" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 bg-zinc-800 rounded w-3/4" />
                  <div className="h-3 bg-zinc-800 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-zinc-900/40 border border-white/5 rounded-2xl">
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        ) : visibleMovies.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/40 border border-white/5 rounded-2xl px-4">
            <Film size={40} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-zinc-300 font-medium text-lg">
              {showFavoritesOnly
                ? "Your favorites list is empty"
                : "No movies matched your search"}
            </p>
            <p className="text-zinc-500 text-sm mt-1 mb-5">
              {showFavoritesOnly
                ? "Tap the heart icon on any movie to save it here."
                : "Try adjusting your search or clearing active filters."}
            </p>
            {(showFavoritesOnly || showFreeMovies || isFiltered || searchQuery) && (
              <button
                onClick={() => {
                  setShowFavoritesOnly(false);
                  setShowFreeMovies(false);
                  setSearchQuery("");
                  clearFilters();
                }}
                className="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
              >
                Browse Popular Movies
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
              {visibleMovies.map((movie, index) => {
                const isLast = !showFavoritesOnly && index === visibleMovies.length - 1;
                return (
                  <div key={movie.id} ref={isLast ? lastMovieRef : null}>
                    {showFreeMovies ? (
                      <FreeMovieCard movie={movie} />
                    ) : (
                      <MovieCard movie={movie} onWatchTrailer={setTrailerMovie} />
                    )}
                  </div>
                );
              })}
            </div>

            {loadingMore && (
              <div className="flex justify-center mt-10">
                <span className="text-zinc-400 text-sm px-4 py-2 rounded-full bg-zinc-900 border border-white/10">
                  Loading more movies...
                </span>
              </div>
            )}
          </>
        )}
      </main>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </div>
  );
}

export default Home;
