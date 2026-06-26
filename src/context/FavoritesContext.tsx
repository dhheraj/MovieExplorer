import React, { createContext, useContext, useState, useEffect } from 'react';
import { Movie } from '../services/tmdb';
import { favoritesStorage } from '../services/favorites';

interface FavoritesContextType {
  favorites: Movie[];
  addToFavorites: (movie: Movie) => Promise<void>;
  removeFromFavorites: (movieId: number) => Promise<void>;
  isFavorite: (movieId: number) => boolean;
  isLoading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load favorites on startup
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const list = await favoritesStorage.getFavorites();
        setFavorites(list);
      } catch (err) {
        console.error('Failed to load favorites in context:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadFavorites();
  }, []);

  const addToFavorites = async (movie: Movie) => {
    try {
      const updated = await favoritesStorage.addFavorite(movie);
      setFavorites(updated);
    } catch (err) {
      console.error('Failed to add favorite:', err);
    }
  };

  const removeFromFavorites = async (movieId: number) => {
    try {
      const updated = await favoritesStorage.removeFavorite(movieId);
      setFavorites(updated);
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  const isFavorite = (movieId: number) => {
    return favorites.some((m) => m.id === movieId);
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite,
        isLoading,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
