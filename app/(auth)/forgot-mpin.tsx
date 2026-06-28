/**
 * AGS Thangamaligai — Screen: Forgot Security MPIN
 *
 * Route: /(auth)/forgot-mpin
 * Allows users to reset their 4-digit security MPIN by verifying their
 * registered mobile number and setting a new MPIN.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TouchableWithoutFeedback,
  FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { Input, PrimaryButton, Card, ConfirmationModal } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

export default function ForgotMpinScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);

  const [phone, setPhone] = useState('');
  const [newMpin, setNewMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      newErrors.phone = t('errorPhoneRequired');
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      newErrors.phone = t('errorPhoneInvalid');
    }

    const cleanMpin = newMpin.trim();
    if (!cleanMpin) {
      newErrors.newMpin = t('errorMpinRequired');
    } else if (cleanMpin.length !== 4 || isNaN(Number(cleanMpin))) {
      newErrors.newMpin = t('errorMpinInvalid');
    }

    const cleanConfirm = confirmMpin.trim();
    if (!cleanConfirm) {
      newErrors.confirmMpin = t('errorConfirmMpinRequired');
    } else if (cleanConfirm !== cleanMpin) {
      newErrors.confirmMpin = t('errorMpinMismatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetMpin = () => {
    if (!validate()) return;

    setIsLoading(true);

    // Simulate API reset latency
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccessModalVisible(true);
    }, 1500);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]}>
      {/* Language Selector Button */}
      <TouchableOpacity
        style={[styles.languageButton, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(192, 0, 30, 0.05)', borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(192, 0, 30, 0.1)', top: insets.top + Spacing[1] }]}
        onPress={() => setIsLanguageModalVisible(true)}
        activeOpacity={0.7}
        accessibilityLabel={t('selectLanguage')}
      >
        <MaterialCommunityIcons name="translate" size={22} color={colors.brand.primary} />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header Branding Container */}
          <View style={styles.headerContainer}>
            {/* Brand Logo Image */}
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />

            <Text style={[styles.brandTitle, { color: colors.brand.primary }]}>AGS</Text>
            <Text style={[styles.brandSubtitle, { color: colors.text.secondary }]}>
              {t('homeSubtitle')}
            </Text>
            <View style={[styles.brandDivider, { backgroundColor: Colors.gold.gold }]} />
            <Text style={[styles.brandTagline, { color: colors.text.muted }]}>
              {t('brandTagline')}
            </Text>
          </View>

          {/* Reset MPIN Form Card */}
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.heading, { color: colors.text.primary }]}>{t('forgotMpinTitle')}</Text>
            <Text style={[styles.subheading, { color: colors.text.secondary }]}>
              {t('forgotMpinSubtitle')}
            </Text>

            {/* Mobile Input */}
            <Input
              label={t('mobileNumber')}
              placeholder={t('phonePlaceholder')}
              value={phone}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setPhone(numeric.slice(0, 10));
                if (errors.phone) {
                  setErrors((prev) => ({ ...prev, phone: '' }));
                }
              }}
              error={errors.phone}
              keyboardType="number-pad"
              maxLength={10}
              leftIcon="phone-iphone"
              leftIconLibrary="MI"
              required
            />

            {/* New MPIN Input */}
            <Input
              label={t('newSecurityMpin')}
              placeholder={t('setMpinPlaceholder')}
              value={newMpin}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setNewMpin(numeric.slice(0, 4));
                if (errors.newMpin) {
                  setErrors((prev) => ({ ...prev, newMpin: '' }));
                }
              }}
              error={errors.newMpin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              leftIcon="lock-outline"
              leftIconLibrary="MI"
              required
            />

            {/* Confirm New MPIN Input */}
            <Input
              label={t('confirmSecurityMpin')}
              placeholder={t('reenterMpinPlaceholder')}
              value={confirmMpin}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setConfirmMpin(numeric.slice(0, 4));
                if (errors.confirmMpin) {
                  setErrors((prev) => ({ ...prev, confirmMpin: '' }));
                }
              }}
              error={errors.confirmMpin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              leftIcon="lock-outline"
              leftIconLibrary="MI"
              required
            />

            {/* Reset MPIN Button */}
            <PrimaryButton
              label={t('resetMpin')}
              onPress={handleResetMpin}
              loading={isLoading}
              fullWidth
              style={styles.resetButton}
            />

            {/* Back to Login Link */}
            <TouchableOpacity
              onPress={() => {
                router.replace('/(auth)/login');
              }}
              style={styles.backToLoginButton}
              activeOpacity={0.7}
            >
              <Text style={[styles.backToLoginText, { color: colors.text.secondary }]}>
                {t('rememberMpin')}{' '}
                <Text style={{ color: colors.brand.primary, fontFamily: FontFamily.bold, fontWeight: FontWeight.bold }}>
                  {t('signIn')}
                </Text>
              </Text>
            </TouchableOpacity>
          </Card>

          {/* Bottom Footer Info */}
          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: colors.text.muted }]}>
              {t('forgotMpinFooter')}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Language Selection Modal ── */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsLanguageModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsLanguageModalVisible(false)}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={[styles.sheetContent, { backgroundColor: colors.background.elevated }]}>
                {/* Header */}
                <View style={[styles.sheetHeader, { borderBottomColor: colors.border.default }]}>
                  <Text style={[styles.sheetTitle, { color: colors.text.primary }]}>{t('selectLanguage')}</Text>
                  <TouchableOpacity
                    onPress={() => setIsLanguageModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialCommunityIcons name="close" size={22} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                {/* Options List */}
                <FlatList
                  data={[
                    { label: 'English', value: 'English' },
                    { label: 'Tamil (தமிழ்)', value: 'Tamil' },
                    { label: 'Malayalam (മലയാളം)', value: 'Malayalam' },
                    { label: 'Hindi (हिन्दी)', value: 'Hindi' },
                    { label: 'Telugu (తెలుగు)', value: 'Telugu' },
                  ]}
                  keyExtractor={(item) => item.value}
                  renderItem={({ item }) => {
                    const isSelected = item.value === language;
                    return (
                      <TouchableOpacity
                        onPress={() => {
                          setLanguage(item.value);
                          setIsLanguageModalVisible(false);
                        }}
                        style={[
                          styles.optionItem,
                          { borderBottomColor: colors.border.muted },
                          isSelected && [styles.selectedOptionItem, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }],
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            { color: colors.text.secondary },
                            isSelected && [styles.selectedOptionText, { color: colors.brand.primary }],
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={colors.brand.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  }}
                  contentContainerStyle={styles.listContent}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      {/* ── Reset Success Confirmation Modal ── */}
      <ConfirmationModal
        visible={isSuccessModalVisible}
        title={t('resetSuccessTitle')}
        message={t('resetSuccessMessage')}
        confirmLabel={t('signIn')}
        confirmVariant="success"
        iconName="check-circle-outline"
        onConfirm={() => {
          setIsSuccessModalVisible(false);
          router.replace('/(auth)/login');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[8],
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: Spacing[2],
    marginBottom: Spacing[4],
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: Spacing[4],
  },
  brandTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 34,
    fontWeight: FontWeight.bold,
    letterSpacing: 2,
    lineHeight: 38,
  },
  brandSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    letterSpacing: 6,
    marginTop: 2,
  },
  brandDivider: {
    width: 40,
    height: 1.5,
    marginVertical: Spacing[3],
  },
  brandTagline: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontStyle: 'italic',
  },
  card: {
    borderRadius: Radius.xl,
    padding: Spacing[5],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  heading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[1],
  },
  subheading: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
    marginBottom: Spacing[5],
  },
  resetButton: {
    marginTop: Spacing[4],
  },
  backToLoginButton: {
    alignItems: 'center',
    marginTop: Spacing[4],
    paddingVertical: Spacing[1],
  },
  backToLoginText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: Spacing[6],
  },
  footerText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  languageButton: {
    position: 'absolute',
    right: Spacing[4],
    zIndex: 10,
    padding: Spacing[2.5],
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingTop: Spacing[4],
    paddingBottom: Spacing[6],
    maxHeight: '50%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[5],
    paddingBottom: Spacing[3],
    borderBottomWidth: 1,
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  listContent: {
    paddingVertical: Spacing[2],
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[3.5],
    paddingHorizontal: Spacing[5],
    borderBottomWidth: 1,
  },
  selectedOptionItem: {},
  optionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
  },
  selectedOptionText: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
  },
});
