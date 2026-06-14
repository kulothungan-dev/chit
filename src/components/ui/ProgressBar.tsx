/**
 * AGS Thangamaligai — Component: ProgressBar
 *
 * Visual indicator of scheme completion tenure/progress.
 */

import React, { memo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius } from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface ProgressBarProps {
  /** Value between 0 and 1 representing the progress ratio */
  progress: number;
  /** Height of the progress bar track (default: 8) */
  height?: number;
  /** Fill color of the active progress bar (default: brand.primary) */
  color?: string;
  /** Background track color (default: background.elevated) */
  trackColor?: string;
  style?: ViewStyle;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const ProgressBar = memo<ProgressBarProps>(({
  progress,
  height = 8,
  color = Colors.brand.primary,
  trackColor = Colors.border.muted,
  style,
}) => {
  // Clamp progress between 0 and 1
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const fillPercentage = `${clampedProgress * 100}%`;

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor,
          borderRadius: height / 2,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            height,
            width: fillPercentage as any,
            backgroundColor: color,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
});

ProgressBar.displayName = 'ProgressBar';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});

export default ProgressBar;
