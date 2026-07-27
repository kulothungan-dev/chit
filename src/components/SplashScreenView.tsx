/**
 * AGS Thangamaligai — Component: Animated Splash Screen
 *
 * Gold gradient background, AGS brand logo reveal, brand title + subtitle,
 * and a three-dot bouncing loader. Matches the premium brand identity.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontFamily, FontWeight } from '@/constants';
import { useTheme } from '@/hooks/useTheme';

const { width: W, height: H } = Dimensions.get('window');

// ─── Gold brand palette ────────────────────────────────────────────────────────
const GOLD_TOP    = '#E8B84B';   // bright warm gold (top of gradient)
const GOLD_MID    = '#C89B3C';   // primary gold
const GOLD_BOTTOM = '#A67C24';   // deep rich gold (bottom)

const DARK_TOP    = '#2A2010';
const DARK_MID    = '#1A140A';
const DARK_BOTTOM = '#100C06';

interface SplashScreenViewProps {
  onFinish: () => void;
}

// ─── Three-dot bouncing loader ─────────────────────────────────────────────────
function DotLoader({ visible }: { visible: Animated.Value }) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bounce = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -10, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0,   duration: 300, useNativeDriver: true }),
          Animated.delay(600 - delay),
        ])
      );

    Animated.parallel([
      bounce(dot1, 0),
      bounce(dot2, 180),
      bounce(dot3, 360),
    ]).start();
  }, []);

  const dotStyle = (anim: Animated.Value) => ({
    transform: [{ translateY: anim }],
  });

  return (
    <Animated.View style={[styles.dotRow, { opacity: visible }]}>
      <Animated.View style={[styles.dot, dotStyle(dot1)]} />
      <Animated.View style={[styles.dot, dotStyle(dot2)]} />
      <Animated.View style={[styles.dot, dotStyle(dot3)]} />
    </Animated.View>
  );
}

// ─── Main splash ───────────────────────────────────────────────────────────────
export default function SplashScreenView({ onFinish }: SplashScreenViewProps) {
  const { isDark } = useTheme();
  const containerOpacity  = useRef(new Animated.Value(1)).current;
  const logoScale         = useRef(new Animated.Value(0.2)).current;
  const logoOpacity       = useRef(new Animated.Value(0)).current;
  const titleOpacity      = useRef(new Animated.Value(0)).current;
  const titleY            = useRef(new Animated.Value(24)).current;
  const subtitleOpacity   = useRef(new Animated.Value(0)).current;
  const subtitleY         = useRef(new Animated.Value(16)).current;
  const loaderOpacity     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Phase 1 — logo drops in
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),

      // Phase 2 — title rises
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(titleY,       { toValue: 0, duration: 250, useNativeDriver: true }),
      ]),

      // Phase 3 — subtitle rises
      Animated.parallel([
        Animated.timing(subtitleOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(subtitleY,       { toValue: 0, duration: 200, useNativeDriver: true }),
      ]),

      // Phase 4 — loader appears
      Animated.timing(loaderOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),

      // Hold
      Animated.delay(300),

      // Phase 5 — fade out
      Animated.timing(containerOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => onFinish());
  }, []);

  const gradientColors = isDark
    ? [DARK_TOP, DARK_MID, DARK_BOTTOM] as const
    : [GOLD_TOP, GOLD_MID, GOLD_BOTTOM] as const;

  return (
    <Animated.View style={[styles.root, { opacity: containerOpacity }]}>
      <StatusBar barStyle="light-content" backgroundColor={isDark ? DARK_MID : GOLD_MID} translucent />

      {/* Full-screen gold/dark gradient */}
      <LinearGradient
        colors={gradientColors}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle radial light spot top-centre */}
      <View style={styles.radialSpot} />

      {/* ── Content centred in upper-half ── */}
      <View style={styles.content}>
        {/* Brand logo container */}
        <Animated.View
          style={[
            styles.iconBox,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Brand name */}
        <Animated.Text
          style={[styles.title, { opacity: titleOpacity, transform: [{ translateY: titleY }] }]}
        >
          AGS
        </Animated.Text>

        {/* Tagline */}
        <Animated.Text
          style={[styles.subtitle, { opacity: subtitleOpacity, transform: [{ translateY: subtitleY }] }]}
        >
          THANGAMALIGAI
        </Animated.Text>
      </View>

      {/* Dot loader — pinned near bottom */}
      <DotLoader visible={loaderOpacity} />
    </Animated.View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  // Soft radial glow at top
  radialSpot: {
    position: 'absolute',
    top: -H * 0.15,
    alignSelf: 'center',
    width: W * 1.4,
    height: W * 1.4,
    borderRadius: W * 0.7,
    backgroundColor: 'rgba(255, 245, 200, 0.18)',
  },

  // Main content column (logo + title + subtitle)
  content: {
    alignItems: 'center',
    marginBottom: 40,
  },

  // Brand logo — white container with gold border
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#C89B3C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  logoImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },

  // ── Text ──
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 42,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    fontWeight: FontWeight.medium,
    color: 'rgba(255,255,255,0.82)',
    letterSpacing: 5,
    textAlign: 'center',
    marginTop: 6,
  },

  // ── Dot loader ──
  dotRow: {
    position: 'absolute',
    bottom: H * 0.12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
});
