/**
 * AGS Thangamaligai — Reusable Component: StepProgressHeader
 *
 * Displays a "STEP X OF Y" step indicator, a bold title, and an optional
 * subtitle. Used on multi-step registration flows.
 *
 * Usage:
 *   <StepProgressHeader
 *     step={1}
 *     total={3}
 *     title={"Tell us about\nyourself"}
 *     subtitle="Your basic details for account creation."
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontFamily, FontSize, FontWeight, Spacing } from '@/constants';

const GOLD = '#C89B3C';

export interface StepProgressHeaderProps {
  /** Current step number */
  step: number;
  /** Total number of steps */
  total: number;
  /** Main heading (use \n for line breaks) */
  title: string;
  /** Optional descriptive subtitle */
  subtitle?: string;
}

export function StepProgressHeader({
  step,
  total,
  title,
  subtitle,
}: StepProgressHeaderProps) {
  return (
    <View style={styles.wrapper}>
      {/* Step badge */}
      <Text style={styles.stepLabel}>
        STEP {step} OF {total}
      </Text>

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Subtitle */}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing[6],
  },
  stepLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: GOLD,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: Spacing[2],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    fontWeight: FontWeight.bold,
    color: '#1A1A1A',
    lineHeight: 34,
    marginBottom: Spacing[1.5],
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    lineHeight: 20,
  },
});
