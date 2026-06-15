/**
 * AGS Thangamaligai — Component: SchemeCard
 *
 * Detailed card representing an enrolled saving scheme.
 * Renders tenure progress, accumulated values, and Pay Now action for due active schemes.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Card, Badge, ProgressBar, PrimaryButton } from '@/components/ui';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { Scheme } from '@/types';
import { SchemeStatus, SchemeType } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface SchemeCardProps {
  scheme: Scheme;
  onPayPress: (scheme: Scheme) => void;
  onCardPress: (scheme: Scheme) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export const SchemeCard = memo<SchemeCardProps>(({
  scheme,
  onPayPress,
  onCardPress,
}) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const isActive = scheme.status === SchemeStatus.ACTIVE;
  const progressRatio = scheme.monthsCompleted / scheme.totalMonths;

  // Badge mapping
  const badgeVariant =
    scheme.status === SchemeStatus.COMPLETED
      ? 'success'
      : scheme.status === SchemeStatus.ACTIVE
      ? 'primary'
      : 'error';

  return (
    <Card
      variant="default"
      onPress={() => onCardPress(scheme)}
      elevated
      style={styles.container}
    >
      {/* ── Header: Title, ID & Badge ── */}
      <View style={styles.headerRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.schemeName} numberOfLines={1}>
            {scheme.name}
          </Text>
          <Text style={styles.schemeId}>{scheme.schemeId}</Text>
        </View>
        <Badge label={scheme.status} variant={badgeVariant} />
      </View>

      {/* ── Progress Section ── */}
      <View style={styles.progressSection}>
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressLabel}>Tenure Progress</Text>
          <Text style={styles.progressValue}>
            {scheme.monthsCompleted} / {scheme.totalMonths} Months
          </Text>
        </View>
        <ProgressBar progress={progressRatio} height={6} style={styles.progressBar} />
      </View>

      {/* ── Stats Grid: Saved Amount & Weight Accumulated ── */}
      <View style={styles.statsRow}>
        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Saved Amount</Text>
          <Text style={styles.statValue}>{formatCurrency(scheme.totalSavedAmount)}</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Weight Saved</Text>
          <Text style={styles.statValue}>
            {scheme.totalWeightSaved.toFixed(3)} g
          </Text>
        </View>
      </View>

      {/* ── Footer / Actions ── */}
      <View style={styles.footerRow}>
        {isActive ? (
          <>
            <View style={styles.dueDateColumn}>
              <View style={styles.dueIconTextRow}>
                <MaterialCommunityIcons
                  name="calendar-clock-outline"
                  size={16}
                  color={colors.text.secondary}
                />
                <Text style={styles.dueLabel}>Next Due</Text>
              </View>
              <Text style={styles.dueDateValue}>{formatDate(scheme.nextDueDate)}</Text>
            </View>

            <PrimaryButton
              label="PAY NOW"
              variant="primary"
              size="sm"
              onPress={() => onPayPress(scheme)}
              style={styles.payButton}
            />
          </>
        ) : (
          <View style={styles.maturedRow}>
            <MaterialCommunityIcons
              name="check-circle"
              size={18}
              color={Colors.semantic.success}
            />
            <Text style={styles.maturedText}>
              Scheme matured on {formatDate(scheme.maturityDate)}
            </Text>
          </View>
        )}
      </View>
    </Card>
  );
});

SchemeCard.displayName = 'SchemeCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    marginVertical: Spacing[2],
    borderWidth: 1,
    borderColor: colors.border.muted,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing[4],
  },
  titleColumn: {
    flex: 1,
    paddingRight: Spacing[2],
  },
  schemeName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  schemeId: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.muted,
  },
  progressSection: {
    marginBottom: Spacing[4],
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing[1.5],
  },
  progressLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
  },
  progressValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: colors.text.primary,
    fontWeight: FontWeight.semiBold,
  },
  progressBar: {
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.background.muted,
    borderRadius: Radius.md,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[4],
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  statColumn: {
    flex: 1,
  },
  statLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing[1],
  },
  statValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: colors.text.primary,
    fontWeight: FontWeight.bold,
  },
  statDivider: {
    width: 1,
    height: '80%',
    backgroundColor: colors.border.default,
    marginHorizontal: Spacing[4],
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border.muted,
    paddingTop: Spacing[3.5],
  },
  dueDateColumn: {
    flex: 1,
  },
  dueIconTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  dueLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
  },
  dueDateValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: colors.text.primary,
    fontWeight: FontWeight.semiBold,
  },
  payButton: {
    minWidth: 100,
  },
  maturedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  maturedText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.semantic?.success || Colors.semantic.success,
  },
});

export default SchemeCard;
