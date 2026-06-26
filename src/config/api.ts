// TMDB API Configurations
// Replace the placeholder below with your TMDB API Read Access Token (v4 auth) or API Key (v3 auth)
export const TMDB_CONFIG = {
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p',
  
  // Use a Bearer Access Token (v4 auth) or normal API Key (v3 auth)
  // Get yours from: https://www.themoviedb.org/settings/api
  ACCESS_TOKEN: 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwNDNiNjYxMWFlOWMwMDkyZmQ3NDRlYzhiYzExMmFkZSIsIm5iZiI6MTc4MjQ1OTU4My42OTkwMDAxLCJzdWIiOiI2YTNlMmNiZmViYTk1YTc3MzU3M2QwNjciLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.Nv3YSWSPk8_eC0BR88RYS611ml91ptswSv0yGGim20A', 
  API_KEY: '043b6611ae9c0092fd744ec8bc112ade', // Fallback API key if not using Access Token
};

export const getImageUrl = (path: string | null | undefined, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500') => {
  if (!path) return 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=500&auto=format&fit=crop'; // High-quality movie fallback placeholder
  return `${TMDB_CONFIG.IMAGE_BASE_URL}/${size}${path}`;
};
