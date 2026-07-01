/**
 * AGS Thangamaligai — Component: SchemeCard
 *
 * Detailed card representing an enrolled saving scheme.
 * Renders detail table rows, accumulated mini cards, and History / Pay Now actions.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Card } from '@/components/ui';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { Scheme } from '@/types';
import { SchemeStatus, SchemeType } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface SchemeCardProps {
  scheme: Scheme;
  onPayPress: (scheme: Scheme) => void;
  onHistoryPress: (scheme: Scheme) => void;
  onCardPress?: (scheme: Scheme) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(isoString?: string): string {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'N/A';
    
    const day = String(d.getDate()).padStart(2, '0');
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return 'N/A';
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export const SchemeCard = memo<SchemeCardProps>(({
  scheme,
  onPayPress,
  onHistoryPress,
  onCardPress,
}) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const isActive = scheme.status === SchemeStatus.ACTIVE;
  const isCompleted = scheme.status === SchemeStatus.COMPLETED;

  // Format scheme title
  const schemeTitle = scheme.schemeId.startsWith('Scheme-')
    ? scheme.schemeId
    : `Scheme-${scheme.schemeId}`;

  // Build key-value fields dynamically
  const paidDues = Math.floor(scheme.monthsCompleted);
  const totalDues = scheme.totalMonths;
  const pendingDues = Math.max(0, totalDues - paidDues);

  const fields = [
    { label: 'Amount', value: formatCurrency(scheme.monthlyInstalment) },
    { label: 'Last Paid Date', value: formatDate(scheme.lastPaidAt) },
    { label: 'Chit Type', value: scheme.type === SchemeType.FLEXI_GOLD ? 'DAILY' : 'MONTHLY' },
    { label: 'Chit Name', value: scheme.name.toUpperCase() },
    {
      label: 'Total Paid Dues',
      value: `${paidDues} / ${totalDues}`,
    },
    {
      label: 'Pending Dues',
      value: isCompleted ? '—' : `${pendingDues} due${pendingDues !== 1 ? 's' : ''}`,
    },
  ];

  if (!isCompleted) {
    // Calculate Average Rate
    const averageRate = scheme.totalWeightSaved > 0
      ? scheme.totalSavedAmount / scheme.totalWeightSaved
      : scheme.rateAtEnrollment;

    // Benefit on Maturity is approx 2.7% of saved weight
    const benefitOnMaturity = scheme.totalWeightSaved * 0.027;

    fields.push(
      { label: 'Next Due On', value: formatDate(scheme.nextDueDate) },
      { label: 'Maturity Date', value: formatDate(scheme.maturityDate) },
      { label: 'Saved Weight', value: scheme.totalWeightSaved.toFixed(3) },
      { label: 'Benefit On Maturity', value: benefitOnMaturity.toFixed(3) },
      { label: 'Average Rate', value: formatCurrency(averageRate) }
    );
  }


  return (
    <Card
      variant="default"
      onPress={() => onCardPress?.(scheme)}
      style={styles.container}
    >
      {/* ── Title ── */}
      <View style={styles.headerRow}>
        <Text style={styles.schemeName}>{schemeTitle}</Text>
      </View>

      {/* ── Details Table ── */}
      <View style={styles.detailsContainer}>
        {fields.map((field, idx) => {
          const isPendingDuesRow = field.label === 'Pending Dues';
          const valueColor = isPendingDuesRow
            ? pendingDues === 0
              ? '#1b8a3c'  // green — all paid
              : '#C47300'  // amber — dues remaining
            : colors.text.primary;

          return (
            <View key={idx} style={styles.detailRow}>
              <Text style={styles.detailLabel}>{field.label}</Text>
              <Text style={styles.detailSeparator}>-</Text>
              <Text style={[styles.detailValue, { color: valueColor }]}>{field.value}</Text>
            </View>
          );
        })}
      </View>

      {/* ── Mini Boxes (Total Amount / Total Weight) ── */}
      <View style={styles.boxesRow}>
        <View style={styles.miniBox}>
          <Text style={styles.miniBoxLabel}>Total Amount</Text>
          <Text style={styles.miniBoxValue}>{formatCurrency(scheme.totalSavedAmount)}</Text>
        </View>
        <View style={styles.miniBox}>
          <Text style={styles.miniBoxLabel}>Total Weight</Text>
          <Text style={styles.miniBoxValue}>{scheme.totalWeightSaved.toFixed(3)}gms</Text>
        </View>
      </View>

      {/* ── Buttons ── */}
      <View style={styles.buttonsRow}>
        <TouchableOpacity
          style={[styles.button, styles.historyButton, !isActive && styles.fullWidthButton]}
          onPress={() => onHistoryPress(scheme)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`View payment history for ${schemeTitle}`}
        >
          <MaterialCommunityIcons name="clock-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.buttonText}>History</Text>
        </TouchableOpacity>

        {isActive && (
          <TouchableOpacity
            style={[styles.button, styles.payButton]}
            onPress={() => onPayPress(scheme)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Pay for ${schemeTitle}`}
          >
            <MaterialCommunityIcons name="currency-inr" size={18} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.buttonText}>Pay</Text>
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );
});

SchemeCard.displayName = 'SchemeCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    marginVertical: Spacing[2.5],
    borderWidth: 1,
    borderColor: colors.brand.primary,
    borderRadius: 16,
    padding: Spacing[4],
    backgroundColor: colors.background.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    marginBottom: Spacing[3.5],
  },
  schemeName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  detailsContainer: {
    marginBottom: Spacing[2],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing[1],
  },
  detailLabel: {
    flex: 1.2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
  },
  detailSeparator: {
    width: 20,
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
  },
  detailValue: {
    flex: 1.8,
    textAlign: 'right',
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  boxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing[3],
    marginVertical: Spacing[3.5],
  },
  miniBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.brand.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing[2.5],
    paddingHorizontal: Spacing[3],
    backgroundColor: colors.background.card,
  },
  miniBoxLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  miniBoxValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing[1],
  },
  button: {
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  historyButton: {
    backgroundColor: '#FF0000',
    flex: 1.5,
  },
  payButton: {
    backgroundColor: '#3B82F6',
    flex: 1,
    marginLeft: Spacing[3],
  },
  fullWidthButton: {
    flex: 1,
    marginLeft: 0,
  },
  buttonText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default SchemeCard;
