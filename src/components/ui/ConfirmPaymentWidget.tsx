/**
 * AGS Thangamaligai — Component: ConfirmPaymentWidget
 * 
 * A premium, highly interactive reusable widget that renders a full payment calculator
 * matching the user's requested layout:
 * - Today's Live Rates (Gold & Silver gradient pills)
 * - Order Summary & Chit Benefits (e.g. 2% benefit)
 * - Dual-way Converter (Weight <-> Amount) with vertically-stacked +/- adjustment controls
 * - Quick Select Chips (Fixed Amounts + Grams)
 * - "Pay CashFree" CTA Button
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTheme } from '@/hooks/useTheme';
import { useRateStore } from '@/stores/rateStore';
import { useSchemeStore } from '@/stores/schemeStore';
import { resolveSchemeRule, formatFriendlyDate, calculateNextDueDate } from '@/utils/schemeRules';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { useTranslation } from '@/utils/i18n';

export interface ConfirmPaymentWidgetProps {
  schemeId: string;
  schemeName: string;
  initialAmount: number;
  benefitPercent?: number; // e.g. 2 for 2%
  onPay: (amount: number, goldRate: number) => void;
}

export const ConfirmPaymentWidget: React.FC<ConfirmPaymentWidgetProps> = ({
  schemeId,
  schemeName,
  initialAmount,
  benefitPercent = 2,
  onPay,
}) => {
  const { colors, isDark } = useTheme();
  const { currentRates, fetchRates } = useRateStore();
  const { t } = useTranslation();

  // Retrieve scheme and payment entry from Zustand store
  const schemes = useSchemeStore((state) => state.schemes);
  const payments = useSchemeStore((state) => state.payments);
  const schemeObj = schemes.find((s) => s.schemeId === schemeId);
  const schemeType = schemeObj?.type || 'FIXED_TERM';

  const entry = payments[schemeId];
  const additionalPaid = entry?.additionalPaid ?? 0;

  // Resolve scheme rule dynamically based on terms and conditions
  const rule = useMemo(() => {
    let currentDueDate = schemeObj?.nextDueDate || '';
    if (schemeObj && additionalPaid > 0 && schemeObj.nextDueDate) {
      // First resolve rules without due date to know frequency
      const tempRule = resolveSchemeRule(schemeName, schemeType, initialAmount, currentDueDate);
      let tempDueDate = currentDueDate.split('T')[0];
      for (let i = 0; i < additionalPaid; i++) {
        tempDueDate = calculateNextDueDate(tempDueDate, tempRule.frequency);
      }
      currentDueDate = tempDueDate;
    }
    return resolveSchemeRule(schemeName, schemeType, initialAmount, currentDueDate);
  }, [schemeName, schemeType, initialAmount, schemeObj?.nextDueDate, additionalPaid]);

  const goldRate = currentRates.gold.ratePerGram || 7200;
  const silverRate = currentRates.silver.ratePerGram || 260;

  // Active Rate Refresh State
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    updateTime();
  }, [currentRates]);

  const updateTime = () => {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }) + ' ' + now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    setLastUpdated(formatted);
  };

  const handleRefresh = async () => {
    await fetchRates();
    updateTime();
  };

  // State Inputs
  const [amountStr, setAmountStr] = useState<string>(initialAmount.toString());
  const [weightStr, setWeightStr] = useState<string>((initialAmount / goldRate).toFixed(3));

  // Sync state if initialAmount changes
  useEffect(() => {
    setAmountStr(initialAmount.toString());
    setWeightStr((initialAmount / goldRate).toFixed(3));
  }, [initialAmount, goldRate]);

  // Derived Calculations
  const amountVal = useMemo(() => {
    const val = parseFloat(amountStr.replace(/[^0-9.]/g, ''));
    return isNaN(val) || val <= 0 ? 0 : val;
  }, [amountStr]);

  const weightVal = useMemo(() => {
    const val = parseFloat(weightStr.replace(/[^0-9.]/g, ''));
    return isNaN(val) || val <= 0 ? 0 : val;
  }, [weightStr]);

  // Validation State
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    if (rule.amountInputBehavior === 'editable') {
      if (amountVal < rule.minAmount) {
        setValidationError(rule.validationMessages.minAmountError);
      } else if (amountVal > rule.maxAmount) {
        setValidationError(rule.validationMessages.maxAmountError);
      } else {
        setValidationError('');
      }
    } else {
      setValidationError('');
    }
  }, [amountVal, rule]);

  // Bonus/Benefit Calculations
  const bonusWeight = useMemo(() => {
    return weightVal * (rule.benefitPercent / 100);
  }, [weightVal, rule.benefitPercent]);

  const youGetWeight = useMemo(() => {
    return weightVal + bonusWeight;
  }, [weightVal, bonusWeight]);

  const bonusAmount = useMemo(() => {
    return amountVal * (rule.benefitPercent / 100);
  }, [amountVal, rule.benefitPercent]);

  const youGetAmount = useMemo(() => {
    return amountVal + bonusAmount;
  }, [amountVal, bonusAmount]);

  // Handlers for Amount/Weight updates
  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setAmountStr(cleaned);
    const numeric = parseFloat(cleaned) || 0;
    if (numeric > 0) {
      setWeightStr((numeric / goldRate).toFixed(3));
    } else {
      setWeightStr('0.000');
    }
  };

  const handleWeightChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    setWeightStr(cleaned);
    const numeric = parseFloat(cleaned) || 0;
    if (numeric > 0) {
      setAmountStr(Math.round(numeric * goldRate).toString());
    } else {
      setAmountStr('0');
    }
  };

  // Stack button Adjusters
  const incrementWeight = () => {
    const nextVal = (weightVal + 0.1);
    setWeightStr(nextVal.toFixed(3));
    setAmountStr(Math.round(nextVal * goldRate).toString());
  };

  const decrementWeight = () => {
    const nextVal = Math.max(0, weightVal - 0.1);
    setWeightStr(nextVal.toFixed(3));
    setAmountStr(Math.round(nextVal * goldRate).toString());
  };

  const incrementAmount = () => {
    const nextVal = amountVal + 500;
    setAmountStr(nextVal.toString());
    setWeightStr((nextVal / goldRate).toFixed(3));
  };

  const decrementAmount = () => {
    const nextVal = Math.max(0, amountVal - 500);
    setAmountStr(nextVal.toString());
    setWeightStr((nextVal / goldRate).toFixed(3));
  };

  // Quick Select Controls
  const addFixedAmount = (amt: number) => {
    const nextVal = amountVal + amt;
    setAmountStr(nextVal.toString());
    setWeightStr((nextVal / goldRate).toFixed(3));
  };

  const setFixedWeight = (g: number) => {
    setWeightStr(g.toFixed(3));
    setAmountStr(Math.round(g * goldRate).toString());
  };

  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* ── TODAY'S RATE CARD ── */}
      <View style={[styles.rateCard, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
        <View style={styles.rateHeader}>
          <View>
            <Text style={[styles.rateTitle, { color: colors.text.primary }]}>{t('todaysRate')}</Text>
            <Text style={[styles.rateTime, { color: colors.text.muted }]}>
              Last Updated @ {lastUpdated || 'July 03 2026 09:47:10 AM'}
            </Text>
          </View>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshBtn} activeOpacity={0.7}>
            <MaterialCommunityIcons name="cached" size={20} color={colors.brand.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.ratePillsRow}>
          {/* Gold Pill */}
          <View
            style={[
              styles.ratePill,
              {
                backgroundColor: isDark ? '#3E2F0A' : '#FFF7E6',
                borderColor: isDark ? '#543D0A' : '#FFEAA8',
                borderWidth: 1,
              }
            ]}
          >
            <Text style={[styles.pillLabel, { color: isDark ? '#FFF' : '#8A6D00' }]}>Gold(1gram)</Text>
            <Text style={[styles.pillValue, { color: isDark ? '#FFD700' : '#B38F00' }]}>
              ₹{goldRate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Text>
          </View>

          {/* Silver Pill */}
          <View
            style={[
              styles.ratePill,
              {
                backgroundColor: isDark ? '#262626' : '#F1F5F9',
                borderColor: isDark ? '#424242' : '#CBD5E1',
                borderWidth: 1,
              }
            ]}
          >
            <Text style={[styles.pillLabel, { color: isDark ? '#FFF' : '#475569' }]}>Silver(1gram)</Text>
            <Text style={[styles.pillValue, { color: isDark ? '#E2E8F0' : '#334155' }]}>
              ₹{silverRate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
      </View>

      {/* ── ORDER SUMMARY CARD ── */}
      <View style={[styles.summaryCard, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
        <Text style={[styles.summaryTitle, { color: colors.text.primary }]}>{t('orderSummary')}</Text>
        
        <View style={styles.summaryGrid}>
          {/* Row 1 */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('schemeNo')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>{schemeId}</Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('chitName')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>{schemeName}</Text>
            </View>
          </View>

          {/* Row 2 */}
          <View style={[styles.summaryRow, { marginTop: Spacing[4] }]}>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('paymentFrequency')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>{rule.frequency}</Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('dueDuration')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>{rule.dueDurationDays} {rule.dueDurationDays === 1 ? 'Day' : 'Days'}</Text>
            </View>
          </View>

          {/* Row 3 */}
          <View style={[styles.summaryRow, { marginTop: Spacing[4] }]}>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('nextDueDateLabel')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>{formatFriendlyDate(rule.nextDueDate)}</Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[styles.gridLabel, { color: colors.text.muted }]}>{t('chitMode')}</Text>
              <Text style={[styles.gridValue, { color: colors.text.primary }]}>METAL</Text>
            </View>
          </View>
        </View>

        <View style={styles.benefitAlertWrap}>
          <Text style={[styles.benefitAlertLabel, { color: colors.text.secondary }]}>
            This transaction will earn you the following benefit
          </Text>
          <Text style={[styles.benefitAlertValue, { color: colors.brand.primary }]}>
            {rule.benefitPercent} %
          </Text>
        </View>

        {/* ── DUAL CONVERTER AREA ── */}
        <View style={styles.calculatorSection}>
          {/* Row 1: Weight Inputs */}
          <View style={styles.converterPairRow}>
            {/* Input Weight */}
            <View style={[
              styles.inputBox, 
              { 
                borderColor: rule.amountInputBehavior === 'fixed' ? colors.border.muted : colors.brand.primary,
                backgroundColor: rule.amountInputBehavior === 'fixed' ? (isDark ? '#222' : '#f9f9f9') : 'transparent',
              }
            ]}>
              <Text style={[
                styles.floatingLabel, 
                { 
                  backgroundColor: colors.background.elevated, 
                  color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.brand.primary 
                }
              ]}>
                Weight
              </Text>
              <View style={styles.inputInner}>
                <Text style={[styles.inputPrefix, { color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.text.primary }]}>g</Text>
                <TextInput
                  style={[styles.textInput, { color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.text.primary }]}
                  keyboardType="numeric"
                  value={weightStr}
                  onChangeText={handleWeightChange}
                  editable={rule.amountInputBehavior === 'editable'}
                />
              </View>
              {/* Stacked adjusters */}
              {rule.amountInputBehavior === 'editable' && (
                <View style={styles.adjusterStack}>
                  <TouchableOpacity onPress={incrementWeight} style={styles.adjustBtnTop}>
                    <MaterialCommunityIcons name="plus" size={14} color="#FFF" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={decrementWeight} style={styles.adjustBtnBottom}>
                    <MaterialCommunityIcons name="minus" size={14} color="#666" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Display You Get Weight */}
            <View style={[styles.inputBox, styles.displayBox, { borderColor: colors.border.default }]}>
              <Text style={[styles.floatingLabel, { backgroundColor: colors.background.elevated, color: colors.text.muted }]}>
                You Get Weight
              </Text>
              <View style={styles.displayInner}>
                <View style={styles.displayMain}>
                  <Text style={[styles.displayPrefix, { color: colors.text.primary }]}>g</Text>
                  <Text style={[styles.displayValueText, { color: colors.text.primary }]}>
                    {youGetWeight.toFixed(3)}
                  </Text>
                </View>
                <View style={styles.bonusRow}>
                  <Text style={[styles.bonusTag, { color: colors.brand.primary }]}>{t('bonusLabel')}</Text>
                  <Text style={[styles.bonusWeightVal, { color: colors.brand.primary }]}>
                    {bonusWeight.toFixed(3)}g
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Interchange Icon */}
          <View style={styles.interchangeRow}>
            <MaterialCommunityIcons name="swap-vertical" size={24} color={colors.brand.primary} />
          </View>

          {/* Row 2: Amount Inputs */}
          <View style={styles.converterPairRow}>
            {/* Input Amount */}
            <View style={[
              styles.inputBox, 
              { 
                borderColor: rule.amountInputBehavior === 'fixed' ? colors.border.muted : colors.brand.primary,
                backgroundColor: rule.amountInputBehavior === 'fixed' ? (isDark ? '#222' : '#f9f9f9') : 'transparent',
              }
            ]}>
              <Text style={[
                styles.floatingLabel, 
                { 
                  backgroundColor: colors.background.elevated, 
                  color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.brand.primary 
                }
              ]}>
                Amount
              </Text>
              <View style={styles.inputInner}>
                <Text style={[styles.inputPrefix, { color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.text.primary }]}>₹</Text>
                <TextInput
                  style={[styles.textInput, { color: rule.amountInputBehavior === 'fixed' ? colors.text.muted : colors.text.primary }]}
                  keyboardType="numeric"
                  value={amountStr}
                  onChangeText={handleAmountChange}
                  editable={rule.amountInputBehavior === 'editable'}
                />
              </View>
              {/* Stacked adjusters */}
              {rule.amountInputBehavior === 'editable' && (
                <View style={styles.adjusterStack}>
                  <TouchableOpacity onPress={incrementAmount} style={styles.adjustBtnTop}>
                    <MaterialCommunityIcons name="plus" size={14} color="#FFF" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={decrementAmount} style={styles.adjustBtnBottom}>
                    <MaterialCommunityIcons name="minus" size={14} color="#666" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Display You Get Amount */}
            <View style={[styles.inputBox, styles.displayBox, { borderColor: colors.border.default }]}>
              <Text style={[styles.floatingLabel, { backgroundColor: colors.background.elevated, color: colors.text.muted }]}>
                You Get Amount
              </Text>
              <View style={styles.displayInner}>
                <View style={styles.displayMain}>
                  <Text style={[styles.displayPrefix, { color: colors.text.primary }]}>₹</Text>
                  <Text style={[styles.displayValueText, { color: colors.text.primary }]}>
                    {Math.round(youGetAmount).toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={styles.bonusRow}>
                  <Text style={[styles.bonusTag, { color: colors.brand.primary }]}>{t('bonusLabel')}</Text>
                  <Text style={[styles.bonusWeightVal, { color: colors.brand.primary }]}>
                    ₹ {Math.round(bonusAmount).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Helper / Validation message */}
          <View style={styles.infoTextContainer}>
            {validationError ? (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="alert-circle-outline" size={14} color={colors.text.negative} />
                <Text style={[styles.infoText, { color: colors.text.negative }]}>{validationError}</Text>
              </View>
            ) : rule.amountInputBehavior === 'fixed' ? (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="lock-outline" size={14} color={colors.brand.primary} />
                <Text style={[styles.infoText, { color: colors.text.secondary }]}>
                  Instalment amount is fixed per scheme Terms & Conditions.
                </Text>
              </View>
            ) : (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="information-outline" size={14} color={colors.text.secondary} />
                <Text style={[styles.infoText, { color: colors.text.secondary }]}>
                  Limits: ₹{rule.minAmount.toLocaleString('en-IN')} - ₹{rule.maxAmount.toLocaleString('en-IN')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ── SELECT FIXED AMOUNT BUTTONS ── */}
        {rule.amountInputBehavior === 'editable' && (
          <View style={styles.quickSelectorsContainer}>
            <Text style={[styles.quickTitle, { color: colors.text.secondary }]}>{t('orSelectFixed')}</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              <TouchableOpacity onPress={() => addFixedAmount(50)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>+₹50</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => addFixedAmount(100)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>+₹100</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => addFixedAmount(200)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>+₹200</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => addFixedAmount(500)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>+₹500</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => addFixedAmount(1000)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>+₹1000</Text>
              </TouchableOpacity>
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.chipsScroll, { marginTop: Spacing[2] }]}>
              <TouchableOpacity onPress={() => setFixedWeight(1)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>1G</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFixedWeight(2)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>2G</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFixedWeight(3)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>3G</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFixedWeight(4)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>4G</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFixedWeight(5)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>5G</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFixedWeight(6)} style={[styles.chipPill, { backgroundColor: colors.background.muted }]}>
                <Text style={[styles.chipPillText, { color: colors.text.primary }]}>6G</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}
      </View>

      {/* ── PAY CASHFREE CTA BUTTON ── */}
      <TouchableOpacity
        style={[
          styles.payBtn, 
          { 
            backgroundColor: colors.brand.primary,
            opacity: (amountVal <= 0 || !!validationError) ? 0.55 : 1
          }
        ]}
        onPress={() => onPay(amountVal, goldRate)}
        disabled={amountVal <= 0 || !!validationError}
        activeOpacity={0.88}
      >
        <MaterialCommunityIcons name="currency-usd" size={20} color="#FFF" style={{ marginRight: Spacing[1] }} />
        <Text style={styles.payBtnText}>{t('payCashfree')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing[4],
    paddingBottom: Spacing[10],
  },
  rateCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  rateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[3.5],
  },
  rateTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  rateTime: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    marginTop: 2,
  },
  refreshBtn: {
    padding: Spacing[1],
  },
  ratePillsRow: {
    flexDirection: 'row',
    gap: Spacing[3],
  },
  ratePill: {
    flex: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[4],
    justifyContent: 'center',
  },
  pillLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    marginBottom: 2,
  },
  pillValue: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
  },
  summaryCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing[4],
    marginBottom: Spacing[5],
  },
  summaryTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[4],
  },
  summaryGrid: {
    marginBottom: Spacing[4],
  },
  summaryRow: {
    flexDirection: 'row',
  },
  summaryCol: {
    flex: 1,
  },
  gridLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    marginBottom: Spacing[1],
  },
  gridValue: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    fontWeight: FontWeight.bold,
  },
  benefitAlertWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing[3.5],
    marginBottom: Spacing[6],
  },
  benefitAlertLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: Spacing[2],
  },
  benefitAlertValue: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    fontWeight: FontWeight.bold,
  },
  calculatorSection: {
    gap: Spacing[3],
  },
  converterPairRow: {
    flexDirection: 'row',
    gap: Spacing[3],
  },
  inputBox: {
    flex: 1,
    height: 60,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3.5],
    justifyContent: 'center',
    position: 'relative',
  },
  displayBox: {
    backgroundColor: 'transparent',
  },
  floatingLabel: {
    position: 'absolute',
    top: -9,
    left: 12,
    fontSize: 10,
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    paddingHorizontal: 4,
  },
  inputInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 28, // Leave room for adjusters
  },
  inputPrefix: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    marginRight: 6,
  },
  textInput: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
    padding: 0,
  },
  displayInner: {
    flex: 1,
    justifyContent: 'center',
  },
  displayMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  displayPrefix: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    marginRight: 6,
  },
  displayValueText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
  },
  bonusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  bonusTag: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    fontWeight: FontWeight.bold,
  },
  bonusWeightVal: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
  },
  adjusterStack: {
    position: 'absolute',
    right: 8,
    top: 4,
    bottom: 4,
    width: 24,
    justifyContent: 'space-between',
  },
  adjustBtnTop: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#800020', // Maroon
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnBottom: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E2E8F0', // Gray
    alignItems: 'center',
    justifyContent: 'center',
  },
  interchangeRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing[1],
  },
  quickSelectorsContainer: {
    marginTop: Spacing[6],
  },
  quickTitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginBottom: Spacing[2.5],
  },
  chipsScroll: {
    flexGrow: 0,
  },
  chipPill: {
    paddingHorizontal: Spacing[3.5],
    paddingVertical: Spacing[2],
    borderRadius: Radius.full,
    marginRight: Spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    fontWeight: FontWeight.bold,
  },
  payBtn: {
    height: 52,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  payBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  infoTextContainer: {
    marginTop: Spacing[3],
    paddingHorizontal: Spacing[1],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    marginLeft: Spacing[1.5],
  },
});

export default ConfirmPaymentWidget;
