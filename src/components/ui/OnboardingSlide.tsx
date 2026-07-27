/**
 * AGS Thangamaligai — Reusable Component: OnboardingSlide
 *
 * A single onboarding slide card. White background, circular gold-tinted
 * icon illustration, bold title, coloured-keyword description.
 *
 * Usage:
 *   <OnboardingSlide
 *     iconName="piggy-bank-outline"
 *     title={"Save Gold,\nLittle by Little"}
 *     description="Start with as little as ₹500/month..."
 *     highlightWords={['₹500/month']}
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { MCIName } from '@/constants';
import { FontFamily, FontSize, Spacing } from '@/constants';

import { useTheme } from '@/hooks/useTheme';

const { width: W } = Dimensions.get('window');

// ─── Brand gold ───────────────────────────────────────────────────────────────
const GOLD        = '#C89B3C';
const GOLD_LIGHT  = '#FBF3E0';   // warm cream tint for the icon circle bg
const GOLD_DOT    = '#D4A843';   // decorative dot around icon circle

interface OnboardingSlideProps {
  /** MaterialCommunityIcons icon name */
  iconName: MCIName;
  /** Main heading – use \n for line breaks */
  title: string;
  /** Body copy */
  description: string;
  /** Words in description that should be rendered in gold */
  highlightWords?: string[];
}

/** Render description text, colouring any word that appears in highlightWords */
function HighlightedText({
  text,
  highlights = [],
  color,
}: {
  text: string;
  highlights?: string[];
  color?: string;
}) {
  if (!highlights.length) {
    return <Text style={[styles.descText, color ? { color } : undefined]}>{text}</Text>;
  }

  // Split text into tokens, preserving spaces
  const regex = new RegExp(`(${highlights.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  const parts = text.split(regex);

  return (
    <Text style={[styles.descText, color ? { color } : undefined]}>
      {parts.map((part, i) =>
        highlights.includes(part) ? (
          <Text key={i} style={styles.descHighlight}>
            {part}
          </Text>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </Text>
  );
}

export default function OnboardingSlide({
  iconName,
  title,
  description,
  highlightWords = [],
}: OnboardingSlideProps) {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.slide}>
      {/* ── Icon illustration ── */}
      <View style={[styles.iconCircleOuter, isDark && { backgroundColor: 'rgba(200,155,60,0.15)' }]}>
        {/* Decorative corner dots */}
        <View style={[styles.decorDot, { top: 8,  right: 16 }]} />
        <View style={[styles.decorDot, { bottom: 12, left: 14, width: 8, height: 8, borderRadius: 4 }]} />

        <View style={[styles.iconCircleInner, isDark && { backgroundColor: '#262626', borderColor: 'rgba(200,155,60,0.3)' }]}>
          <MaterialCommunityIcons name={iconName} size={52} color={GOLD} />
        </View>
      </View>

      {/* ── Title ── */}
      <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>

      {/* ── Description ── */}
      <HighlightedText text={description} highlights={highlightWords} color={colors.text.secondary} />
    </View>
  );
}

const CIRCLE_SIZE = W * 0.42;

const styles = StyleSheet.create({
  slide: {
    width: W,
    alignItems: 'center',
    paddingHorizontal: Spacing[8],
    paddingTop: Spacing[4],
  },

  // ── Icon circle ──
  iconCircleOuter: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: GOLD_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[8],
    // subtle gold shadow
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  iconCircleInner: {
    width: CIRCLE_SIZE * 0.68,
    height: CIRCLE_SIZE * 0.68,
    borderRadius: (CIRCLE_SIZE * 0.68) / 2,
    backgroundColor: '#FEF8EC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(200,155,60,0.2)',
  },
  decorDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GOLD_DOT,
    opacity: 0.55,
  },

  // ── Typography ──
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: Spacing[3],
  },
  descText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
  },
  descHighlight: {
    color: GOLD,
    fontFamily: FontFamily.medium,
  },
});
