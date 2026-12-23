import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, ExternalLink, User } from "lucide-react";
import { getFreeMovieById } from "../services/freeMovies";

function FreeMovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMovie() {
      setLoading(true);
      setError("");
      try {
        const data = await getFreeMovieById(id);
        setMovie(data);
      } catch {
        setError("Couldn't load this movie.");
      } finally {
        setLoading(false);
      }
    }
    loadMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 px-6 py-10">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse mt-6">
          <div className="aspect-video w-full bg-zinc-800 rounded-2xl" />
          <div className="h-9 bg-zinc-800 rounded-xl w-1/2" />
          <div className="h-24 bg-zinc-800 rounded-xl w-full" />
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

  return (
    <div className="min-h-screen bg-zinc-950 px-4 sm:px-6 py-8 pb-16">
      <div className="max-w-5xl mx-auto space-y-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 px-4 py-2 rounded-xl text-sm font-medium transition"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {movie.streamUrl ? (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
            <video
              key={movie.streamUrl}
              src={movie.streamUrl}
              poster={movie.poster}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full"
            />
          </div>
        ) : (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 text-center space-y-4">
            <p className="text-zinc-300">
              No direct MP4 stream was found for this title, but you can watch it on Internet Archive.
            </p>
            <a
              href={movie.archiveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Watch on Internet Archive
              <ExternalLink size={16} />
            </a>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wide">
              Public Domain • Free
            </span>
            {movie.year && (
              <span className="inline-flex items-center gap-1.5 text-sm text-zinc-400">
                <Calendar size={14} />
                {movie.year}
              </span>
            )}
            {movie.creator && (
              <span className="inline-flex items-center gap-1.5 text-sm text-zinc-400">
                <User size={14} />
                {movie.creator}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-white">{movie.title}</h1>

          {movie.description && (
            <p className="text-zinc-300 leading-relaxed whitespace-pre-line">
              {movie.description.replace(/<[^>]+>/g, "")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default FreeMovieDetail;
