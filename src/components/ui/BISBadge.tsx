/**
 * AGS Thangamaligai — Component: BISBadge
 *
 * Reusable certification seal for BIS 100% Hallmarked Jewellery.
 * Displays the triangular BIS hallmark logo SVG and official text labels.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Polygon, Circle, Line, Path } from 'react-native-svg';
import { Card } from './Card';
import { FontFamily, FontWeight } from '@/constants';

// ─── BIS Hallmark Logo SVG ───────────────────────────────────────────────────

interface BISLogoProps {
  color?: string;
  size?: number;
}

const BISLogo = ({ color = '#0F2C59', size = 38 }: BISLogoProps) => {
  return (
    <Svg width={size} height={size * 0.9} viewBox="0 0 100 90">
      {/* Outer blue triangle */}
      <Polygon
        points="50,5 95,85 5,85"
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Inner shapes: */}
      {/* 1. Red circle at the top-middle */}
      <Circle cx={50} cy={32} r={6.5} fill="#E31B23" />

      {/* 2. Middle horizontal bar */}
      <Line x1={32} y1={46} x2={68} y2={46} stroke={color} strokeWidth={5} strokeLinecap="round" />

      {/* 3. Curved bowl/arc below middle bar */}
      <Path
        d="M 36,46 A 14,14 0 0,0 64,46"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* 4. Bottom base stand shape */}
      <Path
        d="M 22,76 C 22,76 35,78 50,78 C 65,78 78,76 78,76"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Small vertical connector from the base to the bowl */}
      <Line x1={50} y1={60} x2={50} y2={76} stroke={color} strokeWidth={5} />
    </Svg>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

export interface BISBadgeProps {
  /** Size of the triangular logo icon (defaults to 38) */
  logoSize?: number;
  /** Style override for the badge card container */
  style?: ViewStyle;
}

export const BISBadge = memo<BISBadgeProps>(({
  logoSize = 38,
  style,
}) => {
  return (
    <Card
      variant="default"
      padded={false}
      elevated={false}
      style={StyleSheet.flatten([styles.badgeCard, style])}
    >
      <BISLogo color="#0F2C59" size={logoSize} />
      <View style={styles.badgeTextContainer}>
        <Text style={styles.badgeTitle}>BIS</Text>
        <Text style={styles.badgeSubtitle}>100% Hall Marked</Text>
        <Text style={styles.badgeDetail}>Jewellery</Text>
      </View>
    </Card>
  );
});

BISBadge.displayName = 'BISBadge';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  badgeCard: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    flexShrink: 0,
  },
  badgeTextContainer: {
    alignItems: 'center',
    marginTop: 2,
  },
  badgeTitle: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    fontSize: 9.5,
    color: '#0F2C59',
    lineHeight: 11,
    letterSpacing: 0.5,
  },
  badgeSubtitle: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    fontSize: 6.5,
    color: '#222222',
    lineHeight: 8,
    textAlign: 'center',
    marginTop: 1,
  },
  badgeDetail: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    fontSize: 6.5,
    color: '#222222',
    lineHeight: 8,
    textAlign: 'center',
  },
});

export default BISBadge;
