/**
 * AGS Thangamaligai — Home Component: BannerCarousel
 *
 * Horizontal auto-scrolling banner with jewellery imagery.
 * Uses FlatList with pagingEnabled + dot indicator.
 * Falls back to a rich colored background when no image is provided.
 */

import React, { memo, useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  ViewToken,
} from 'react-native';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Radius,
  Spacing,
} from '../../../constants';
import type { HomeBanner } from '../types/home.types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface BannerCarouselProps {
  banners: HomeBanner[];
  autoPlayInterval?: number;
}

// ─── Sub-component: Banner Slide ──────────────────────────────────────────────

const BANNER_HEIGHT = 180;

interface BannerSlideProps {
  item: HomeBanner;
  width: number;
}

const BannerSlide = memo<BannerSlideProps>(({ item, width }) => (
  <View style={[styles.slide, { width, backgroundColor: item.backgroundColor }]}>
    {/* Decorative pattern overlay */}
    <View style={[styles.slideOverlay, { backgroundColor: item.overlayColor }]} />

    {/* Decorative circles (mock jewellery visual) */}
    <View style={styles.decorCircleLg} />
    <View style={styles.decorCircleSm} />

    {/* Content */}
    <View style={styles.slideContent}>
      <View style={styles.goldAccentLine} />
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
    </View>
  </View>
));
BannerSlide.displayName = 'BannerSlide';

// ─── Sub-component: Dot Indicator ────────────────────────────────────────────

interface DotIndicatorProps {
  count: number;
  activeIndex: number;
}

const DotIndicator = memo<DotIndicatorProps>(({ count, activeIndex }) => (
  <View style={styles.dots}>
    {Array.from({ length: count }).map((_, i) => (
      <View
        key={i}
        style={[
          styles.dot,
          i === activeIndex ? styles.dotActive : styles.dotInactive,
        ]}
      />
    ))}
  </View>
));
DotIndicator.displayName = 'DotIndicator';

// ─── Main Component ───────────────────────────────────────────────────────────

export const BannerCarousel = memo<BannerCarouselProps>(({
  banners,
  autoPlayInterval = 3500,
}) => {
  const { width: screenWidth } = useWindowDimensions();
  const slideWidth = screenWidth - Spacing[4] * 2; // account for screen padding
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<HomeBanner>>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  // Auto-play
  useEffect(() => {
    if (banners.length <= 1) return;
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % banners.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, autoPlayInterval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [banners.length, autoPlayInterval]);

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={slideWidth}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => (
          <BannerSlide item={item} width={slideWidth} />
        )}
        style={styles.list}
        contentContainerStyle={{ gap: 0 }}
      />
      {banners.length > 1 && (
        <DotIndicator count={banners.length} activeIndex={activeIndex} />
      )}
    </View>
  );
});

BannerCarousel.displayName = 'BannerCarousel';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  list: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  slide: {
    height: BANNER_HEIGHT,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  slideOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  // Decorative background circles
  decorCircleLg: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(201,146,10,0.12)',
    top: -60,
    right: -40,
  },
  decorCircleSm: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: 20,
    right: 80,
  },
  slideContent: {
    padding: Spacing[5],
    paddingBottom: Spacing[4],
  },
  goldAccentLine: {
    width: 32,
    height: 2.5,
    backgroundColor: Colors.gold.goldLight,
    borderRadius: Radius.full,
    marginBottom: Spacing[2],
  },
  slideTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    letterSpacing: 0.2,
  },
  slideSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  // Dots
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing[2],
    gap: Spacing[1],
  },
  dot: {
    height: 6,
    borderRadius: Radius.full,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.brand.primary,
  },
  dotInactive: {
    width: 6,
    backgroundColor: Colors.neutral.gray400,
  },
});

export default BannerCarousel;
