import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { tmdbApi, Movie } from '../services/tmdb';
import { Colors } from '../theme/colors';
import MovieCard from '../components/MovieCard';
import useDebounce from '../hooks/useDebounce';
import { SearchIcon } from '../components/SvgIcons';
import { RootStackParamList } from '../navigation/AppNavigator';

type SearchScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export const SearchScreen: React.FC = () => {
  const navigation = useNavigation<SearchScreenNavigationProp>();
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, 500);

  // Erase previous search when user focuses on the search screen
  useFocusEffect(
    useCallback(() => {
      setQuery('');
      setMovies([]);
      setIsLoading(false);
      setIsLoadingMore(false);
    }, [])
  );

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim()) {
      setIsLoading(true);
    } else {
      setIsLoading(false);
      setMovies([]);
    }
  };

  const performSearch = useCallback(async (searchQuery: string, pageNum: number) => {
    if (!searchQuery.trim()) {
      setMovies([]);
      setIsLoading(false);
      setIsLoadingMore(false);
      return;
    }

    try {
      if (pageNum === 1) setIsLoading(true);
      setErrorMsg(null);

      const response = await tmdbApi.searchMovies(searchQuery, pageNum);

      setMovies((prev) => (pageNum === 1 ? response.results : [...prev, ...response.results]));
      setTotalPages(response.total_pages);
      setPage(pageNum);
    } catch (error: any) {
      console.error('Error searching movies:', error);
      setErrorMsg(error.message === 'API_KEYS_MISSING' ? 'Setup Required' : error.message || 'Search failed');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  // Execute search when debounced query changes
  useEffect(() => {
    performSearch(debouncedQuery, 1);
  }, [debouncedQuery, performSearch]);

  const handleLoadMore = () => {
    if (!isLoadingMore && page < totalPages && !isLoading && query.trim()) {
      setIsLoadingMore(true);
      performSearch(query, page + 1);
    }
  };

  const handleMoviePress = (movie: Movie) => {
    navigation.navigate('MovieDetails', {
      movieId: movie.id,
      movieTitle: movie.title,
    });
  };

  const clearSearch = () => {
    setQuery('');
    setMovies([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <SearchIcon color={Colors.placeholder} size={20} />
          <TextInput
            style={styles.input}
            placeholder="Search movies..."
            placeholderTextColor={Colors.placeholder}
            value={query}
            onChangeText={handleQueryChange}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Text style={styles.clearText}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading ? (
        <Pressable style={styles.loadingContainer} onPress={Keyboard.dismiss}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.infoText}>Searching database...</Text>
        </Pressable>
      ) : errorMsg ? (
        <Pressable style={styles.centerContainer} onPress={Keyboard.dismiss}>
          <Text style={styles.errorText}>
            {errorMsg === 'Setup Required'
              ? 'Please configure TMDB API Key in config/api.ts'
              : errorMsg}
          </Text>
        </Pressable>
      ) : movies.length === 0 ? (
        <Pressable style={styles.centerContainer} onPress={Keyboard.dismiss}>
          <Text style={styles.welcomeEmoji}>{query.trim() ? '🔍' : '🍿'}</Text>
          <Text style={styles.centerTitle}>
            {query.trim() ? 'No Results Found' : 'Find Your Next Favorite'}
          </Text>
          <Text style={styles.centerSubtitle}>
            {query.trim()
              ? `We couldn't find anything matching "${query}"`
              : 'Enter a movie title or keyword to explore details'}
          </Text>
          {!query.trim() && (
            <View style={styles.genresWrapper}>
              <Text style={styles.genresTitle}>Popular Genres</Text>
              <View style={styles.genresList}>
                {['Action', 'Comedy', 'Sci-Fi', 'Drama', 'Horror', 'Romance', 'Thriller', 'Animation'].map((genre) => (
                  <TouchableOpacity
                    key={genre}
                    style={styles.genreChip}
                    onPress={() => handleQueryChange(genre)}
                  >
                    <Text style={styles.genreChipText}>{genre}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </Pressable>
      ) : (
        <FlatList
          data={movies}
          renderItem={({ item }) => (
            <MovieCard movie={item} onPress={() => handleMoviePress(item)} />
          )}
          keyExtractor={(item) => `${item.id}-${item.title}`}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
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
  searchBarContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    marginLeft: 8,
    paddingVertical: 8,
  },
  clearButton: {
    paddingHorizontal: 8,
  },
  clearText: {
    color: Colors.textSecondary,
    fontSize: 22,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: {
    color: Colors.textSecondary,
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  loaderMore: {
    marginVertical: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  welcomeEmoji: {
    fontSize: 54,
    marginBottom: 16,
  },
  centerTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  centerSubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
  genresWrapper: {
    marginTop: 32,
    alignItems: 'center',
    width: '100%',
  },
  genresTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  genresList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  genreChip: {
    backgroundColor: 'rgba(69, 162, 158, 0.15)',
    borderWidth: 0.5,
    borderColor: 'rgba(69, 162, 158, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    margin: 6,
  },
  genreChipText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SearchScreen;
