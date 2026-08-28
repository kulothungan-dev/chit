/**
 * AGS Thangamaligai — Screen: Pay Now
 *
 * Route: /(app)/pay
 * Query params:
 *   schemeId   — scheme display ID  e.g. "DIGI-50"
 *   schemeName — scheme name        e.g. "DIGI GOLD"
 *   amount     — instalment amount  e.g. "5000"
 *   dueDate    — next due date      e.g. "2026-07-10"
 *
 * Fully integrated to render the premium ConfirmPaymentWidget
 * which matches the user's layout screenshot with live rates, Order Summary,
 * and a dual-way amount/weight interactive calculator.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';

import {
  AppHeader,
  Card,
  ConfirmationModal,
  Toggle,
  ConfirmPaymentWidget,
  KeyboardAvoidingContainer,
} from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useSchemeStore } from '@/stores/schemeStore';
import { useRateStore } from '@/stores/rateStore';
import { resolveSchemeRule, formatFriendlyDate, calculateNextDueDate } from '@/utils/schemeRules';
import { useMemo } from 'react';
import {
  Colors,
  FontFamily,
  FontSize,
  Spacing,
  Layout,
} from '@/constants';
import { showSuccess, showError, showSuccessWithAction } from '@/utils/toast';
import { sendAppNotification } from '@/services/notificationTemplates';
import { NotificationType } from '@/types';

export default function PayScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t, language } = useTranslation();

  const {
    schemeId = 'SCHEME',
    schemeName = 'Gold Saving Scheme',
    amount = '5000',
  } = useLocalSearchParams<{
    schemeId: string;
    schemeName: string;
    amount: string;
  }>();

  const amountNum = parseInt(amount, 10) || 0;

  // State
  const [customAmount, setCustomAmount] = useState<number>(amountNum);
  const [customGoldRate, setCustomGoldRate] = useState<number>(7200);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const { recordPaymentAttempt } = useSchemeStore();
  const liveGoldRate = useRateStore((state) => state.currentRates.gold.ratePerGram);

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
      const tempRule = resolveSchemeRule(schemeName, schemeType, amountNum, currentDueDate);
      let tempDueDate = currentDueDate.split('T')[0];
      for (let i = 0; i < additionalPaid; i++) {
        tempDueDate = calculateNextDueDate(tempDueDate, tempRule.frequency);
      }
      currentDueDate = tempDueDate;
    }
    return resolveSchemeRule(schemeName, schemeType, amountNum, currentDueDate);
  }, [schemeName, schemeType, amountNum, schemeObj?.nextDueDate, additionalPaid]);

  // Unique key per session-payment to prevent duplicate recording
  const [idempotencyKey] = React.useState(() => `PAY-${schemeId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const formattedCustomAmount = `₹${customAmount.toLocaleString('en-IN')}`;

  const handleConfirmPay = useCallback(async () => {
    setIsConfirmVisible(false);
    setIsPaying(true);
    // Simulate payment API call
    await new Promise((resolve) => setTimeout(resolve, 1800));
    
    const status = simulateFailure ? 'Failed' : 'Success';
    const activeRate = customGoldRate || liveGoldRate || 7200;
    
    // Record the payment attempt in the global store (all screens update instantly)
    recordPaymentAttempt(schemeId, status, customAmount, 'UPI (GPay)', activeRate, idempotencyKey);
    
    setIsPaying(false);
    if (simulateFailure) {
      sendAppNotification(NotificationType.PAYMENT_FAILED, {
        schemeName,
        schemeId,
      });
      showError(`Your payment of ${formattedCustomAmount} for ${schemeName} could not be processed.`, 'Payment Failed');
    } else {
      sendAppNotification(NotificationType.PAYMENT_SUCCESS, {
        amount: customAmount,
        schemeName,
        schemeId,
        paymentId: idempotencyKey,
      });
      showSuccessWithAction(
        `Payment of ${formattedCustomAmount} was successful!`,
        'Payment Successful',
        'VIEW',
        () => {
          router.push('/(app)/payment-history');
        }
      );
      router.back();
    }
  }, [recordPaymentAttempt, schemeId, simulateFailure, customAmount, customGoldRate, liveGoldRate, idempotencyKey, formattedCustomAmount, schemeName, router]);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background.app }]}
      edges={['left', 'right', 'bottom']}
    >
      {/* Header */}
      <AppHeader
        title={t('confirmPayment')}
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />

      {isPaying ? (
        <View style={[styles.flex, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator color={colors.brand.primary} size="large" />
          <Text style={[styles.payingText, { color: colors.text.secondary, marginTop: 12 }]}>
            {language === 'Tamil' ? 'பணம் செலுத்தப்படுகிறது...' : 'Processing payment…'}
          </Text>
        </View>
      ) : (
        <KeyboardAvoidingContainer style={styles.flex}>
          <ConfirmPaymentWidget
            schemeId={schemeId}
            schemeName={schemeName}
            initialAmount={amountNum}
            onPay={(amt, rate) => {
              setCustomAmount(amt);
              setCustomGoldRate(rate);
              setIsConfirmVisible(true);
            }}
          />

          {/* Simulation Controls */}
          <Card style={styles.simulateCard}>
            <View style={{ flex: 1, marginRight: Spacing[4] }}>
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: colors.text.primary }}>
                {language === 'Tamil' ? 'கட்டணம் தோல்வியடைவதை உருவகப்படுத்தவும்' : 'Simulate Payment Failure'}
              </Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: colors.text.secondary, marginTop: 2 }}>
                {language === 'Tamil' ? 'நிராகரிக்கப்பட்ட பரிவர்த்தனையை உருவகப்படுத்த இதை மாற்றவும்.' : 'Toggle this to simulate a rejected transaction.'}
              </Text>
            </View>
            <Toggle value={simulateFailure} onValueChange={setSimulateFailure} />
          </Card>
        </KeyboardAvoidingContainer>
      )}

      {/* ── Payment Confirmation Modal ──────────────────────────────────────── */}
      <ConfirmationModal
        visible={isConfirmVisible}
        title={t('confirmPayment')}
        message={
          language === 'Tamil'
            ? `UPI மூலம் ${schemeName}-க்காக ${formattedCustomAmount} செலுத்த வேண்டுமா?\n\nஇந்த கட்டணம் உங்கள் தவணையை நிறைவு செய்யும். உங்களது அடுத்த தவணை தேதி ${formatFriendlyDate(rule.nextDueDate)} ஆக மாற்றப்படும்.`
            : `Pay ${formattedCustomAmount} for ${schemeName} via UPI?\n\nThis payment will satisfy your due. Your next due date will be advanced to ${formatFriendlyDate(rule.nextDueDate)}.`
        }
        confirmLabel={language === 'Tamil' ? 'உறுதிசெய்து செலுத்து' : 'Confirm & Pay'}
        cancelLabel={t('cancel')}
        confirmVariant="primary"
        iconName="credit-card-outline"
        onConfirm={handleConfirmPay}
        onCancel={() => setIsConfirmVisible(false)}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  payingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  simulateCard: {
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[4],
    padding: Spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
});
