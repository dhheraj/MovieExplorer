import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';
import { getImageUrl } from '../config/api';
import { Movie } from '../services/tmdb';
import { StarIcon } from './SvgIcons';

interface MovieCardProps {
  movie: Movie;
  onPress: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onPress }) => {
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear().toString()
    : 'Unknown';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <Image
        source={{ uri: getImageUrl(movie.poster_path, 'w342') }}
        style={styles.poster}
        resizeMode="cover"
      />
      <View style={styles.ratingBadge}>
        <StarIcon size={12} color={Colors.rating} />
        <Text style={styles.ratingText}>{rating}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {movie.title}
        </Text>
        <Text style={styles.year}>{releaseYear}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: '48%',
    margin: 8,
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
    minHeight: 280,
  },
  poster: {
    width: '100%',
    aspectRatio: 2 / 3,
    backgroundColor: Colors.divider,
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(11, 12, 16, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(102, 252, 241, 0.4)',
  },
  ratingText: {
    color: Colors.textPrimary,
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  infoContainer: {
    padding: 10,
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  year: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '500',
  },
});

export default MovieCard;
