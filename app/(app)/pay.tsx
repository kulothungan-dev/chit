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
 * Displays scheme info summary, a payment method selector,
 * and a Pay Now button.  Confirms payment via a ConfirmationModal.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import {
  AppHeader,
  Card,
  PrimaryButton,
  ConfirmationModal,
  Toggle,
} from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useSchemeStore } from '@/stores/schemeStore';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
  Radius,
  Layout,
} from '@/constants';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PaymentMethodOption {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  iconLib: 'material-community' | 'material';
}

// ─── Payment Methods ──────────────────────────────────────────────────────────

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'upi',
    label: 'UPI',
    subtitle: 'GPay, PhonePe, Paytm & more',
    icon: 'contactless-payment',
    iconLib: 'material-community',
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    subtitle: 'All major Indian banks',
    icon: 'bank-outline',
    iconLib: 'material-community',
  },
  {
    id: 'debitcard',
    label: 'Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: 'credit-card-outline',
    iconLib: 'material-community',
  },
  {
    id: 'creditcard',
    label: 'Credit Card',
    subtitle: 'Visa, Mastercard, Amex',
    icon: 'credit-card-chip-outline',
    iconLib: 'material-community',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

interface PaymentMethodItemProps {
  method: PaymentMethodOption;
  selected: boolean;
  onSelect: (id: string) => void;
}

const PaymentMethodItem: React.FC<PaymentMethodItemProps> = ({
  method,
  selected,
  onSelect,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={() => onSelect(method.id)}
      activeOpacity={0.7}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`Pay with ${method.label}`}
      style={[
        styles.methodItem,
        {
          backgroundColor: selected
            ? colors.brand.primaryAlpha12 ?? '#FFF0F0'
            : colors.background.elevated,
          borderColor: selected ? colors.brand.primary : colors.border.default,
        },
      ]}
    >
      {/* Icon */}
      <View
        style={[
          styles.methodIconWrap,
          {
            backgroundColor: selected
              ? colors.brand.primary
              : colors.background.muted,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={method.icon as any}
          size={20}
          color={selected ? '#FFFFFF' : colors.text.secondary}
        />
      </View>

      {/* Labels */}
      <View style={styles.methodLabels}>
        <Text
          style={[
            styles.methodLabel,
            { color: selected ? colors.brand.primary : colors.text.primary },
          ]}
        >
          {method.label}
        </Text>
        <Text style={[styles.methodSubtitle, { color: colors.text.muted }]}>
          {method.subtitle}
        </Text>
      </View>

      {/* Radio dot */}
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? colors.brand.primary : colors.border.default,
          },
        ]}
      >
        {selected && (
          <View
            style={[
              styles.radioDot,
              { backgroundColor: colors.brand.primary },
            ]}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function PayScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const {
    schemeId = 'SCHEME',
    schemeName = 'Gold Saving Scheme',
    amount = '5000',
    dueDate = '',
  } = useLocalSearchParams<{
    schemeId: string;
    schemeName: string;
    amount: string;
    dueDate: string;
  }>();

  const amountNum = parseInt(amount, 10) || 0;
  const formattedAmount = `₹${amountNum.toLocaleString('en-IN')}`;

  // State
  const [selectedMethod, setSelectedMethod] = useState<string>('upi');
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFailure, setIsFailure] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const { recordPaymentAttempt } = useSchemeStore();

  const selectedMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handlePayPress = useCallback(() => {
    setIsConfirmVisible(true);
  }, []);

  const handleConfirmPay = useCallback(async () => {
    setIsConfirmVisible(false);
    setIsPaying(true);
    // Simulate payment API call
    await new Promise((resolve) => setTimeout(resolve, 1800));
    
    const status = simulateFailure ? 'Failed' : 'Success';
    const methodLabel = selectedMethodObj?.label || 'UPI';
    
    // Record the payment attempt in the store
    recordPaymentAttempt(schemeId, status, amountNum, methodLabel);
    
    setIsPaying(false);
    if (simulateFailure) {
      setIsFailure(true);
    } else {
      setIsSuccess(true);
    }
  }, [recordPaymentAttempt, schemeId, simulateFailure, amountNum, selectedMethodObj]);

  const handleSuccessDone = useCallback(() => {
    setIsSuccess(false);
    router.back();
  }, [router]);

  const handleFailureDone = useCallback(() => {
    setIsFailure(false);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background.app }]}
      edges={['left', 'right']}
    >
      {/* Header */}
      <AppHeader
        title="Pay Now"
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* ── Scheme Summary Card ─────────────────────────────────────────── */}
          <Card variant="gold" style={styles.summaryCard} bordered elevated>
            <View style={styles.summaryHeader}>
              <MaterialCommunityIcons
                name="crown-outline"
                size={22}
                color={Colors.gold.gold}
                style={{ marginRight: Spacing[2] }}
              />
              <Text
                style={[styles.summarySchemeId, { color: Colors.gold.gold }]}
                numberOfLines={1}
              >
                {schemeId}
              </Text>
            </View>

            <Text
              style={[styles.summarySchemeName, { color: colors.text.primary }]}
              numberOfLines={1}
            >
              {schemeName}
            </Text>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <Text style={[styles.summaryRowLabel, { color: colors.text.secondary }]}>
                Due Amount
              </Text>
              <Text style={[styles.summaryRowValue, { color: colors.text.primary }]}>
                {formattedAmount}
              </Text>
            </View>

            {dueDate ? (
              <View style={[styles.summaryRow, { marginTop: Spacing[2] }]}>
                <Text style={[styles.summaryRowLabel, { color: colors.text.secondary }]}>
                  Due Date
                </Text>
                <Text style={[styles.summaryRowValue, { color: colors.text.primary }]}>
                  {dueDate}
                </Text>
              </View>
            ) : null}

            <View style={[styles.summaryAmountBox, { backgroundColor: colors.brand.primary }]}>
              <Text style={styles.summaryAmountLabel}>Amount Payable</Text>
              <Text style={styles.summaryAmountValue}>{formattedAmount}</Text>
            </View>
          </Card>

          {/* ── Payment Method ──────────────────────────────────────────────── */}
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Select Payment Method
          </Text>

          <Card variant="default" style={styles.methodsCard} padded={false}>
            {PAYMENT_METHODS.map((method, index) => (
              <React.Fragment key={method.id}>
                <PaymentMethodItem
                  method={method}
                  selected={selectedMethod === method.id}
                  onSelect={setSelectedMethod}
                />
                {index < PAYMENT_METHODS.length - 1 && (
                  <View
                    style={[
                      styles.methodDivider,
                      { backgroundColor: colors.border.muted },
                    ]}
                  />
                )}
              </React.Fragment>
            ))}
          </Card>

          {/* ── Simulation Controls ─────────────────────────────────────────── */}
          <Card style={{ marginTop: Spacing[4], padding: Spacing[4], flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.background.elevated, borderColor: colors.border.muted }}>
            <View style={{ flex: 1, marginRight: Spacing[4] }}>
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: colors.text.primary }}>
                Simulate Payment Failure
              </Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: colors.text.secondary, marginTop: 2 }}>
                Toggle this to simulate a rejected/failed payment transaction attempt.
              </Text>
            </View>
            <Toggle value={simulateFailure} onValueChange={setSimulateFailure} />
          </Card>

          {/* ── Security Note ───────────────────────────────────────────────── */}
          <View style={styles.securityNote}>
            <MaterialIcons name="lock" size={13} color={colors.text.muted} />
            <Text style={[styles.securityText, { color: colors.text.muted }]}>
              100% secure & encrypted payment powered by RazorPay
            </Text>
          </View>

        </ScrollView>

        {/* ── Pay Button ─────────────────────────────────────────────────────── */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.background.card,
              borderTopColor: colors.border.default,
            },
          ]}
        >
          {isPaying ? (
            <View style={styles.payingRow}>
              <ActivityIndicator color={colors.brand.primary} size="small" />
              <Text style={[styles.payingText, { color: colors.text.secondary }]}>
                Processing payment…
              </Text>
            </View>
          ) : (
            <PrimaryButton
              label={`Pay ${formattedAmount}`}
              variant="primary"
              onPress={handlePayPress}
              fullWidth
              leftIcon="payment"
              accessibilityLabel={`Pay ${formattedAmount} via ${selectedMethodObj?.label}`}
            />
          )}
        </View>
      </KeyboardAvoidingView>

      {/* ── Payment Confirmation Modal ──────────────────────────────────────── */}
      <ConfirmationModal
        visible={isConfirmVisible}
        title="Confirm Payment"
        message={`Pay ${formattedAmount} for ${schemeName} via ${selectedMethodObj?.label ?? selectedMethod}?`}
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
        message={`Your payment of ${formattedAmount} for ${schemeName} has been processed successfully. Your gold savings are growing!`}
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
        message={`Your payment of ${formattedAmount} for ${schemeName} could not be processed. Please check your account or try another payment method.`}
        confirmLabel="Try Again"
        confirmVariant="destructive"
        iconName="alert-circle-outline"
        onConfirm={handleFailureDone}
        onCancel={handleFailureDone}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing[4],
    paddingBottom: Spacing[8],
  },

  // Summary card
  summaryCard: {
    marginBottom: Spacing[6],
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing[1],
  },
  summarySchemeId: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  summarySchemeName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[4],
  },
  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.08)',
    marginBottom: Spacing[3],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryRowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  summaryRowValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  summaryAmountBox: {
    marginTop: Spacing[4],
    borderRadius: Radius.md,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryAmountLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
  summaryAmountValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },

  // Section title
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[3],
  },

  // Methods card
  methodsCard: {
    marginBottom: Spacing[4],
    overflow: 'hidden',
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing[3.5],
    paddingHorizontal: Spacing[4],
    gap: Spacing[3],
  },
  methodIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodLabels: {
    flex: 1,
  },
  methodLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    marginBottom: 2,
  },
  methodSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  methodDivider: {
    height: 1,
    marginLeft: Spacing[4] + 40 + Spacing[3], // align with text
  },

  // Security note
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1.5],
    justifyContent: 'center',
    marginTop: Spacing[2],
  },
  securityText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },

  // Footer
  footer: {
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3.5],
    borderTopWidth: 1,
  },
  payingRow: {
    height: Layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[3],
  },
  payingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
});
