/**
 * AGS Thangamaligai — Component: Animated Splash Screen
 *
 * Gold gradient background, diamond gem mark reveal, brand title + subtitle,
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontFamily, FontWeight } from '@/constants';

const { width: W, height: H } = Dimensions.get('window');

// ─── Gold brand palette ────────────────────────────────────────────────────────
const GOLD_TOP    = '#E8B84B';   // bright warm gold (top of gradient)
const GOLD_MID    = '#C89B3C';   // primary gold
const GOLD_BOTTOM = '#A67C24';   // deep rich gold (bottom)

interface SplashScreenViewProps {
  onFinish: () => void;
}

// ─── Diamond / gem SVG rendered via View shapes ────────────────────────────────
function DiamondMark({ opacity, scale }: { opacity: Animated.Value; scale: Animated.Value }) {
  return (
    <Animated.View style={[styles.diamondWrapper, { opacity, transform: [{ scale }] }]}>
      {/* Top triangle (inverted) */}
      <View style={styles.diamondTop} />
      {/* Bottom triangle */}
      <View style={styles.diamondBottom} />
      {/* Inner highlight */}
      <View style={styles.diamondHighlight} />
    </Animated.View>
  );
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
  const containerOpacity  = useRef(new Animated.Value(1)).current;
  const gemScale          = useRef(new Animated.Value(0.2)).current;
  const gemOpacity        = useRef(new Animated.Value(0)).current;
  const titleOpacity      = useRef(new Animated.Value(0)).current;
  const titleY            = useRef(new Animated.Value(24)).current;
  const subtitleOpacity   = useRef(new Animated.Value(0)).current;
  const subtitleY         = useRef(new Animated.Value(16)).current;
  const loaderOpacity     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Phase 1 — gem drops in
      Animated.parallel([
        Animated.spring(gemScale, {
          toValue: 1,
          friction: 5,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(gemOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),

      // Phase 2 — title rises
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(titleY,       { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),

      // Phase 3 — subtitle rises
      Animated.parallel([
        Animated.timing(subtitleOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(subtitleY,       { toValue: 0, duration: 350, useNativeDriver: true }),
      ]),

      // Phase 4 — loader appears
      Animated.timing(loaderOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),

      // Hold
      Animated.delay(1200),

      // Phase 5 — fade out
      Animated.timing(containerOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start(() => onFinish());
  }, []);

  return (
    <Animated.View style={[styles.root, { opacity: containerOpacity }]}>
      <StatusBar barStyle="light-content" backgroundColor={GOLD_MID} translucent />

      {/* Full-screen gold gradient */}
      <LinearGradient
        colors={[GOLD_TOP, GOLD_MID, GOLD_BOTTOM]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle radial light spot top-centre */}
      <View style={styles.radialSpot} />

      {/* ── Content centred in upper-half ── */}
      <View style={styles.content}>
        {/* Diamond gem mark */}
        <DiamondMark opacity={gemOpacity} scale={gemScale} />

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
const DIAMOND_W = 56;
const DIAMOND_H = 28;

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

  // Main content column (gem + title + subtitle)
  content: {
    alignItems: 'center',
    marginBottom: 40,
  },

  // ── Diamond gem ──
  diamondWrapper: {
    width: DIAMOND_W,
    height: DIAMOND_W,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  // Top half — flat-bottomed triangle pointing up
  diamondTop: {
    width: 0,
    height: 0,
    borderLeftWidth: DIAMOND_W / 2,
    borderRightWidth: DIAMOND_W / 2,
    borderBottomWidth: DIAMOND_H,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(255,255,255,0.95)',
    position: 'absolute',
    top: 0,
  },
  // Bottom half — triangle pointing down
  diamondBottom: {
    width: 0,
    height: 0,
    borderLeftWidth: DIAMOND_W / 2,
    borderRightWidth: DIAMOND_W / 2,
    borderTopWidth: DIAMOND_H + 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(255,255,255,0.75)',
    position: 'absolute',
    bottom: 0,
  },
  // Tiny inner facet highlight
  diamondHighlight: {
    position: 'absolute',
    top: DIAMOND_H * 0.2,
    left: DIAMOND_W * 0.3,
    width: DIAMOND_W * 0.18,
    height: DIAMOND_H * 0.4,
    backgroundColor: 'rgba(255,255,255,0.5)',
    transform: [{ rotate: '-10deg' }],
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
