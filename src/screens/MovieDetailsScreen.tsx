import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { tmdbApi, MovieDetail, CastMember, Movie } from '../services/tmdb';
import { Colors } from '../theme/colors';
import { getImageUrl } from '../config/api';
import { useFavorites } from '../context/FavoritesContext';
import { BackIcon, HeartIcon, StarIcon, ClockIcon, CalendarIcon } from '../components/SvgIcons';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width } = Dimensions.get('window');

type MovieDetailsRouteProp = RouteProp<RootStackParamList, 'MovieDetails'>;

export const MovieDetailsScreen: React.FC = () => {
  const route = useRoute<MovieDetailsRouteProp>();
  const navigation = useNavigation();
  const { movieId } = route.params;

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [similarMovies, setSimilarMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  const favorited = movie ? isFavorite(movie.id) : false;

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const [detailsData, creditsData, similarData] = await Promise.all([
          tmdbApi.getMovieDetails(movieId),
          tmdbApi.getMovieCredits(movieId),
          tmdbApi.getSimilarMovies(movieId),
        ]);

        setMovie(detailsData);
        setCast(creditsData.cast || []);
        setSimilarMovies(similarData.results || []);
      } catch (err: any) {
        console.error('Error loading movie details:', err);
        setError(err.message || 'Failed to load movie details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [movieId]);

  const handleFavoriteToggle = async () => {
    if (!movie) return;

    if (favorited) {
      await removeFromFavorites(movie.id);
    } else {
      // Cast MovieDetail to Movie for storage
      await addToFavorites({
        id: movie.id,
        title: movie.title,
        original_title: movie.original_title,
        overview: movie.overview,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        genre_ids: movie.genres.map((g) => g.id),
      });
    }
  };

  const formatRuntime = (minutes: number) => {
    if (!minutes) return 'N/A';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (error || !movie) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <TouchableOpacity style={styles.backButtonInline} onPress={() => navigation.goBack()}>
          <BackIcon size={20} color={Colors.textPrimary} />
          <Text style={styles.backButtonInlineText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.errorContent}>
          <Text style={styles.errorText}>{error || 'Movie details not found.'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header controls Overlay */}
      <SafeAreaView style={styles.headerOverlay}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
            <BackIcon size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={handleFavoriteToggle}>
            <HeartIcon size={24} color={favorited ? Colors.danger : Colors.textPrimary} filled={favorited} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Backdrop Banner */}
        <View style={styles.backdropContainer}>
          <Image
            source={{ uri: getImageUrl(movie.backdrop_path, 'w780') }}
            style={styles.backdropImage}
            resizeMode="cover"
          />
          <View style={styles.gradientOverlay} />
        </View>

        {/* Poster & Main Header Info */}
        <View style={styles.mainInfoContainer}>
          <Image
            source={{ uri: getImageUrl(movie.poster_path, 'w342') }}
            style={styles.posterImage}
            resizeMode="cover"
          />
          <View style={styles.headerMeta}>
            <Text style={styles.title}>{movie.title}</Text>
            {movie.tagline ? <Text style={styles.tagline}>"{movie.tagline}"</Text> : null}
            
            {/* Quick stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <StarIcon size={14} color={Colors.rating} />
                <Text style={styles.statText}>
                  {movie.vote_average ? movie.vote_average.toFixed(1) : '0.0'}
                </Text>
              </View>
              <View style={styles.statItem}>
                <ClockIcon size={14} color={Colors.accent} />
                <Text style={styles.statText}>{formatRuntime(movie.runtime)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Movie Info Details */}
        <View style={styles.detailsBody}>
          {/* Release Date */}
          <View style={styles.infoMetaRow}>
            <CalendarIcon size={16} color={Colors.textSecondary} />
            <Text style={styles.infoMetaText}>
              Released: {new Date(movie.release_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          {/* Genres List */}
          <View style={styles.genresContainer}>
            {movie.genres.map((genre) => (
              <View key={genre.id} style={styles.genreTag}>
                <Text style={styles.genreText}>{genre.name}</Text>
              </View>
            ))}
          </View>

          {/* Overview */}
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.overview}>{movie.overview || 'No overview available.'}</Text>

          {/* Cast Members */}
          {cast.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Cast</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
                {cast.slice(0, 10).map((item) => (
                  <View key={item.id} style={styles.castCard}>
                    <Image
                      source={{
                        uri: item.profile_path
                          ? getImageUrl(item.profile_path, 'w185')
                          : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150',
                      }}
                      style={styles.castImage}
                    />
                    <Text style={styles.castName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.castCharacter} numberOfLines={1}>{item.character}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Similar Movies */}
          {similarMovies.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>You Might Also Like</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similarList}>
                {similarMovies.slice(0, 10).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.similarCard}
                    onPress={() => {
                      // Navigate to details page for the similar movie
                      navigation.navigate('MovieDetails' as any, {
                        movieId: item.id,
                        movieTitle: item.title,
                      });
                    }}
                  >
                    <Image
                      source={{ uri: getImageUrl(item.poster_path, 'w185') }}
                      style={styles.similarPoster}
                      resizeMode="cover"
                    />
                    <Text style={styles.similarTitle} numberOfLines={1}>{item.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButtonInline: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  backButtonInlineText: {
    color: Colors.textPrimary,
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '600',
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'transparent',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 8 : 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(11, 12, 16, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  backdropContainer: {
    width: '100%',
    height: 250,
  },
  backdropImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 12, 16, 0.4)',
  },
  mainInfoContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -60,
  },
  posterImage: {
    width: 110,
    height: 160,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.divider,
    backgroundColor: Colors.cardBackground,
  },
  headerMeta: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 26,
    marginBottom: 4,
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginRight: 10,
    borderWidth: 0.5,
    borderColor: Colors.divider,
  },
  statText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  detailsBody: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  infoMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoMetaText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginLeft: 8,
    fontWeight: '500',
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  genreTag: {
    backgroundColor: 'rgba(69, 162, 158, 0.15)',
    borderWidth: 0.5,
    borderColor: 'rgba(69, 162, 158, 0.3)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  genreText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  overview: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  castList: {
    paddingVertical: 8,
  },
  castCard: {
    width: 80,
    marginRight: 14,
    alignItems: 'center',
  },
  castImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.cardBackground,
    marginBottom: 6,
  },
  castName: {
    color: Colors.textPrimary,
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    width: '100%',
  },
  castCharacter: {
    color: Colors.textSecondary,
    fontSize: 9,
    textAlign: 'center',
    width: '100%',
  },
  similarList: {
    paddingVertical: 8,
  },
  similarCard: {
    width: 100,
    marginRight: 12,
  },
  similarPoster: {
    width: 100,
    height: 140,
    borderRadius: 8,
    backgroundColor: Colors.cardBackground,
    marginBottom: 6,
  },
  similarTitle: {
    color: Colors.textPrimary,
    fontSize: 11,
    fontWeight: '600',
    width: '100%',
  },
});

export default MovieDetailsScreen;
