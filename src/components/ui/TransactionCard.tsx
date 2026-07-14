/**
 * AGS Thangamaligai — Component: TransactionCard
 *
 * A premium, reusable card for displaying a single payment history entry.
 * Displays: status badge, transaction ID, date, scheme name, payment method icon, amount, gold weight credit.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Badge } from './Badge';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../utils/i18n';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TransactionItem {
  id: string;
  date: string;
  scheme: string;
  amount: string;
  weight?: string;
  method: string;
  status: 'Success' | 'Failed' | 'Pending';
  goldRatePerGram?: number;
}

export interface TransactionCardProps {
  item: TransactionItem;
  style?: ViewStyle;
  onPress?: (item: TransactionItem) => void;
}

// ─── Payment method → icon map ────────────────────────────────────────────────

function getMethodIcon(method: string): string {
  const m = method.toLowerCase();
  if (m.includes('upi') || m.includes('gpay') || m.includes('phonepe') || m.includes('paytm')) return 'contactless-payment';
  if (m.includes('netbanking') || m.includes('net banking')) return 'bank-transfer';
  if (m.includes('debit')) return 'credit-card-minus-outline';
  if (m.includes('credit')) return 'credit-card-plus-outline';
  if (m.includes('card')) return 'credit-card-outline';
  if (m.includes('cash')) return 'cash';
  return 'cash-check';
}

// ─── Component ────────────────────────────────────────────────────────────────

export const TransactionCard = memo<TransactionCardProps>(({ item, style, onPress }) => {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors, isDark);

  const isSuccess = item.status === 'Success';
  const isFailed = item.status === 'Failed';
  const badgeVariant = isSuccess ? 'success' : isFailed ? 'error' : 'warning';

  const getStatusLabel = (status: 'Success' | 'Failed' | 'Pending') => {
    if (status === 'Success') return t('statusSuccess');
    if (status === 'Failed') return t('statusFailed');
    return t('statusPending');
  };

  const cardContent = (
    <View style={[styles.card, style]}>
      {/* ── Left accent bar ── */}
      <View style={[styles.accentBar, isSuccess ? styles.accentSuccess : isFailed ? styles.accentFailed : styles.accentPending]} />

      {/* ── Card body ── */}
      <View style={styles.body}>
        {/* Top row: scheme name + badge + chevron */}
        <View style={styles.topRow}>
          <Text style={styles.schemeName} numberOfLines={1}>{item.scheme}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Badge label={getStatusLabel(item.status)} variant={badgeVariant} />
            {onPress && (
              <MaterialCommunityIcons name="chevron-right" size={16} color={colors.text.muted} />
            )}
          </View>
        </View>

        {/* Mid row: txn ID + date */}
        <View style={styles.midRow}>
          <View style={styles.txnIdRow}>
            <MaterialCommunityIcons
              name="tag-outline"
              size={11}
              color={colors.text.muted}
              style={{ marginRight: 3 }}
            />
            <Text style={styles.txnId}>{item.id}</Text>
          </View>
          <View style={styles.dateRow}>
            <MaterialCommunityIcons
              name="calendar-outline"
              size={11}
              color={colors.text.muted}
              style={{ marginRight: 3 }}
            />
            <Text style={styles.date}>{item.date}</Text>
          </View>
        </View>

        {/* Bottom row: payment method + amount + gold weight */}
        <View style={styles.bottomRow}>
          {/* Method pill */}
          <View style={[styles.methodPill, { backgroundColor: colors.background.muted }]}>
            <MaterialCommunityIcons
              name={getMethodIcon(item.method) as any}
              size={13}
              color={colors.text.secondary}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.methodText} numberOfLines={1}>{item.method}</Text>
          </View>

          {/* Amount + gold weight */}
          <View style={styles.amountBlock}>
            <Text style={[styles.amount, isFailed && styles.amountFailed]}>{item.amount}</Text>
            {isSuccess && !!item.weight && (
              <View style={styles.goldWeightRow}>
                <MaterialCommunityIcons
                  name="gold"
                  size={10}
                  color={Colors.gold.gold}
                  style={{ marginRight: 2 }}
                />
                <Text style={styles.goldWeight}>+{item.weight}</Text>
              </View>
            )}
            {isFailed && (
              <Text style={styles.failedNote}>{t('notCredited')}</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.76}
        onPress={() => onPress(item)}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${item.id}`}
      >
        {cardContent}
      </TouchableOpacity>
    );
  }

  return cardContent;
});

TransactionCard.displayName = 'TransactionCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: Radius.lg,
    marginBottom: Spacing[3],
    borderWidth: 1,
    borderColor: colors.border.muted,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: isDark ? 0.25 : 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  accentBar: {
    width: 4,
    borderTopLeftRadius: Radius.lg,
    borderBottomLeftRadius: Radius.lg,
  },
  accentSuccess: {
    backgroundColor: Colors.semantic.success,
  },
  accentFailed: {
    backgroundColor: Colors.semantic.error,
  },
  accentPending: {
    backgroundColor: Colors.semantic.warning,
  },
  body: {
    flex: 1,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[3],
    gap: Spacing[2],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing[2],
  },
  schemeName: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  midRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txnIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txnId: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: colors.text.muted,
    letterSpacing: 0.3,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: colors.text.muted,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing[1],
  },
  methodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[2],
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  methodText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: colors.text.secondary,
    maxWidth: 120,
  },
  amountBlock: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  amountFailed: {
    color: Colors.semantic.error,
    textDecorationLine: 'line-through',
  },
  goldWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  goldWeight: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.gold.gold,
  },
  failedNote: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.semantic.error,
    marginTop: 2,
  },
});

export default TransactionCard;
