/**
 * AGS Thangamaligai — Reusable Component: MpinDots
 *
 * Displays N dot indicators representing MPIN digit entry progress.
 * Filled dots (gold) = entered digits, empty dots = remaining slots.
 *
 * Usage:
 *   <MpinDots length={4} filled={2} />
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Spacing } from '@/constants';
import { useTheme } from '@/hooks/useTheme';

const GOLD = '#C89B3C';

export interface MpinDotsProps {
  /** Total MPIN length */
  length?: number;
  /** Number of digits currently entered */
  filled: number;
  /** Error state — shows red dots */
  hasError?: boolean;
}

export function MpinDots({ length = 4, filled, hasError = false }: MpinDotsProps) {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i < filled
              ? hasError
                ? styles.dotError
                : styles.dotFilled
              : [styles.dotEmpty, { backgroundColor: isDark ? colors.border.muted : '#D9D9D9' }],
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    justifyContent: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotFilled: {
    backgroundColor: GOLD,
  },
  dotEmpty: {
    backgroundColor: '#D9D9D9',
    borderWidth: 0,
  },
  dotError: {
    backgroundColor: '#E53935',
  },
});
