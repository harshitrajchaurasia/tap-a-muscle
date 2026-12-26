import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { spacing } from '@/constants/Theme';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';

interface YouTubeVideoCardProps {
  videoId: string | null;
}

export function YouTubeVideoCard({ videoId }: YouTubeVideoCardProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const playerWidth = width - 32; // 16px padding each side
  const playerHeight = Math.round(playerWidth * (9 / 16)); // 16:9 aspect ratio

  const onReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const onError = useCallback(() => {
    setHasError(true);
  }, []);

  if (!videoId) {
    return (
      <View
        style={[
          styles.card,
          styles.placeholder,
          { height: playerHeight, backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        <Text style={styles.placeholderIcon}>{'\uD83C\uDFA5'}</Text>
        <Text style={[styles.placeholderTitle, { color: c.text }]}>
          Video coming soon
        </Text>
        <Text style={[styles.placeholderSubtitle, { color: c.tertiaryText }]}>
          Follow the steps below to perform this exercise
        </Text>
      </View>
    );
  }

  if (hasError) {
    return (
      <View
        style={[
          styles.card,
          styles.placeholder,
          { height: playerHeight, backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        <Text style={styles.placeholderIcon}>{'\u26A0\uFE0F'}</Text>
        <Text style={[styles.placeholderTitle, { color: c.text }]}>
          Video unavailable
        </Text>
        <Text style={[styles.placeholderSubtitle, { color: c.tertiaryText }]}>
          Check your connection and try again
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Watch the movement
        </Text>
      </View>
      <View
        style={[
          styles.playerWrapper,
          { backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        {!isReady && (
          <View style={[styles.skeleton, { height: playerHeight, backgroundColor: c.skeleton }]}>
            <View style={[styles.skeletonPulse, { backgroundColor: c.skeletonHighlight }]} />
          </View>
        )}
        <YoutubePlayer
          height={playerHeight}
          width={playerWidth}
          videoId={videoId}
          onReady={onReady}
          onError={onError}
          webViewProps={{
            allowsInlineMediaPlayback: true,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  playerWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  skeleton: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  skeletonPulse: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  placeholder: {
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  placeholderIcon: {
    marginBottom: spacing.sm,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  placeholderSubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
});
