/**
 * AGS Thangamaligai — Reusable Component: SuccessCard
 *
 * Full-screen success state: animated green checkmark circle,
 * bold title, descriptive subtitle, and an optional CTA button.
 *
 * Usage:
 *   <SuccessCard
 *     title="Account Created Successfully!"
 *     subtitle="Welcome to AGS. Your journey to secure gold savings begins now."
 *     ctaLabel="Continue to Dashboard"
 *     onCta={() => router.replace('/(app)/(tabs)')}
 *   />
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { useTheme } from '@/hooks/useTheme';

const GOLD         = '#C89B3C';
const GOLD_DARK    = '#9B7520';
const GREEN        = '#34C759';
const GREEN_LIGHT  = '#E8F8EE';
const { height: H } = Dimensions.get('window');

export interface SuccessCardProps {
  /** Main heading */
  title: string;
  /** Descriptive body text */
  subtitle?: string;
  /** CTA button label */
  ctaLabel?: string;
  /** Called when the CTA is pressed */
  onCta?: () => void;
  /** Optional bottom extra note */
  extraNote?: string;
}

export function SuccessCard({ title, subtitle, ctaLabel, onCta, extraNote }: SuccessCardProps) {
  const { colors, isDark } = useTheme();

  // Animation values
  const circleScale   = useRef(new Animated.Value(0)).current;
  const circleOpacity = useRef(new Animated.Value(0)).current;
  const checkOpacity  = useRef(new Animated.Value(0)).current;
  const textOpacity   = useRef(new Animated.Value(0)).current;
  const textY         = useRef(new Animated.Value(20)).current;
  const btnOpacity    = useRef(new Animated.Value(0)).current;
  const btnY          = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      // 1. Circle pops in
      Animated.parallel([
        Animated.spring(circleScale, {
          toValue: 1,
          friction: 5,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(circleOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      // 2. Checkmark fades in
      Animated.timing(checkOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      // 3. Text rises
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(textY,      { toValue: 0, duration: 350, useNativeDriver: true }),
      ]),
      // 4. Button rises
      Animated.parallel([
        Animated.timing(btnOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(btnY,       { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background.app }]}>
      {/* ── Centre content ── */}
      <View style={styles.centre}>
        {/* Green checkmark circle */}
        <Animated.View
          style={[
            styles.outerRing,
            isDark && { backgroundColor: 'rgba(52, 199, 89, 0.15)' },
            { opacity: circleOpacity, transform: [{ scale: circleScale }] },
          ]}
        >
          <View style={styles.circle}>
            <Animated.View style={{ opacity: checkOpacity }}>
              <MaterialCommunityIcons name="check" size={48} color="#FFFFFF" />
            </Animated.View>
          </View>
        </Animated.View>

        {/* Title */}
        <Animated.Text
          style={[
            styles.title,
            { color: colors.text.primary },
            { opacity: textOpacity, transform: [{ translateY: textY }] },
          ]}
        >
          {title}
        </Animated.Text>

        {/* Subtitle */}
        {subtitle ? (
          <Animated.Text
            style={[
              styles.subtitle,
              { color: colors.text.secondary },
              { opacity: textOpacity, transform: [{ translateY: textY }] },
            ]}
          >
            {subtitle}
          </Animated.Text>
        ) : null}

        {/* Extra Note (e.g. Security note) */}
        {extraNote ? (
          <Animated.Text
            style={[
              styles.extraNoteText,
              { opacity: textOpacity, transform: [{ translateY: textY }] },
            ]}
          >
            {extraNote}
          </Animated.Text>
        ) : null}
      </View>

      {/* ── CTA button ── */}
      {ctaLabel && onCta ? (
        <Animated.View
          style={[
            styles.btnWrapper,
            { opacity: btnOpacity, transform: [{ translateY: btnY }] },
          ]}
        >
          <TouchableOpacity style={styles.btn} onPress={onCta} activeOpacity={0.85}>
            <Text style={styles.btnText}>{ctaLabel}</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CIRCLE_SIZE = 100;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    paddingBottom: Spacing[10],
    paddingHorizontal: Spacing[6],
  },

  // Centre block
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: H * 0.04,
  },

  // Outer soft-green ring (glow)
  outerRing: {
    width: CIRCLE_SIZE + 24,
    height: CIRCLE_SIZE + 24,
    borderRadius: (CIRCLE_SIZE + 24) / 2,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[7],
  },

  // Solid green circle
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.30,
    shadowRadius: 12,
    elevation: 8,
  },

  // Title
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
    fontWeight: FontWeight.bold,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 32,
    marginBottom: Spacing[3],
  },

  // Subtitle
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing[4],
  },

  // Extra Note Text
  extraNoteText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing[4],
    paddingHorizontal: Spacing[4],
  },

  // CTA button
  btnWrapper: {
    width: '100%',
  },
  btn: {
    height: 52,
    backgroundColor: GOLD,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD_DARK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
    elevation: 5,
  },
  btnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});
