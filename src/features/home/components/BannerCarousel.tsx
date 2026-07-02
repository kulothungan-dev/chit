/**
 * AGS Thangamaligai — Home Component: BannerCarousel
 *
 * Horizontal auto-scrolling banner with jewellery imagery.
 * Uses FlatList with pagingEnabled + dot indicator.
 * Displays background image, dark gradient overlay, and a premium "Shop Now" button.
 */

import React, { memo, useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  ViewToken,
  Image,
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

// ─── Sub-component: Banner Slide ──────────────────────────────────────────────

const BANNER_HEIGHT = 210;

interface BannerSlideProps {
  item: HomeBanner;
  width: number;
}

const BannerSlide = memo<BannerSlideProps>(({ item, width }) => (
  <View style={[styles.slide, { width, backgroundColor: item.backgroundColor }]}>
    {/* Background Image if available */}
    {item.imageSource && (
      <Image
        source={typeof item.imageSource === 'number' ? item.imageSource : { uri: item.imageSource.uri }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
    )}

    {/* Decorative pattern overlay */}
    <View style={[styles.slideOverlay, { backgroundColor: item.overlayColor }]} />

    {/* Decorative circles (mock jewellery visual) */}
    <View style={styles.decorCircleLg} />
    <View style={styles.decorCircleSm} />

    {/* Content */}
    {!!(item.title || item.subtitle) && (
      <View style={styles.slideContent}>
        {!!item.title && <View style={styles.goldAccentLine} />}
        {!!item.title && (
          <Text style={styles.slideTitle} numberOfLines={1}>
            {item.title}
          </Text>
        )}
        {!!item.subtitle && (
          <Text style={styles.slideSubtitle} numberOfLines={2}>
            {item.subtitle}
          </Text>
        )}

        {/* Premium Shop Now Button */}
        <View style={styles.shopNowButton}>
          <Text style={styles.shopNowText}>Shop Now</Text>
        </View>
      </View>
    )}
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

interface BannerCarouselProps {
  banners: HomeBanner[];
  autoPlayInterval?: number;
}

export const BannerCarousel = memo<BannerCarouselProps>(({
  banners,
  autoPlayInterval = 4000,
}) => {
  const { width: windowWidth } = useWindowDimensions();
  // Compute width matching screen padding of Spacing[4] = 16
  const listWidth = windowWidth - Spacing[4] * 2;

  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<HomeBanner>>(null);

  // Auto-scrolling logic
  useEffect(() => {
    if (banners.length <= 1) return;

    const timer = setInterval(() => {
      const nextIndex = (activeIndex + 1) % banners.length;
      setActiveIndex(nextIndex);
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [activeIndex, banners.length, autoPlayInterval]);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  if (banners.length === 0) return null;

  return (
    <View style={{ width: listWidth }}>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BannerSlide item={item} width={listWidth} />
        )}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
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
    position: 'relative',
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
    paddingBottom: Spacing[5],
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
    fontSize: FontSize.xl + 2, // elegant title size
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  slideSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs + 1,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  shopNowButton: {
    backgroundColor: '#C9920A', // Premium Gold color
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[1.5],
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
    marginTop: Spacing[3.5],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  shopNowText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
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
