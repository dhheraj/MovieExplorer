import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { tmdbApi, Movie } from '../services/tmdb';
import { Colors } from '../theme/colors';
import MovieCard from '../components/MovieCard';
import { RootStackParamList } from '../navigation/AppNavigator';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errorType, setErrorType] = useState<string | null>(null);

  const fetchMovies = useCallback(async (pageNum: number, refreshing: boolean = false) => {
    try {
      if (pageNum === 1 && !refreshing) setIsLoading(true);
      setErrorType(null);

      const response = await tmdbApi.getPopularMovies(pageNum);
      
      setMovies((prev) => (pageNum === 1 ? response.results : [...prev, ...response.results]));
      setTotalPages(response.total_pages);
      setPage(pageNum);
    } catch (error: any) {
      console.error('Error fetching popular movies:', error);
      if (error.message === 'API_KEYS_MISSING') {
        setErrorType('API_KEYS_MISSING');
      } else {
        setErrorType(error.message || 'Something went wrong');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies(1);
  }, [fetchMovies]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchMovies(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && page < totalPages && !isLoading) {
      setIsLoadingMore(true);
      fetchMovies(page + 1);
    }
  };

  const handleMoviePress = (movie: Movie) => {
    navigation.navigate('MovieDetails', {
      movieId: movie.id,
      movieTitle: movie.title,
    });
  };

  if (errorType === 'API_KEYS_MISSING') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>🎬 Setup Required</Text>
          <Text style={styles.errorText}>
            Please configure your TMDB API credentials to explore movies.
          </Text>
          <View style={styles.instructionsBox}>
            <Text style={styles.instructionStep}>
              1. Open <Text style={styles.codeText}>src/config/api.ts</Text>
            </Text>
            <Text style={styles.instructionStep}>
              2. Paste your TMDB Access Token into{' '}
              <Text style={styles.codeText}>ACCESS_TOKEN</Text> or API Key into{' '}
              <Text style={styles.codeText}>API_KEY</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchMovies(1)}>
            <Text style={styles.retryButtonText}>Refresh & Check Key</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CINE<Text style={styles.accentText}>FLIX</Text></Text>
        <Text style={styles.headerSubtitle}>Discover popular movies</Text>
      </View>

      {isLoading && movies.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Fetching popular titles...</Text>
        </View>
      ) : errorType ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorType}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchMovies(1)}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={movies}
          renderItem={({ item }) => (
            <MovieCard movie={item} onPress={() => handleMoviePress(item)} />
          )}
          keyExtractor={(item) => `${item.id}-${item.title}`}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={() =>
            isLoadingMore ? (
              <ActivityIndicator style={styles.loaderMore} size="small" color={Colors.accent} />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  accentText: {
    color: Colors.accent,
  },
  headerSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  listContent: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  loaderMore: {
    marginVertical: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  instructionsBox: {
    backgroundColor: Colors.cardBackground,
    padding: 16,
    borderRadius: 8,
    width: '100%',
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: Colors.divider,
  },
  instructionStep: {
    color: Colors.textPrimary,
    fontSize: 13,
    marginBottom: 10,
    lineHeight: 18,
  },
  codeText: {
    color: Colors.accent,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default HomeScreen;
