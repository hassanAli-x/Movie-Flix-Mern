import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, ExternalLink, Heart, Play, Star, Tv } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { getMovieById, getPosterUrl } from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import TrailerModal from "../components/TrailerModal";

const VIDEO_TYPE_ORDER = {
  Trailer: 0,
  Teaser: 1,
  Clip: 2,
  Featurette: 3,
  "Behind the Scenes": 4,
};

function ProviderRow({ label, items, badgeClass }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {items.map((provider) => (
          <div
            key={provider.provider_id}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border ${badgeClass}`}
          >
            {provider.logo_path && (
              <img
                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                alt={provider.provider_name}
                className="w-6 h-6 rounded-md object-cover"
              />
            )}
            <span className="text-xs font-medium text-zinc-100">
              {provider.provider_name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [movie, setMovie] = useState(null);
  const [selectedVideoKey, setSelectedVideoKey] = useState("");
  const [trailerMovie, setTrailerMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    async function loadMovie() {
      setLoading(true);
      setError("");
      setSelectedVideoKey("");
      try {
        const data = await getMovieById(id);
        setMovie(data);
      } catch {
        setError("Couldn't load this movie.");
      } finally {
        setLoading(false);
      }
    }
    loadMovie();
  }, [id]);

  const videos = useMemo(() => {
    const yt = (movie?.videos?.results || []).filter((v) => v.site === "YouTube");
    return [...yt].sort(
      (a, b) => (VIDEO_TYPE_ORDER[a.type] ?? 99) - (VIDEO_TYPE_ORDER[b.type] ?? 99)
    );
  }, [movie]);

  const activeVideo =
    videos.find((v) => v.key === selectedVideoKey) || videos[0] || null;

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 px-6 py-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse mt-12">
          <div className="w-full aspect-[2/3] bg-zinc-800 rounded-2xl md:col-span-1" />
          <div className="md:col-span-2 space-y-4">
            <div className="h-10 bg-zinc-800 rounded-xl w-3/4" />
            <div className="h-5 bg-zinc-800 rounded-xl w-1/2" />
            <div className="h-28 bg-zinc-800 rounded-xl w-full" />
            <div className="h-12 bg-zinc-800 rounded-xl w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-zinc-300 text-lg">{error || "Movie not found."}</p>
        <button
          onClick={() => navigate(-1)}
          className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-sm transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  const favorited = isFavorite(movie.id);

  const handleFavoriteClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    toggleFavorite(movie.id);
  };

  const providerResults = movie["watch/providers"]?.results || {};
  const watchRegion = providerResults.US ? "US" : Object.keys(providerResults)[0];
  const providers = watchRegion ? providerResults[watchRegion] : null;
  const freeProviders = [
    ...(providers?.free || []),
    ...(providers?.ads || []),
  ].filter(
    (p, idx, arr) => arr.findIndex((x) => x.provider_id === p.provider_id) === idx
  );
  const hasAnyProviders =
    freeProviders.length > 0 ||
    (providers?.flatrate?.length || 0) > 0 ||
    (providers?.rent?.length || 0) > 0 ||
    (providers?.buy?.length || 0) > 0;

  const cast = movie.credits?.cast?.slice(0, 8) || [];
  const recommendations = movie.recommendations?.results?.slice(0, 10) || [];

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <div className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden">
        <img
          src={getPosterUrl(movie.backdrop_path || movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/30" />

        <div className="absolute top-6 left-4 sm:left-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 bg-zinc-950/70 backdrop-blur-md border border-white/10 text-zinc-200 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 -mt-36 sm:-mt-44 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <img
            src={getPosterUrl(movie.poster_path)}
            alt={movie.title}
            className="w-56 sm:w-64 md:w-full mx-auto rounded-2xl shadow-2xl border border-white/10 md:col-span-1"
          />

          <div className="md:col-span-2 pt-2 md:pt-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-zinc-400 italic mt-2 text-sm sm:text-base">
                "{movie.tagline}"
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300 mt-4 mb-5">
              {movie.release_date && (
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 border border-white/10 px-3 py-1 rounded-lg">
                  <Calendar size={14} className="text-zinc-400" />
                  {movie.release_date.slice(0, 4)}
                </span>
              )}
              {movie.runtime > 0 && (
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 border border-white/10 px-3 py-1 rounded-lg">
                  <Clock size={14} className="text-zinc-400" />
                  {movie.runtime} min
                </span>
              )}
              {movie.vote_average > 0 && (
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 border border-white/10 px-3 py-1 rounded-lg text-amber-400 font-semibold">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {movie.vote_average.toFixed(1)}
                </span>
              )}
            </div>

            {movie.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map((g) => (
                  <span
                    key={g.id}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-300"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            <p className="text-zinc-300 leading-relaxed mb-8 text-base">
              {movie.overview}
            </p>

            <button
              onClick={handleFavoriteClick}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition ${
                favorited
                  ? "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/25"
                  : "bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-white"
              }`}
            >
              <Heart size={19} className={favorited ? "fill-white" : ""} />
              {favorited ? "Remove from Favorites" : "Add to Favorites"}
            </button>
          </div>
        </div>

        {hasAnyProviders && (
          <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Tv size={20} className="text-red-400" />
                <h2 className="text-xl font-bold text-white">
                  Where to Watch {watchRegion ? `(${watchRegion})` : ""}
                </h2>
              </div>
              {providers?.link && (
                <a
                  href={providers.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition"
                >
                  Open on TMDB / JustWatch
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ProviderRow
                label="Free / Ad-Supported"
                items={freeProviders}
                badgeClass="bg-emerald-600/15 border-emerald-500/30"
              />
              <ProviderRow
                label="Subscription Streaming"
                items={providers?.flatrate}
                badgeClass="bg-zinc-800/80 border-white/10"
              />
              <ProviderRow
                label="Rent"
                items={providers?.rent}
                badgeClass="bg-zinc-800/80 border-white/10"
              />
              <ProviderRow
                label="Buy"
                items={providers?.buy}
                badgeClass="bg-zinc-800/80 border-white/10"
              />
            </div>
          </div>
        )}

        {activeVideo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold text-white">
                Trailers & Videos
              </h2>
              <span className="text-xs text-zinc-400">
                {videos.length} {videos.length === 1 ? "video" : "videos"} available
              </span>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
              <iframe
                key={activeVideo.key}
                src={`https://www.youtube.com/embed/${activeVideo.key}`}
                title={activeVideo.name}
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            {videos.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {videos.map((v) => {
                  const isActive = v.key === activeVideo.key;
                  return (
                    <button
                      key={v.id || v.key}
                      onClick={() => setSelectedVideoKey(v.key)}
                      className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                        isActive
                          ? "bg-red-600 border-red-500 text-white shadow-md shadow-red-600/20"
                          : "bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                      }`}
                    >
                      <Play size={12} className={isActive ? "fill-white" : ""} />
                      <span className="opacity-75">{v.type}:</span>
                      <span className="max-w-[180px] truncate">{v.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {cast.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Top Cast</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {cast.map((person) => (
                <div
                  key={person.id}
                  className="bg-zinc-900/70 border border-white/5 rounded-2xl p-3 flex items-center gap-3 hover:border-white/15 transition"
                >
                  {person.profile_path ? (
                    <img
                      src={getPosterUrl(person.profile_path)}
                      alt={person.name}
                      className="w-12 h-12 rounded-full object-cover shrink-0 bg-zinc-800"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0 text-sm font-bold text-zinc-400">
                      {person.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">
                      {person.name}
                    </p>
                    <p className="text-zinc-400 text-xs truncate">
                      {person.character}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">More Like This</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {recommendations.map((rec) => (
                <MovieCard
                  key={rec.id}
                  movie={rec}
                  onWatchTrailer={setTrailerMovie}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </div>
  );
}

export default MovieDetail;
