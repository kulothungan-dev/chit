/**
 * AGS Thangamaligai — Screen: App Onboarding
 *
 * Route: /onboarding
 *
 * Provides a premium, interactive sliding onboarding experience with 3 slides
 * detailing Gold Savings Schemes, maturity benefits, and security.
 * Completing onboarding triggers the premium animated splash screen before redirecting.
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import SplashScreenView from '@/components/SplashScreenView';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SlideItem {
  id: number;
  image: any;
  title: string;
  subtitle: string;
  description: string;
}

const ONBOARDING_SLIDES: SlideItem[] = [
  {
    id: 1,
    image: require('../assets/gold_savings_onboarding.png'),
    title: 'Smart Gold Savings',
    subtitle: 'Accumulate 24K Gold Monthly',
    description: 'Convert your flexible cash instalments directly to physical gold weights at live, real-time board rates. Watch your gold savings grow month-over-month securely.',
  },
  {
    id: 2,
    image: require('../assets/gold_benefits_onboarding.png'),
    title: 'Up to 11% Benefits',
    subtitle: 'Guaranteed Maturity Bonus',
    description: 'Get rewarded for your discipline. Complete your scheme term successfully to receive extra promotional weight benefits or cash credits directly on your redemption invoice.',
  },
  {
    id: 3,
    image: require('../assets/gold_security_onboarding.png'),
    title: 'Trust & Security',
    subtitle: 'Crafted Over Generations',
    description: 'Backed by the long-standing heritage of AGS Thangamaligai. Your investment is 100% insured, transparent, and redeemable at any of our flagship showrooms.',
  },
];

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSplash, setShowSplash] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(contentOffset / SCREEN_WIDTH);
    setActiveIndex(pageIndex);
  };

  const handleNext = () => {
    if (activeIndex < ONBOARDING_SLIDES.length - 1) {
      scrollRef.current?.scrollTo({
        x: (activeIndex + 1) * SCREEN_WIDTH,
        animated: true,
      });
    } else {
      setShowSplash(true);
    }
  };

  const handleSkip = () => {
    setShowSplash(true);
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
    completeOnboarding();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2B000A" />
      
      {!showSplash ? (
        <>
          {/* Background circles */}
          <View style={styles.bgCircle1} />
          <View style={styles.bgCircle2} />

          {/* Header Row with Skip */}
          <View style={styles.headerRow}>
            <Text style={styles.logoText}>AGS</Text>
            {activeIndex < ONBOARDING_SLIDES.length - 1 && (
              <TouchableOpacity onPress={handleSkip} activeOpacity={0.7}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Slides ScrollView */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            style={styles.slidesContainer}
          >
            {ONBOARDING_SLIDES.map((slide) => (
              <View key={slide.id} style={styles.slideCard}>
                {/* Premium Image Card with Gold Border & Shadow */}
                <View style={styles.imageWrapper}>
                  <Image
                    source={slide.image}
                    style={styles.slideImage}
                    resizeMode="cover"
                  />
                </View>

                {/* Content */}
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
                
                <View style={styles.divider} />
                
                <Text style={styles.slideDesc}>{slide.description}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Footer Navigation */}
          <View style={styles.footerRow}>
            {/* Dots */}
            <View style={styles.dotsContainer}>
              {ONBOARDING_SLIDES.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.dot,
                    activeIndex === idx ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>

            {/* Next/Start Button */}
            <TouchableOpacity
              onPress={handleNext}
              style={styles.nextBtn}
              activeOpacity={0.88}
            >
              <Text style={styles.nextBtnText}>
                {activeIndex === ONBOARDING_SLIDES.length - 1 ? 'Get Started' : 'Next'}
              </Text>
              <MaterialCommunityIcons 
                name={activeIndex === ONBOARDING_SLIDES.length - 1 ? 'chevron-right' : 'arrow-right'} 
                size={18} 
                color="#2B000A" 
                style={{ marginLeft: Spacing[1.5] }} 
              />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        /* Render premium animated splash view after onboarding click */
        <SplashScreenView onFinish={handleSplashFinish} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2B000A', // Deep premium brand background (darker luxury wine)
    position: 'relative',
    overflow: 'hidden',
  },
  bgCircle1: {
    position: 'absolute',
    width: SCREEN_WIDTH * 1.5,
    height: SCREEN_WIDTH * 1.5,
    borderRadius: SCREEN_WIDTH * 0.75,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    top: -SCREEN_WIDTH * 0.4,
    right: -SCREEN_WIDTH * 0.3,
    zIndex: 0,
  },
  bgCircle2: {
    position: 'absolute',
    width: SCREEN_WIDTH * 1.2,
    height: SCREEN_WIDTH * 1.2,
    borderRadius: SCREEN_WIDTH * 0.6,
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    bottom: -SCREEN_WIDTH * 0.3,
    left: -SCREEN_WIDTH * 0.4,
    zIndex: 0,
  },
  headerRow: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
    zIndex: 10,
  },
  logoText: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700', // Gold color
    letterSpacing: 2,
  },
  skipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255, 255, 255, 0.6)',
    paddingVertical: Spacing[1],
    paddingHorizontal: Spacing[2],
  },
  slidesContainer: {
    flex: 1,
    zIndex: 5,
  },
  slideCard: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[6],
  },
  imageWrapper: {
    width: SCREEN_WIDTH * 0.76,
    height: SCREEN_WIDTH * 0.76,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: '#FFD700', // Luxury Gold Border
    overflow: 'hidden',
    marginBottom: Spacing[8],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  slideTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: Spacing[2],
  },
  slideSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: Spacing[4],
  },
  divider: {
    width: 45,
    height: 3,
    backgroundColor: '#FFD700',
    borderRadius: 1.5,
    marginBottom: Spacing[5],
  },
  slideDesc: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255, 255, 255, 0.75)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing[2],
  },
  footerRow: {
    height: 90,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    zIndex: 10,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 22,
    backgroundColor: '#FFD700',
  },
  inactiveDot: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  nextBtn: {
    height: 46,
    paddingHorizontal: Spacing[6],
    backgroundColor: '#FFD700',
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  nextBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2B000A',
  },
});
