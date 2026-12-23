import { useEffect, useState } from "react";
import { ExternalLink, Film, X } from "lucide-react";
import { Link } from "react-router-dom";
import { getMovieById } from "../services/tmdb";

function TrailerModal({ movie, onClose }) {
  const [result, setResult] = useState({ movieId: null, video: null });

  useEffect(() => {
    if (!movie) return;

    let cancelled = false;

    getMovieById(movie.id)
      .then((data) => {
        if (cancelled) return;
        const yt = (data.videos?.results || []).filter((v) => v.site === "YouTube");
        const best =
          yt.find((v) => v.type === "Trailer") ||
          yt.find((v) => v.type === "Teaser") ||
          yt[0] ||
          null;
        setResult({ movieId: movie.id, video: best });
      })
      .catch(() => {
        if (!cancelled) setResult({ movieId: movie.id, video: null });
      });

    return () => {
      cancelled = true;
    };
  }, [movie]);

  useEffect(() => {
    if (!movie) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [movie, onClose]);

  if (!movie) return null;

  const loading = result.movieId !== movie.id;
  const video = loading ? null : result.video;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h3 className="text-white font-semibold truncate">{movie.title}</h3>
            {video && (
              <p className="text-xs text-zinc-400 truncate">
                {video.type} • {video.name}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/movie/${movie.id}`}
              onClick={onClose}
              className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition"
            >
              Details <ExternalLink size={12} />
            </Link>
            <button
              onClick={onClose}
              aria-label="Close trailer"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="aspect-video w-full bg-black flex items-center justify-center">
          {loading ? (
            <div className="w-full h-full bg-zinc-800 animate-pulse" />
          ) : video ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.key}?autoplay=1`}
              title={video.name}
              allow="autoplay; encrypted-media"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="text-center p-6 space-y-2">
              <Film size={32} className="mx-auto text-zinc-600" />
              <p className="text-zinc-400 text-sm">No trailer available for this title.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrailerModal;
