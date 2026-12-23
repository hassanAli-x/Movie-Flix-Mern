import { Heart, LogOut, Play, Search, User, X } from "lucide-react";
import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function Navbar({
  searchQuery,
  onSearchChange,
  user,
  favoritesCount = 0,
  showFavoritesOnly = false,
  onToggleFavorites,
  showFreeMovies = false,
  onToggleFreeMovies,
  onGoHome,
  onLogout,
}) {
  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          onClick={onGoHome}
          className="flex items-center shrink-0 group"
        >
          <BrandLogo />
        </Link>

        <div className="relative flex-1 min-w-[200px] max-w-md order-3 sm:order-2 w-full sm:w-auto">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search movies by title..."
            className="w-full rounded-xl bg-zinc-900/90 border border-white/10 pl-10 pr-9 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/25 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 order-2 sm:order-3">
          {onGoHome && (
            <button
              onClick={onGoHome}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition ${
                !showFreeMovies && !showFavoritesOnly
                  ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/20"
                  : "bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              Home
            </button>
          )}

          {onToggleFreeMovies && (
            <button
              onClick={onToggleFreeMovies}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition ${
                showFreeMovies
                  ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                  : "bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <Play
                size={15}
                className={showFreeMovies ? "fill-white" : "text-emerald-400"}
              />
              <span className="hidden sm:inline">Free Movies</span>
            </button>
          )}

          {user ? (
            <>
              {onToggleFavorites && (
                <button
                  onClick={onToggleFavorites}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition ${
                    showFavoritesOnly
                      ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/20"
                      : "bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  }`}
                >
                  <Heart
                    size={16}
                    className={showFavoritesOnly ? "fill-white" : "text-red-500"}
                  />
                  <span className="hidden sm:inline">Favorites</span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-md ${
                      showFavoritesOnly ? "bg-white/20 text-white" : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {favoritesCount}
                  </span>
                </button>
              )}

              <Link
                to="/account"
                title="Account Settings"
                className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white px-3.5 py-2 rounded-xl text-sm font-medium transition"
              >
                <User size={16} className="text-zinc-400" />
                <span className="hidden md:inline max-w-[110px] truncate">
                  {user.name || user.username}
                </span>
              </Link>

              {onLogout && (
                <button
                  onClick={onLogout}
                  title="Logout"
                  className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white px-3.5 py-2 rounded-xl text-sm font-medium transition"
                >
                  <LogOut size={16} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-zinc-300 hover:text-white text-sm font-medium px-3 py-2 rounded-xl hover:bg-white/5 transition"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-lg shadow-red-600/20 transition"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
