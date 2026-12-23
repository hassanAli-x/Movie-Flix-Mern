import { Link, useNavigate } from "react-router-dom";
import { Heart, Play, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { getPosterUrl } from "../services/tmdb";

function MovieCard({ movie, onWatchTrailer }) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const favorited = isFavorite(movie.id);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    toggleFavorite(movie.id);
  };

  return (
    <div className="group bg-zinc-900/70 border border-white/5 rounded-2xl overflow-hidden shadow-lg hover:border-white/15 hover:shadow-2xl hover:shadow-black/50 hover:-translate-y-1 transition-all duration-300 relative flex flex-col">
      <Link to={`/movie/${movie.id}`} className="relative block aspect-[2/3] overflow-hidden bg-zinc-800">
        <img
          src={getPosterUrl(movie.poster_path)}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-black/30 opacity-60 group-hover:opacity-90 transition-opacity" />

        {movie.vote_average > 0 && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-zinc-950/75 backdrop-blur-md border border-white/10 px-2 py-1 rounded-lg text-xs font-semibold text-amber-400">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            {movie.vote_average.toFixed(1)}
          </div>
        )}

        <span className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white/90 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          View Details →
        </span>
      </Link>

      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        {onWatchTrailer && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onWatchTrailer(movie);
            }}
            aria-label={`Watch ${movie.title} trailer`}
            title="Watch Trailer"
            className="bg-zinc-950/70 backdrop-blur-md border border-white/10 rounded-full p-2 text-white/90 hover:bg-red-600 hover:border-red-500 hover:scale-110 active:scale-95 transition"
          >
            <Play size={16} className="fill-white" />
          </button>
        )}

        <button
          onClick={handleFavoriteClick}
          aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
          className="bg-zinc-950/70 backdrop-blur-md border border-white/10 rounded-full p-2 hover:bg-zinc-900 hover:scale-110 active:scale-95 transition"
        >
          <Heart
            size={17}
            className={favorited ? "fill-red-500 text-red-500" : "text-white/90"}
          />
        </button>
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <Link to={`/movie/${movie.id}`}>
          <h3 className="text-zinc-100 font-semibold text-sm sm:text-base truncate group-hover:text-red-400 transition">
            {movie.title}
          </h3>
        </Link>
        <p className="text-zinc-500 text-xs mt-1">
          {movie.release_date?.slice(0, 4) || "TBA"}
        </p>
      </div>
    </div>
  );
}

export default MovieCard;
