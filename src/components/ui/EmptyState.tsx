/**
 * AGS Thangamaligai — Component: EmptyState
 *
 * Visual feedback fallback when a list has no data to display.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { PrimaryButton } from './PrimaryButton';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: ViewStyle;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const EmptyState = memo<EmptyStateProps>(({
  title,
  description,
  icon = 'clipboard-text-outline',
  actionLabel,
  onActionPress,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {/* Icon */}
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons
          name={icon as any}
          size={32}
          color={Colors.text.muted}
        />
      </View>

      {/* Text block */}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      {/* Optional CTA */}
      {actionLabel && onActionPress && (
        <PrimaryButton
          label={actionLabel}
          variant="outline"
          size="sm"
          onPress={onActionPress}
          style={styles.button}
        />
      )}
    </View>
  );
});

EmptyState.displayName = 'EmptyState';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[6],
    paddingVertical: Spacing[10],
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing[2],
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.text.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing[6],
  },
  button: {
    minWidth: 140,
  },
});

export default EmptyState;
