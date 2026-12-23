import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { API_URL } from "../utils/api";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      if (!user) {
        setFavorites([]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/api/favorites`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load favorites");
        const data = await res.json();
        setFavorites(data);
      } catch (err) {
        console.error(err);
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, [user]);

  const toggleFavorite = async (movieId) => {
    if (!user) return;

    const wasFavorite = favorites.includes(movieId);
    setFavorites((prev) =>
      wasFavorite ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );

    try {
      const res = await fetch(`${API_URL}/api/favorites/toggle`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });

      if (!res.ok) throw new Error("Failed to update favorite");

      const data = await res.json();
      setFavorites(data);
    } catch (err) {
      console.error(err);
      setFavorites((prev) =>
        wasFavorite ? [...prev, movieId] : prev.filter((id) => id !== movieId)
      );
    }
  };

  const isFavorite = (movieId) => favorites.includes(movieId);

  return (
    <FavoritesContext.Provider value={{ favorites, loading, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  return useContext(FavoritesContext);
}
