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
} from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useSchemeStore } from '@/stores/schemeStore';
import { useRateStore } from '@/stores/rateStore';
import {
  Colors,
  FontFamily,
  FontSize,
  Spacing,
  Layout,
} from '@/constants';

export default function PayScreen() {
  const router = useRouter();
  const { colors } = useTheme();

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
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFailure, setIsFailure] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const { recordPaymentAttempt } = useSchemeStore();
  const liveGoldRate = useRateStore((state) => state.currentRates.gold.ratePerGram);

  // Unique key per session-payment to prevent duplicate recording
  const [idempotencyKey] = React.useState(() => `PAY-${schemeId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  // ── Handlers ─────────────────────────────────────────────────────────────────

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
      setIsFailure(true);
    } else {
      setIsSuccess(true);
    }
  }, [recordPaymentAttempt, schemeId, simulateFailure, customAmount, customGoldRate, liveGoldRate, idempotencyKey]);

  const handleSuccessDone = useCallback(() => {
    setIsSuccess(false);
    router.back();
  }, [router]);

  const handleFailureDone = useCallback(() => {
    setIsFailure(false);
  }, []);

  const formattedCustomAmount = `₹${customAmount.toLocaleString('en-IN')}`;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background.app }]}
      edges={['left', 'right', 'bottom']}
    >
      {/* Header */}
      <AppHeader
        title="Confirm Payment"
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />

      {isPaying ? (
        <View style={[styles.flex, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator color={colors.brand.primary} size="large" />
          <Text style={[styles.payingText, { color: colors.text.secondary, marginTop: 12 }]}>
            Processing payment…
          </Text>
        </View>
      ) : (
        <View style={styles.flex}>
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
                Simulate Payment Failure
              </Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: colors.text.secondary, marginTop: 2 }}>
                Toggle this to simulate a rejected transaction.
              </Text>
            </View>
            <Toggle value={simulateFailure} onValueChange={setSimulateFailure} />
          </Card>
        </View>
      )}

      {/* ── Payment Confirmation Modal ──────────────────────────────────────── */}
      <ConfirmationModal
        visible={isConfirmVisible}
        title="Confirm Payment"
        message={`Pay ${formattedCustomAmount} for ${schemeName} via UPI?`}
        confirmLabel="Confirm & Pay"
        cancelLabel="Cancel"
        confirmVariant="primary"
        iconName="credit-card-outline"
        onConfirm={handleConfirmPay}
        onCancel={() => setIsConfirmVisible(false)}
      />

      {/* ── Payment Success Modal ───────────────────────────────────────────── */}
      <ConfirmationModal
        visible={isSuccess}
        title="Payment Successful!"
        message={`Your payment of ${formattedCustomAmount} for ${schemeName} has been processed successfully. Your gold savings are growing!`}
        confirmLabel="Done"
        confirmVariant="success"
        iconName="check-circle-outline"
        onConfirm={handleSuccessDone}
        onCancel={handleSuccessDone}
      />

      {/* ── Payment Failure Modal ───────────────────────────────────────────── */}
      <ConfirmationModal
        visible={isFailure}
        title="Payment Failed"
        message={`Your payment of ${formattedCustomAmount} for ${schemeName} could not be processed. Please check your account or try again.`}
        confirmLabel="Try Again"
        confirmVariant="destructive"
        iconName="alert-circle-outline"
        onConfirm={handleFailureDone}
        onCancel={handleFailureDone}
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
