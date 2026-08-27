/**
 * AGS Thangamaligai — Component: TransactionDetailModal
 *
 * Full-screen modal showing the detail view of a single transaction.
 * Design: brand-dark hero section (status icon + amount) + white order-details card + action buttons.
 */

import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { TransactionItem } from './TransactionCard';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../utils/i18n';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function amountToWords(amountStr: string): string {
  // Strip currency symbols and commas, parse number
  const num = parseInt(amountStr.replace(/[^\d]/g, ''), 10);
  if (isNaN(num)) return '';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  function convert(n: number): string {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
  }

  const words = convert(num);
  return words
    ? words.charAt(0).toUpperCase() + words.slice(1) + ' only'
    : '';
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TransactionDetailModalProps {
  visible: boolean;
  item: TransactionItem | null;
  onClose: () => void;
  onRetry?: (item: TransactionItem) => void;
  onSupport?: (item: TransactionItem) => void;
}

// ─── Detail Row ───────────────────────────────────────────────────────────────

const DetailRow = memo(({
  label,
  value,
  valueColor,
  valueMono,
}: {
  label: string;
  value: string;
  valueColor?: string;
  valueMono?: boolean;
}) => {
  const { colors } = useTheme();
  return (
    <View style={detailRowStyles.row}>
      <Text style={[detailRowStyles.label, { color: colors.text.muted }]}>{label}</Text>
      <Text
        style={[
          detailRowStyles.value,
          { color: valueColor ?? colors.text.primary },
          valueMono && detailRowStyles.monoValue,
        ]}
        numberOfLines={1}
        ellipsizeMode="middle"
      >
        {value || '—'}
      </Text>
    </View>
  );
});

const detailRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.gray200,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    flex: 1,
  },
  value: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    textAlign: 'right',
    flex: 1,
  },
  monoValue: {
    fontFamily: FontFamily.regular,
    letterSpacing: 0.3,
  },
});

// ─── Component ────────────────────────────────────────────────────────────────

