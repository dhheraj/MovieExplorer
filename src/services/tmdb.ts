import { TMDB_CONFIG } from '../config/api';

export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetail extends Movie {
  genres: Genre[];
  runtime: number;
  tagline: string;
  status: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface MovieCredits {
  id: number;
  cast: CastMember[];
}

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
}

// Universal fetch wrapper supporting Bearer token (preferred) and API Key
const fetchFromTMDB = async <T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> => {
  const { BASE_URL, ACCESS_TOKEN, API_KEY } = TMDB_CONFIG;
  
  if (!ACCESS_TOKEN && !API_KEY) {
    throw new Error('API_KEYS_MISSING');
  }

  // Build Query Parameters
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    queryParams.append(key, String(val));
  });

  // If using older v3 API Key, append to URL
  if (API_KEY && !ACCESS_TOKEN) {
    queryParams.append('api_key', API_KEY);
  }

  const url = `${BASE_URL}${endpoint}?${queryParams.toString()}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // If using v4 Bearer Token
  if (ACCESS_TOKEN) {
    headers['Authorization'] = `Bearer ${ACCESS_TOKEN.trim()}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.status_message || `HTTP error! Status: ${response.status}`);
  }

  return response.json() as Promise<T>;
};

export const tmdbApi = {
  // Screen 1: Fetch Popular Movies
  getPopularMovies: async (page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number }> => {
    return fetchFromTMDB<{ results: Movie[]; page: number; total_pages: number }>('/movie/popular', { page });
  },

  // Screen 2: Search Movies
  searchMovies: async (query: string, page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number }> => {
    if (!query.trim()) return { results: [], page: 1, total_pages: 1 };
    return fetchFromTMDB<{ results: Movie[]; page: number; total_pages: number }>('/search/movie', {
      query: query.trim(),
      page,
    });
  },

  // Screen 3: Fetch Movie Details
  getMovieDetails: async (movieId: number): Promise<MovieDetail> => {
    return fetchFromTMDB<MovieDetail>(`/movie/${movieId}`);
  },

  // Fetch Movie Credits (Cast)
  getMovieCredits: async (movieId: number): Promise<MovieCredits> => {
    return fetchFromTMDB<MovieCredits>(`/movie/${movieId}/credits`);
  },

  // Fetch Similar Movies
  getSimilarMovies: async (movieId: number, page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number }> => {
    return fetchFromTMDB<{ results: Movie[]; page: number; total_pages: number }>(`/movie/${movieId}/similar`, { page });
  },
};
