/**
 * AGS Thangamaligai — Reusable Component: WelcomeCard
 *
 * Full-screen welcome screen layout used on /(auth)/welcome.
 * White background, gold rounded-square icon box with sparkle star,
 * bold app name, italic tagline, body description, and two action buttons.
 *
 * Usage:
 *   <WelcomeCard
 *     appName="AGS"
 *     tagline='"Save Gold. Grow Together."'
 *     description="Join thousands building their gold savings..."
 *     primaryLabel="Create Account"
 *     secondaryLabel="Login"
 *     onPrimary={() => router.push('/(auth)/signup')}
 *     onSecondary={() => router.push('/(auth)/login')}
 *   />
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

const { height: H } = Dimensions.get('window');

// ─── Brand gold palette ────────────────────────────────────────────────────────
const GOLD        = '#C89B3C';
const GOLD_DARK   = '#9B7520';
const GOLD_LIGHT  = '#FBF3E0';

export interface WelcomeCardProps {
  /** Main app / brand name displayed in large bold text */
  appName: string;
  /** Short italic tagline shown below the app name */
  tagline: string;
  /** Longer body description text */
  description: string;
  /** Label for the filled primary CTA button */
  primaryLabel: string;
  /** Label for the outlined secondary button */
  secondaryLabel: string;
  onPrimary: () => void;
  onSecondary: () => void;
}

export function WelcomeCard({
  appName,
  tagline,
  description,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: WelcomeCardProps) {
  // Entry animations
  const iconAnim   = useRef(new Animated.Value(0)).current;
  const textAnim   = useRef(new Animated.Value(0)).current;
  const btnAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.spring(iconAnim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
      Animated.timing(textAnim, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(btnAnim,  { toValue: 1, duration: 380, useNativeDriver: true }),
    ]).start();
  }, []);

  const iconStyle = {
    opacity: iconAnim,
    transform: [
      { scale: iconAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
      { translateY: iconAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) },
    ],
  };

  const textStyle = {
    opacity: textAnim,
    transform: [{ translateY: textAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
  };

  const btnStyle = {
    opacity: btnAnim,
    transform: [{ translateY: btnAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── Centre content ── */}
      <View style={styles.centre}>
        {/* Gold rounded square icon */}
        <Animated.View style={[styles.iconBox, iconStyle]}>
          <MaterialCommunityIcons name="star-four-points" size={36} color="#FFFFFF" />
        </Animated.View>

        {/* App name */}
        <Animated.Text style={[styles.appName, textStyle]}>
          {appName}
        </Animated.Text>

        {/* Tagline — italic gold */}
        <Animated.Text style={[styles.tagline, textStyle]}>
          {tagline}
        </Animated.Text>

        {/* Description */}
        <Animated.Text style={[styles.description, textStyle]}>
          {description}
        </Animated.Text>
      </View>

      {/* ── Bottom buttons ── */}
      <Animated.View style={[styles.buttons, btnStyle]}>
        {/* Primary — filled gold */}
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onPrimary}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>{primaryLabel}</Text>
        </TouchableOpacity>

        {/* Secondary — outlined gold */}
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={onSecondary}
          activeOpacity={0.75}
        >
          <Text style={styles.secondaryBtnText}>{secondaryLabel}</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const ICON_SIZE = 80;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[6],
    paddingBottom: Spacing[10],
  },

  // ── Centre content
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: H * 0.04,
  },

  // Icon box — gold rounded square
  iconBox: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: 22,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[7],
    shadowColor: GOLD_DARK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 8,
  },

  // App name
  appName: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    fontWeight: FontWeight.bold,
    color: '#1A1A1A',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: Spacing[2],
  },

  // Italic tagline
  tagline: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    fontStyle: 'italic',
    color: GOLD,
    textAlign: 'center',
    marginBottom: Spacing[4],
  },

  // Body description
  description: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing[4],
  },

  // ── Buttons
  buttons: {
    gap: Spacing[3],
  },
  primaryBtn: {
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
  primaryBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  secondaryBtn: {
    height: 52,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  secondaryBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    color: GOLD,
    letterSpacing: 0.4,
  },
});
