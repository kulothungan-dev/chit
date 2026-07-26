/**
 * AGS Thangamaligai — Component: InvestmentCalculator
 *
 * Interactive calculator card on the Home dashboard allowing users to input/select
 * an investment amount, choose gold purity (22K or 24K), select a savings scheme,
 * and view dynamic live gold weight conversions and maturity benefits.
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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card, Dropdown } from '@/components/ui';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useRateStore } from '@/stores/rateStore';
import { mockSavingSchemes } from '../data/home.mock';

type GoldType = '22K' | '24K';

const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000];

export const InvestmentCalculator = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { currentRates } = useRateStore();

  // State Inputs
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [goldType, setGoldType] = useState<GoldType>('22K');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>('prod-golden-seed');

  // Pulsing dot animation helper
  const [pulse, setPulse] = useState(true);
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse((p) => !p);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Parse entered amount safely
  const amount = useMemo(() => {
    const parsed = parseFloat(amountInput.replace(/[^0-9.]/g, ''));
    return isNaN(parsed) || parsed <= 0 ? 0 : parsed;
  }, [amountInput]);

  // Map schemes to dropdown options
  const schemeOptions = useMemo(() => {
    return mockSavingSchemes.map((s) => ({
      label: s.name.replace(' - MONTHLY', '').replace(' SCHEME', ''),
      value: s.id,
    }));
  }, []);

  const selectedScheme = useMemo(() => {
    return mockSavingSchemes.find((s) => s.id === selectedSchemeId) || mockSavingSchemes[0];
  }, [selectedSchemeId]);

  // Adjust standard 22K rate per gram to selected gold purity
  // Base rate (22K) from store, 24K rate is calculated proportionally (24/22)
  const currentGoldRate = useMemo(() => {
    const baseRate = currentRates.gold.ratePerGram;
    if (goldType === '24K') {
      return baseRate * (24 / 22);
    }
    return baseRate;
  }, [currentRates.gold.ratePerGram, goldType]);

  // Calculate equivalent weight
  const calculatedWeight = useMemo(() => {
    if (currentGoldRate <= 0 || amount <= 0) return 0;
    return amount / currentGoldRate;
  }, [amount, currentGoldRate]);

  // Calculate 11-month estimated totals (assuming standard term)
  const totalInvested = useMemo(() => {
    if (selectedScheme.id === 'prod-one-time') {
      return amount; // Lump sum
    }
    return amount * 11;
  }, [amount, selectedScheme.id]);

  const totalAccumulatedWeight = useMemo(() => {
    if (selectedScheme.id === 'prod-one-time') {
      return calculatedWeight;
    }
    return calculatedWeight * 11;
  }, [calculatedWeight, selectedScheme.id]);

  // Handle Quick Amount Press
  const handleQuickAmountPress = (val: number) => {
    setAmountInput(val.toString());
  };

  // Handle Join Press
  const handleJoinPress = () => {
    router.push({
      pathname: '/(app)/scheme-details',
      params: { type: selectedScheme.type, name: selectedScheme.name },
    } as any);
  };

  // Get specific scheme benefit descriptive tags
  const maturityBenefitText = useMemo(() => {
    switch (selectedScheme.id) {
      case 'prod-golden-seed':
        return `Weight-based scheme. Pay monthly and secure ${totalAccumulatedWeight.toFixed(3)}g of gold. Get 50% Making/Wastage charges discount on maturity.`;
      case 'prod-golden-money':
        const bonusInstalment = amount;
        return `Amount-based scheme. Save cash and receive 1 full month bonus instalment (value ₹${bonusInstalment.toLocaleString('en-IN')}) OR 0% Making/Wastage charges on maturity.`;
      case 'prod-daily-savings':
        return `Flexible daily savings scheme. Accumulate funds at your convenience. Enjoy 0% Making & Wastage charges on maturity.`;
      case 'prod-one-time':
        return `One-time lump sum investment. Buy gold at today's rate and get 100% discount on making/wastage charges upon maturity.`;
      case 'prod-digi-gold':
        return `Digital Gold account. Buy pure 24K gold anytime. Redeem as physical jewellery or sell back dynamically.`;
      default:
        return 'Enjoy premium features, zero making charges, and secure jewellery savings.';
    }
  }, [selectedScheme.id, amount, totalAccumulatedWeight]);

  const styles = getStyles(colors, isDark);

  return (
    <Card variant="default" style={styles.calculatorCard} elevated>
      {/* Title Header with live pulse */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleWrap}>
          <MaterialCommunityIcons name="calculator-variant" size={20} color={Colors.gold.gold} />
          <Text style={styles.cardTitle}>{t('schemeBenefitsCalculator')}</Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={[styles.liveDot, { opacity: pulse ? 1 : 0.4 }]} />
          <Text style={styles.liveText}>{t('liveRates')}</Text>
        </View>
      </View>

      <Text style={styles.subtitle}>
        Calculate equivalent gold weight instantly based on live gold market prices.
      </Text>

      {/* Input: Monthly Investment Amount */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>
          {selectedScheme.id === 'prod-one-time' ? 'LUMP SUM INVESTMENT' : 'MONTHLY SAVINGS AMOUNT'}
        </Text>
        <View style={styles.inputContainer}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.textInput}
            keyboardType="numeric"
            value={amountInput}
            onChangeText={(text) => setAmountInput(text.replace(/[^0-9]/g, ''))}
            placeholder={t('enterAmount')}
            placeholderTextColor={colors.text.muted}
          />
        </View>
      </View>

      {/* Quick Amount Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsContainer}
        contentContainerStyle={styles.chipsContent}
      >
        {QUICK_AMOUNTS.map((val) => {
          const isSelected = amount === val;
          return (
            <TouchableOpacity
              key={val}
              style={[styles.chip, isSelected && styles.chipActive]}
              onPress={() => handleQuickAmountPress(val)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                ₹{val.toLocaleString('en-IN')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Selection row: Gold Type & Scheme Selector */}
      <View style={styles.selectorsRow}>
        {/* Gold Purity Selector */}
        <View style={styles.halfSelector}>
          <Text style={styles.inputLabel}>{t('goldPurity')}</Text>
          <View style={styles.purityToggle}>
            <TouchableOpacity
              style={[styles.purityBtn, goldType === '22K' && styles.purityBtnActive]}
              onPress={() => setGoldType('22K')}
              activeOpacity={0.8}
            >
              <Text style={[styles.purityBtnText, goldType === '22K' && styles.purityBtnTextActive]}>
                22K (916)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.purityBtn, goldType === '24K' && styles.purityBtnActive]}
              onPress={() => setGoldType('24K')}
              activeOpacity={0.8}
            >
              <Text style={[styles.purityBtnText, goldType === '24K' && styles.purityBtnTextActive]}>
                24K (999)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Scheme Selector */}
        <View style={styles.halfSelector}>
          <Dropdown
            label={t('chooseScheme')}
            value={selectedSchemeId}
            options={schemeOptions}
            onValueChange={(val) => setSelectedSchemeId(val)}
          />
        </View>
      </View>

      {/* Dynamic Weight Accumulation Highlight */}
      <View style={styles.goldRateInfoRow}>
        <MaterialCommunityIcons name="information-outline" size={14} color={colors.text.muted} />
        <Text style={styles.goldRateInfoText}>
          Equivalent Rate: <Text style={styles.semibold}>₹{Math.round(currentGoldRate).toLocaleString('en-IN')}/gm</Text> for {goldType} Gold
        </Text>
      </View>

      {/* Investment Summary Result Box */}
      <View style={styles.summaryBox}>
        <View style={styles.summaryHeader}>
          <MaterialCommunityIcons name="seal" size={18} color={Colors.gold.gold} />
          <Text style={styles.summaryTitle}>{t('estimatedSavings')}</Text>
        </View>

        <View style={styles.summaryGrid}>
          {/* Col 1: Monthly Accumulation */}
          <View style={styles.summaryCol}>
            <Text style={styles.summaryLabel}>
              {selectedScheme.id === 'prod-one-time' ? 'Total Est. Weight' : 'Monthly Est. Weight'}
            </Text>
            <Text style={styles.summaryValue}>
              {calculatedWeight.toFixed(3)} <Text style={styles.summaryUnit}>gms</Text>
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          {/* Col 2: Total 11-Month Weight */}
          <View style={styles.summaryCol}>
            <Text style={styles.summaryLabel}>
              {selectedScheme.id === 'prod-one-time' ? 'Total Investment' : 'Total 11-Month Est. Weight'}
            </Text>
            {selectedScheme.id === 'prod-one-time' ? (
              <Text style={styles.summaryValue}>
                ₹{totalInvested.toLocaleString('en-IN')}
              </Text>
            ) : (
              <Text style={styles.summaryValue}>
                {totalAccumulatedWeight.toFixed(3)} <Text style={styles.summaryUnit}>gms</Text>
              </Text>
            )}
          </View>
        </View>

        {/* Scheme Specific Benefit Description */}
        <View style={styles.benefitDescWrap}>
          <Text style={styles.benefitDesc}>{maturityBenefitText}</Text>
        </View>
      </View>

      {/* CTA Button to proceed directly to Scheme Join page */}
      <TouchableOpacity
        style={styles.submitBtn}
        onPress={handleJoinPress}
        activeOpacity={0.88}
      >
        <Text style={styles.submitBtnText}>{t('joinSchemeNow')}</Text>
        <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </Card>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  calculatorCard: {
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: isDark ? '#3D3D3D' : '#E5E5E5',
    borderRadius: Radius.lg,
    backgroundColor: colors.background.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginVertical: Spacing[1],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[1.5],
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  cardTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DEF7EC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0E9F6E',
  },
  liveText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    color: '#03543F',
    fontWeight: FontWeight.bold,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: Spacing[4],
  },
  inputSection: {
    marginBottom: Spacing[3],
  },
  inputLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: colors.text.muted,
    marginBottom: Spacing[1.5],
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.muted,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: isDark ? '#3D3D3D' : '#E2E8F0',
    paddingHorizontal: Spacing[3.5],
    height: 48,
  },
  currencySymbol: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.gold.gold,
    marginRight: Spacing[1.5],
    fontWeight: FontWeight.bold,
  },
  textInput: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: colors.text.primary,
    padding: 0,
    fontWeight: FontWeight.bold,
  },
  chipsContainer: {
    marginBottom: Spacing[4],
    flexGrow: 0,
  },
  chipsContent: {
    gap: Spacing[2],
  },
  chip: {
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[2],
    borderRadius: Radius.full,
    backgroundColor: colors.background.muted,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  chipActive: {
    backgroundColor: 'rgba(201, 146, 10, 0.12)',
    borderColor: Colors.gold.gold,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
  chipTextActive: {
    color: Colors.gold.goldDark,
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
  },
  selectorsRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    marginBottom: Spacing[3],
    alignItems: 'flex-end',
  },
  halfSelector: {
    flex: 1,
  },
  purityToggle: {
    flexDirection: 'row',
    backgroundColor: colors.background.muted,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    padding: 3,
    height: 44,
  },
  purityBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radius.sm,
  },
  purityBtnActive: {
    backgroundColor: colors.background.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  purityBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: colors.text.secondary,
  },
  purityBtnTextActive: {
    fontFamily: FontFamily.bold,
    color: Colors.gold.gold,
    fontWeight: FontWeight.bold,
  },
  goldRateInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing[4],
    paddingHorizontal: 2,
  },
  goldRateInfoText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: colors.text.secondary,
  },
  semibold: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  summaryBox: {
    backgroundColor: isDark ? 'rgba(201, 146, 10, 0.05)' : Colors.gold.goldSurface,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(201, 146, 10, 0.25)' : Colors.gold.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing[3.5],
    marginBottom: Spacing[4],
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginBottom: Spacing[3.5],
    borderBottomWidth: 1,
    borderBottomColor: isDark ? 'rgba(201, 146, 10, 0.15)' : 'rgba(201, 146, 10, 0.20)',
    paddingBottom: Spacing[2],
  },
  summaryTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.gold.goldDark,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  summaryGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing[3],
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: isDark ? 'rgba(201, 146, 10, 0.18)' : 'rgba(201, 146, 10, 0.30)',
  },
  summaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: colors.text.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    fontWeight: FontWeight.bold,
    color: Colors.gold.gold,
  },
  summaryUnit: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
    color: colors.text.secondary,
  },
  benefitDescWrap: {
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
    borderRadius: Radius.sm,
    padding: Spacing[2.5],
    borderWidth: 0.5,
    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
  },
  benefitDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: colors.text.secondary,
    lineHeight: 16,
    textAlign: 'center',
  },
  submitBtn: {
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.brand.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
  },
});

export default InvestmentCalculator;
