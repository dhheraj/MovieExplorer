import AsyncStorage from '@react-native-async-storage/async-storage';
import { Movie } from './tmdb';

const FAVORITES_KEY = '@movie_explorer_favorites';

export const favoritesStorage = {
  // Get all favorited movies
  getFavorites: async (): Promise<Movie[]> => {
    try {
      const data = await AsyncStorage.getItem(FAVORITES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return [];
    }
  },

  // Add a movie to favorites
  addFavorite: async (movie: Movie): Promise<Movie[]> => {
    try {
      const current = await favoritesStorage.getFavorites();
      const exists = current.some((m) => m.id === movie.id);
      if (exists) return current;

      const updated = [movie, ...current];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  },

  // Remove a movie from favorites
  removeFavorite: async (movieId: number): Promise<Movie[]> => {
    try {
      const current = await favoritesStorage.getFavorites();
      const updated = current.filter((m) => m.id !== movieId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  },

  // Check if a movie is favorited
  isFavorite: async (movieId: number): Promise<boolean> => {
    try {
      const current = await favoritesStorage.getFavorites();
      return current.some((m) => m.id === movieId);
    } catch (error) {
      console.error('Error checking favorite status:', error);
      return false;
    }
  },
};
