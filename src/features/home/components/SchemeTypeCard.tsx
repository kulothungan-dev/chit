/**
 * AGS Thangamaligai — Home Component: SchemeTypeCard
 *
 * Selectable card tile for Flexi Gold / Fixed Term scheme types.
 * Two of these sit side-by-side in the Saving Schemes section.
 */

import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Radius,
  Spacing,
  Shadows,
} from '../../../constants';
import type { SchemeCategory } from '../types/home.types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface SchemeTypeCardProps {
  data: SchemeCategory;
  onPress: (category: SchemeCategory) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const SchemeTypeCard = memo<SchemeTypeCardProps>(({ data, onPress }) => {
  const isDark = data.type === 'FIXED_TERM'; // dark (crimson) background
  const textColor = isDark ? Colors.neutral.white : data.accentColor;
  const subtitleColor = isDark
    ? 'rgba(255,255,255,0.75)'
    : Colors.text.secondary;

  return (
    <TouchableOpacity
      onPress={() => onPress(data)}
      activeOpacity={0.82}
      style={[
        styles.card,
        { backgroundColor: data.backgroundColor },
        isDark && (Shadows.md as object),
      ]}
      accessibilityLabel={`${data.name}: ${data.tagline}`}
      accessibilityRole="button"
    >
      {/* Decorative circle */}
      <View
        style={[
          styles.decorCircle,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(201,146,10,0.12)' },
        ]}
      />

      {/* Icon */}
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.15)'
              : 'rgba(201,146,10,0.15)',
          },
        ]}
      >
        {data.iconLibrary === 'MCI' ? (
          <MaterialCommunityIcons
            name={data.iconName as any}
            size={26}
            color={textColor}
          />
        ) : (
          <MaterialIcons
            name={data.iconName as any}
            size={26}
            color={textColor}
          />
        )}
      </View>

      {/* Name */}
      <Text style={[styles.name, { color: textColor }]}>{data.name}</Text>

      {/* Tagline */}
      <Text style={[styles.tagline, { color: subtitleColor }]} numberOfLines={2}>
        {data.tagline}
      </Text>
    </TouchableOpacity>
  );
});

SchemeTypeCard.displayName = 'SchemeTypeCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.xl,
    padding: Spacing[4],
    minHeight: 140,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  decorCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: -20,
    right: -20,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[2],
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: 3,
  },
  tagline: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: 16,
  },
});

export default SchemeTypeCard;
