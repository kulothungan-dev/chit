/**
 * AGS Thangamaligai — Reusable Component: AuthFormHeader
 *
 * The label + title + subtitle header block used on auth form screens
 * (signup, login, forgot-pin, etc.).
 *
 * Usage:
 *   <AuthFormHeader
 *     badge="GET STARTED"
 *     title={"Create your\nGoldSave account"}
 *     subtitle="Enter your mobile number to receive a verification code."
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { FontFamily, FontSize, FontWeight, Spacing } from '@/constants';

const GOLD = '#C89B3C';

export interface AuthFormHeaderProps {
  /** Small all-caps badge label shown above the title (e.g. "GET STARTED") */
  badge?: string;
  /** Main heading — use \n for line breaks */
  title: string;
  /** Optional descriptive subtitle below the title */
  subtitle?: string;
  /** Text alignment: 'left' or 'center' (defaults to 'left') */
  align?: 'left' | 'center';
}

export function AuthFormHeader({ badge, title, subtitle, align = 'left' }: AuthFormHeaderProps) {
  const { colors } = useTheme();
  const isCenter = align === 'center';
  return (
    <View style={[styles.wrapper, isCenter && styles.wrapperCenter]}>
      {badge ? <Text style={[styles.badge, isCenter && styles.textCenter]}>{badge}</Text> : null}
      <Text style={[styles.title, { color: colors.text.primary }, isCenter && styles.textCenter]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.text.secondary }, isCenter && styles.textCenter]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing[7],
  },
  wrapperCenter: {
    alignItems: 'center',
  },
  textCenter: {
    textAlign: 'center',
  },
  badge: {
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
    fontSize: 28,
    fontWeight: FontWeight.bold,
    color: '#1A1A1A',
    lineHeight: 36,
    marginBottom: Spacing[2],
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    lineHeight: 20,
  },
});