export const TransactionDetailModal = memo<TransactionDetailModalProps>(({
  visible,
  item,
  onClose,
  onRetry,
  onSupport,
}) => {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors, isDark);

  const handleRetry = useCallback(() => {
    if (item) onRetry?.(item);
  }, [item, onRetry]);

  const handleSupport = useCallback(() => {
    if (item) onSupport?.(item);
  }, [item, onSupport]);

  if (!item) return null;

  const isSuccess = item.status === 'Success';
  const isFailed = item.status === 'Failed';
  const isPending = item.status === 'Pending';

  // Hero background — deep brand maroon for failed/pending, deep success for success
  const heroColor = isSuccess ? '#0D5C2E' : Colors.brand.primaryDark;

  // Status icon
  const statusIcon = isSuccess ? 'check' : isFailed ? 'close' : 'clock-outline';
  const statusIconColor = isSuccess ? Colors.semantic.successLight : Colors.semantic.errorLight;
  const statusIconBg = isSuccess
    ? 'rgba(0, 200, 83, 0.20)'
    : 'rgba(229, 57, 53, 0.25)';

  const statusTitle = isSuccess
    ? t('paymentSuccessful')
    : isFailed
    ? t('paymentFailedTitle')
    : t('paymentPending');

  const amountWords = amountToWords(item.amount);

  return (
    <Modal
      visible={visible}
      transparent={false}
      statusBarTranslucent
      hardwareAccelerated
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.root, { backgroundColor: heroColor }]}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>

          {/* ── Back button ── */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Back to history"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={Colors.neutral.white} />
            <Text style={styles.backBtnText}>{t('transactionDetail')}</Text>
          </TouchableOpacity>

          {/* ── Hero section ── */}
          <View style={styles.heroSection}>
            {/* Status icon circle */}
            <View style={[styles.statusIconOuter, { backgroundColor: statusIconBg }]}>
              <MaterialIcons name={statusIcon as any} size={32} color={statusIconColor} />
            </View>

            {/* Status title */}
            <Text style={styles.statusTitle}>{statusTitle}</Text>

            {/* Amount */}
            <Text style={[styles.amount, isFailed && styles.amountFailed]}>
              {item.amount}
            </Text>

            {/* Words */}
            {amountWords !== '' && (
              <Text style={styles.amountWords}>{amountWords}</Text>
            )}

            {/* Gold credit chip — only on success */}
            {isSuccess && !!item.weight && (
              <View style={styles.goldChip}>
                <MaterialCommunityIcons name="gold" size={14} color={Colors.gold.goldLight} style={{ marginRight: 4 }} />
                <Text style={styles.goldChipText}>+{item.weight} {t('goldCreditedSuccess')}</Text>
              </View>
            )}
          </View>
        </SafeAreaView>

        {/* ── Bottom sheet ── */}
        <View style={[styles.sheet, { backgroundColor: colors.background.card }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetContent}
          >
            {/* Section title */}
            <Text style={[styles.sectionTitle, { color: colors.text.muted }]}>{t('orderDetails')}</Text>

            {/* Detail rows */}
            <View style={[styles.detailTable, { borderTopWidth: 1, borderTopColor: Colors.neutral.gray200 }]}>
              <DetailRow label={t('date')} value={item.date} />
              <DetailRow label={t('orderId')} value={item.id} valueMono />
              <DetailRow label={t('schemeNameLabel')} value={item.scheme} />
              {isSuccess && (
                <DetailRow
                  label={t('goldRateLabel')}
                  value={`₹${(item.goldRatePerGram || 7200).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / g`}
                />
              )}
              <DetailRow label={t('amount')} value={item.amount} />
              <DetailRow label={t('paymentMethodLabel')} value={item.method} />
              <DetailRow
                label={t('bankRefNoLabel')}
                value={isSuccess ? `REF-${item.id.replace('TXN-', '')}` : ''}
              />
              <DetailRow
                label={t('transactionId')}
                value={isSuccess ? `TXID-${item.id.replace('TXN-', '')}` : ''}
              />
              <DetailRow
                label={t('statusLabel')}
                value={
                  item.status === 'Success'
                    ? t('statusSuccess')
                    : item.status === 'Failed'
                    ? t('statusFailed')
                    : t('statusPending')
                }
                valueColor={
                  isSuccess
                    ? Colors.semantic.success
                    : isFailed
                    ? Colors.semantic.error
                    : Colors.semantic.warning
                }
              />
            </View>

          </ScrollView>

          {/* ── Back to history (on successful or failed transaction details) ── */}
          {(isSuccess || isFailed) && (
            <SafeAreaView edges={['bottom']} style={[styles.backToHistoryBar, { borderTopColor: colors.border.muted }]}>
              <TouchableOpacity
                style={[styles.backToHistoryBtn, { backgroundColor: Colors.brand.primaryDark }]}
                onPress={onClose}
                activeOpacity={0.82}
              >
                <MaterialCommunityIcons name="history" size={16} color={Colors.neutral.white} style={{ marginRight: 6 }} />
                <Text style={styles.backToHistoryText}>{t('backToHistory')}</Text>
              </TouchableOpacity>
            </SafeAreaView>
          )}
        </View>
      </View>
    </Modal>
  );
});

TransactionDetailModal.displayName = 'TransactionDetailModal';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 0,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    gap: Spacing[2],
  },
  backBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    color: Colors.neutral.white,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: Spacing[5],
    paddingBottom: Spacing[8],
    paddingHorizontal: Spacing[6],
  },
  statusIconOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
  },
  statusTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    marginBottom: Spacing[2],
    textAlign: 'center',
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: 38,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    letterSpacing: 0.5,
    marginBottom: Spacing[1],
  },
  amountFailed: {
    color: Colors.semantic.errorLight,
  },
  amountWords: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginBottom: Spacing[3],
  },
  goldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(201, 146, 10, 0.22)',
    borderWidth: 1,
    borderColor: Colors.gold.goldBorder,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1],
    marginTop: Spacing[2],
  },
  goldChipText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.gold.goldLight,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  sheetContent: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[5],
    paddingBottom: Spacing[4],
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: Spacing[2],
  },
  detailTable: {
    marginBottom: Spacing[5],
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    marginBottom: Spacing[2],
  },
  actionBtn: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  actionBtnOutline: {
    borderWidth: 1.5,
  },
  actionBtnFilled: {
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  actionBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  backToHistoryBar: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[3],
    paddingBottom: Platform.OS === 'ios' ? 0 : Spacing[3],
    borderTopWidth: 1,
  },
  backToHistoryBtn: {
    height: 50,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  backToHistoryText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
  },
});

export default TransactionDetailModal;
