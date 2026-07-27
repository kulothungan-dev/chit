/**
 * AGS Thangamaligai — Reusable Component: NumPad
 *
 * A 4-row numeric keypad (like a PIN pad):
 *   Row 1: 1  2  3
 *   Row 2: 4  5  6
 *   Row 3: 7  8  9
 *   Row 4: [left] 0 [backspace]
 *
 * The left key slot (bottom-left) can be customised via `leftKey` prop.
 * Each key is a rounded bordered card with a press animation.
 *
 * Usage:
 *   <NumPad
 *     onPress={(digit) => handleDigit(digit)}
 *     onBackspace={handleBackspace}
 *   />
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, Spacing, Radius } from '@/constants';
import { useTheme } from '@/hooks/useTheme';

const { width: W } = Dimensions.get('window');

const GOLD      = '#C89B3C';
const KEY_SIZE  = (W - Spacing[6] * 2 - Spacing[3] * 2) / 3; // 3 cols with 2 gaps

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: Spacing[3],
    paddingHorizontal: Spacing[6],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing[3],
  },

  // ── Key base ──
  key: {
    width: KEY_SIZE,
    height: KEY_SIZE * 0.72,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    // subtle shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },

  // Ghost key — no border/background (icon-only keys), preserves exact key size
  keyGhost: {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },

  keyText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 22,
    color: '#1A1A1A',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});

export interface NumPadProps {
  /** Called when a digit key (0-9) is pressed */
  onPress: (digit: string) => void;
  /** Called when backspace key is pressed */
  onBackspace: () => void;
  /**
   * Optional custom element for the bottom-left key slot.
   * Defaults to a fingerprint icon (decorative, non-functional).
   */
  leftKeyIcon?: string;
  onLeftKeyPress?: () => void;
}

export function NumPad({
  onPress,
  onBackspace,
  leftKeyIcon,
  onLeftKeyPress,
}: NumPadProps) {
  const { colors } = useTheme();

  const renderKey = (
    content: React.ReactNode,
    onPressKey?: () => void,
    style?: any,
    keyProp?: string | number
  ) => {
    const isGhost = !content && !onPressKey;
    if (isGhost) {
      return (
        <View
          key={keyProp}
          style={[styles.key, styles.keyGhost]}
        />
      );
    }

    const dynamicKeyStyle = [
      styles.key,
      {
        backgroundColor: colors.background.elevated,
        borderColor: colors.border.default,
      },
      style,
    ];

    return (
      <TouchableOpacity
        key={keyProp}
        style={dynamicKeyStyle}
        onPress={onPressKey}
        activeOpacity={0.65}
        disabled={!onPressKey}
      >
        {content}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* Rows 1–3: digit rows */}
      {ROWS.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.row}>
          {row.map((digit) =>
            renderKey(
              <Text style={[styles.keyText, { color: colors.text.primary }]}>{digit}</Text>,
              () => onPress(digit),
              undefined,
              digit
            )
          )}
        </View>
      ))}

      {/* Row 4: left key / 0 / backspace */}
      <View style={styles.row}>
        {/* Left key — decorative or empty slot to maintain 3-col grid */}
        {renderKey(
          leftKeyIcon ? (
            <MaterialCommunityIcons
              name={leftKeyIcon as any}
              size={24}
              color={GOLD}
            />
          ) : null,
          onLeftKeyPress,
          styles.keyGhost,
          'left-key'
        )}

        {/* 0 button */}
        {renderKey(
          <Text style={[styles.keyText, { color: colors.text.primary }]}>0</Text>,
          () => onPress('0'),
          undefined,
          'zero-key'
        )}

        {/* Backspace */}
        {renderKey(
          <MaterialCommunityIcons name="backspace-outline" size={22} color={colors.text.secondary} />,
          onBackspace,
          styles.keyGhost,
          'backspace-key'
        )}
      </View>
    </View>
  );
}
