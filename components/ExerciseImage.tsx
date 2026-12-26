import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing } from '@/constants/Theme';
import { getExerciseImageUrls, getExerciseThumbnailUrl } from '@/utils/exerciseImages';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ExerciseImageProps {
  images: string[];
  /** Show only the first image as a small thumbnail */
  mode?: 'thumbnail' | 'carousel';
  /** Height for the image container (default 200 for carousel, 60 for thumbnail) */
  height?: number;
}

/**
 * Displays exercise images using expo-image (with caching + transitions).
 *
 * - `thumbnail` mode: shows the first image as a small square (for cards)
 * - `carousel` mode: shows images with prev/next navigation (for detail screen)
 */
export function ExerciseImage({ images, mode = 'carousel', height }: ExerciseImageProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState(false);

  if (images.length === 0) {
    return <ImagePlaceholder mode={mode} height={height} />;
  }

  if (mode === 'thumbnail') {
    const url = getExerciseThumbnailUrl(images);
    const size = height ?? 60;
    return (
      <View style={[styles.thumbnailContainer, { width: size, height: size }]}>
        {error ? (
          <ImagePlaceholder mode="thumbnail" height={size} />
        ) : (
          <Image
            source={{ uri: url! }}
            style={{ width: size, height: size, borderRadius: radii.sm }}
            contentFit="cover"
            transition={250}
            onError={() => setError(true)}
            recyclingKey={url}
          />
        )}
      </View>
    );
  }

  // Carousel mode
  const urls = getExerciseImageUrls(images);
  const containerHeight = height ?? 200;

  return (
    <View style={[styles.carouselContainer, { height: containerHeight }]}>
      {error ? (
        <ImagePlaceholder mode="carousel" height={containerHeight} />
      ) : (
        <Image
          source={{ uri: urls[currentIndex] }}
          style={[styles.carouselImage, { height: containerHeight }]}
          contentFit="contain"
          transition={300}
          onError={() => setError(true)}
          recyclingKey={urls[currentIndex]}
        />
      )}

      {/* Navigation buttons */}
      {urls.length > 1 && !error && (
        <View style={styles.carouselNav}>
          <Pressable
            onPress={() => setCurrentIndex((i) => (i > 0 ? i - 1 : urls.length - 1))}
            style={styles.navButton}
            accessibilityRole="button"
            accessibilityLabel="Previous image"
          >
            <Ionicons name="chevron-back" size={18} color="#fff" />
          </Pressable>
          <Text style={[styles.imageCounter, { color: c.secondaryText }]}>
            {currentIndex + 1} / {urls.length}
          </Text>
          <Pressable
            onPress={() => setCurrentIndex((i) => (i < urls.length - 1 ? i + 1 : 0))}
            style={styles.navButton}
            accessibilityRole="button"
            accessibilityLabel="Next image"
          >
            <Ionicons name="chevron-forward" size={18} color="#fff" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function ImagePlaceholder({
  mode,
  height,
}: {
  mode: 'thumbnail' | 'carousel';
  height?: number;
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const size = mode === 'thumbnail' ? (height ?? 60) : undefined;
  const containerHeight = mode === 'carousel' ? (height ?? 200) : size;

  return (
    <View
      style={[
        styles.placeholder,
        mode === 'thumbnail'
          ? { width: size, height: size, borderRadius: radii.sm }
          : { height: containerHeight, borderRadius: radii.md },
        { backgroundColor: c.inputBackground },
      ]}
    >
      <Ionicons
        name="image-outline"
        size={mode === 'thumbnail' ? 20 : 32}
        color={c.tertiaryText}
      />
      {mode === 'carousel' && (
        <Text style={[styles.placeholderText, { color: c.tertiaryText }]}>
          No image available
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Thumbnail styles
  thumbnailContainer: {
    borderRadius: radii.sm,
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  // Carousel styles
  carouselContainer: {
    borderRadius: radii.md,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    position: 'relative',
  },
  carouselImage: {
    width: '100%',
    borderRadius: radii.md,
  },
  carouselNav: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageCounter: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Shared
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
});
