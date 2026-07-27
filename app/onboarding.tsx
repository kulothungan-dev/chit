/**
 * AGS Thangamaligai — Screen: App Onboarding
 *
 * Route: /onboarding
 *
 * Clean white-background onboarding with 3 slides.
 * Each slide uses the reusable <OnboardingSlide /> component.
 * Navigation: top-right "Skip", centred dot indicators, full-width gold button.
 */

import React, { useState, useRef } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import SplashScreenView from '@/components/SplashScreenView';
import OnboardingSlide from '@/components/ui/OnboardingSlide';
import type { MCIName } from '@/constants';

const { width: W } = Dimensions.get('window');

// ─── Brand gold ──────────────────────────────────────────────────────────────
const GOLD      = '#C89B3C';
const GOLD_DARK = '#9B7520';

// ─── Slide data ──────────────────────────────────────────────────────────────
interface SlideData {
  id: number;
  icon: MCIName;
  title: string;
  description: string;
  highlights: string[];
}

const SLIDES: SlideData[] = [
  {
    id: 1,
    icon: 'piggy-bank-outline',
    title: 'Save Gold,\nLittle by Little',
    description:
      'Start with as little as ₹500/month and watch your gold savings grow steadily over time.',
    highlights: ['₹500/month'],
  },
  {
    id: 2,
    icon: 'chart-bar',
    title: 'Join Trusted\nChit Fund Schemes',
    description:
      'Enroll in flexible group schemes designed for steady, disciplined savings with real returns.',
    highlights: ['Enroll'],
  },
  {
    id: 3,
    icon: 'shield-lock-outline',
    title: 'Bank-Grade\nSecurity, Always',
    description:
      'Your KYC, MPIN and gold savings are protected with encrypted, RBI-compliant security.',
    highlights: ['RBI-compliant'],
  },
];

// ─── Screen ──────────────────────────────────────────────────────────────────
import { useTheme } from '@/hooks/useTheme';

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSplash, setShowSplash]   = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const { colors, isDark } = useTheme();

  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const router = useRouter();

  const handleScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setActiveIndex(idx);
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      scrollRef.current?.scrollTo({ x: (activeIndex + 1) * W, animated: true });
    } else {
      setShowSplash(true);
    }
  };

  const handleSkip = () => setShowSplash(true);

  const handleSplashFinish = () => {
    setShowSplash(false);
    completeOnboarding();
    // Navigate explicitly to get started screen after splash
    router.replace('/(auth)/get-started');
  };

  const isLast = activeIndex === SLIDES.length - 1;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      {showSplash ? (
        <SplashScreenView onFinish={handleSplashFinish} />
      ) : (
        <View style={styles.inner}>
          {/* ── Top bar ── */}
          <View style={styles.topBar}>
            {/* invisible spacer so Skip aligns right */}
            <View />
            {!isLast && (
              <TouchableOpacity onPress={handleSkip} activeOpacity={0.7} hitSlop={{ top: 10, bottom: 10, left: 16, right: 16 }}>
                <Text style={[styles.skipText, { color: colors.text.secondary }]}>Skip</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Slides ── */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
          >
            {SLIDES.map((slide) => (
              <OnboardingSlide
                key={slide.id}
                iconName={slide.icon}
                title={slide.title}
                description={slide.description}
                highlightWords={slide.highlights}
              />
            ))}
          </ScrollView>

          {/* ── Footer ── */}
          <View style={styles.footer}>
            {/* Dot indicators */}
            <View style={styles.dotsRow}>
              {SLIDES.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    i === activeIndex ? styles.dotActive : [styles.dotInactive, { backgroundColor: isDark ? '#404040' : '#D9D9D9' }],
                  ]}
                />
              ))}
            </View>

            {/* CTA button */}
            <TouchableOpacity
              onPress={handleNext}
              style={styles.btn}
              activeOpacity={0.88}
            >
              <Text style={styles.btnText}>
                {isLast ? 'Get Started' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  inner: {
    flex: 1,
  },

  // Top bar
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing[6],
  },
  skipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#888888',
  },

  // Slides scroll
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
  },

  // Footer
  footer: {
    paddingBottom: Spacing[8],
    paddingHorizontal: Spacing[6],
    alignItems: 'center',
    gap: Spacing[5],
  },

  // Dots
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: GOLD,
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#D9D9D9',
  },

  // Button
  btn: {
    width: '100%',
    height: 52,
    backgroundColor: GOLD,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD_DARK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  btnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
