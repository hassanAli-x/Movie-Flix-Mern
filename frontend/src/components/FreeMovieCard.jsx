import { Link } from "react-router-dom";
import { Play } from "lucide-react";

function FreeMovieCard({ movie }) {
  return (
    <Link
      to={`/free-movie/${encodeURIComponent(movie.id)}`}
      className="group bg-zinc-900/70 border border-white/5 rounded-2xl overflow-hidden shadow-lg hover:border-emerald-500/40 hover:shadow-2xl hover:shadow-black/50 hover:-translate-y-1 transition-all duration-300 relative flex flex-col"
    >
      <div className="relative block aspect-[2/3] overflow-hidden bg-zinc-800">
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = "https://placehold.co/500x750?text=Free+Movie";
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-black/30 opacity-60 group-hover:opacity-90 transition-opacity" />

        <div className="absolute top-3 left-3 flex items-center gap-1 bg-emerald-600/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-white uppercase tracking-wide">
          Free Full Movie
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="p-3.5 rounded-full bg-emerald-600 text-white shadow-xl">
            <Play size={22} className="fill-white" />
          </span>
        </div>

        <span className="absolute bottom-3 left-3 right-3 text-xs font-medium text-emerald-300 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          Watch Now →
        </span>
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <h3 className="text-zinc-100 font-semibold text-sm sm:text-base truncate group-hover:text-emerald-400 transition">
          {movie.title}
        </h3>
        <p className="text-zinc-500 text-xs mt-1">{movie.year || "Public Domain"}</p>
      </div>
    </Link>
  );
}

export default FreeMovieCard;
