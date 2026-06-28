/**
 * AGS Thangamaligai — Screen: Change Security MPIN
 *
 * Route: /(app)/change-pin
 * Allows users to update their 4-digit login Security MPIN.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppHeader, PrimaryButton, Card, ConfirmationModal } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

const BlinkingCursor = () => {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible((v) => !v);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <View
      style={{
        width: 2,
        height: 18,
        backgroundColor: visible ? colors.brand.primary : 'transparent',
        marginLeft: 2,
      }}
    />
  );
};

export default function ChangePinScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [currentMpin, setCurrentMpin] = useState('');
  const [newMpin, setNewMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  
  const [isCurrentSecure, setIsCurrentSecure] = useState(true);
  const [isNewSecure, setIsNewSecure] = useState(true);
  const [isConfirmSecure, setIsConfirmSecure] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  const [isCurrentFocused, setIsCurrentFocused] = useState(false);
  const [isNewFocused, setIsNewFocused] = useState(false);
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!currentMpin) {
      newErrors.currentMpin = 'Current MPIN is required';
    } else if (currentMpin.length !== 4) {
      newErrors.currentMpin = 'MPIN must be exactly 4 digits';
    }

    if (!newMpin) {
      newErrors.newMpin = 'New MPIN is required';
    } else if (newMpin.length !== 4) {
      newErrors.newMpin = 'MPIN must be exactly 4 digits';
    }

    if (!confirmMpin) {
      newErrors.confirmMpin = 'Confirm New MPIN is required';
    } else if (newMpin !== confirmMpin) {
      newErrors.confirmMpin = 'New MPINs do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateMpin = () => {
    if (!validateForm()) return;

    setIsLoading(true);

    // Simulate API update request
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccessModalVisible(true);
    }, 1200);
  };

  const styles = getStyles(colors, isDark);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <AppHeader
        title="Change Security MPIN"
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card variant="default" style={styles.card}>
            <Text style={styles.sectionHeading}>Update MPIN</Text>
            <Text style={styles.sectionSubheading}>
              Your Security MPIN is used to log in and authorize transactions.
            </Text>

            {/* Current MPIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Current MPIN<Text style={{ color: colors.text.negative }}> *</Text>
              </Text>
              <View style={styles.inputWrapper}>
                <View
                  style={[
                    styles.textInputContainer,
                    {
                      backgroundColor: colors.background.elevated,
                      borderColor: errors.currentMpin 
                        ? colors.text.negative 
                        : (isCurrentFocused ? colors.brand.primary : colors.border.default),
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {isCurrentFocused && !currentMpin && <BlinkingCursor />}
                    {currentMpin ? (
                      <Text
                        style={[
                          styles.visualText,
                          {
                            color: colors.text.primary,
                            fontFamily: isCurrentSecure ? (Platform.OS === 'android' ? 'monospace' : 'Courier') : FontFamily.medium,
                            fontWeight: isCurrentSecure ? 'bold' : 'normal',
                          },
                        ]}
                      >
                        {isCurrentSecure ? '\u2022'.repeat(currentMpin.length) : currentMpin}
                      </Text>
                    ) : (
                      <Text style={[styles.placeholderText, { color: colors.text.muted }]}>
                        Enter current 4-digit MPIN
                      </Text>
                    )}
                    {isCurrentFocused && currentMpin.length > 0 && <BlinkingCursor />}
                  </View>
                  <TextInput
                    style={styles.hiddenTextInput}
                    value={currentMpin}
                    onChangeText={(txt) => setCurrentMpin(txt.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry={false}
                    onFocus={() => setIsCurrentFocused(true)}
                    onBlur={() => setIsCurrentFocused(false)}
                  />
                </View>
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setIsCurrentSecure(!isCurrentSecure)}
                  accessibilityRole="button"
                  accessibilityLabel={isCurrentSecure ? "Show current MPIN" : "Hide current MPIN"}
                >
                  <MaterialCommunityIcons
                    name={isCurrentSecure ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </TouchableOpacity>
              </View>
              {errors.currentMpin && (
                <Text style={styles.inputError}>{errors.currentMpin}</Text>
              )}
            </View>

            {/* New MPIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                New MPIN<Text style={{ color: colors.text.negative }}> *</Text>
              </Text>
              <View style={styles.inputWrapper}>
                <View
                  style={[
                    styles.textInputContainer,
                    {
                      backgroundColor: colors.background.elevated,
                      borderColor: errors.newMpin 
                        ? colors.text.negative 
                        : (isNewFocused ? colors.brand.primary : colors.border.default),
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {isNewFocused && !newMpin && <BlinkingCursor />}
                    {newMpin ? (
                      <Text
                        style={[
                          styles.visualText,
                          {
                            color: colors.text.primary,
                            fontFamily: isNewSecure ? (Platform.OS === 'android' ? 'monospace' : 'Courier') : FontFamily.medium,
                            fontWeight: isNewSecure ? 'bold' : 'normal',
                          },
                        ]}
                      >
                        {isNewSecure ? '\u2022'.repeat(newMpin.length) : newMpin}
                      </Text>
                    ) : (
                      <Text style={[styles.placeholderText, { color: colors.text.muted }]}>
                        Enter new 4-digit MPIN
                      </Text>
                    )}
                    {isNewFocused && newMpin.length > 0 && <BlinkingCursor />}
                  </View>
                  <TextInput
                    style={styles.hiddenTextInput}
                    value={newMpin}
                    onChangeText={(txt) => setNewMpin(txt.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry={false}
                    onFocus={() => setIsNewFocused(true)}
                    onBlur={() => setIsNewFocused(false)}
                  />
                </View>
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setIsNewSecure(!isNewSecure)}
                  accessibilityRole="button"
                  accessibilityLabel={isNewSecure ? "Show new MPIN" : "Hide new MPIN"}
                >
                  <MaterialCommunityIcons
                    name={isNewSecure ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </TouchableOpacity>
              </View>
              {errors.newMpin && (
                <Text style={styles.inputError}>{errors.newMpin}</Text>
              )}
            </View>

            {/* Confirm New MPIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Confirm New MPIN<Text style={{ color: colors.text.negative }}> *</Text>
              </Text>
              <View style={styles.inputWrapper}>
                <View
                  style={[
                    styles.textInputContainer,
                    {
                      backgroundColor: colors.background.elevated,
                      borderColor: errors.confirmMpin 
                        ? colors.text.negative 
                        : (isConfirmFocused ? colors.brand.primary : colors.border.default),
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {isConfirmFocused && !confirmMpin && <BlinkingCursor />}
                    {confirmMpin ? (
                      <Text
                        style={[
                          styles.visualText,
                          {
                            color: colors.text.primary,
                            fontFamily: isConfirmSecure ? (Platform.OS === 'android' ? 'monospace' : 'Courier') : FontFamily.medium,
                            fontWeight: isConfirmSecure ? 'bold' : 'normal',
                          },
                        ]}
                      >
                        {isConfirmSecure ? '\u2022'.repeat(confirmMpin.length) : confirmMpin}
                      </Text>
                    ) : (
                      <Text style={[styles.placeholderText, { color: colors.text.muted }]}>
                        Re-enter new 4-digit MPIN
                      </Text>
                    )}
                    {isConfirmFocused && confirmMpin.length > 0 && <BlinkingCursor />}
                  </View>
                  <TextInput
                    style={styles.hiddenTextInput}
                    value={confirmMpin}
                    onChangeText={(txt) => setConfirmMpin(txt.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry={false}
                    onFocus={() => setIsConfirmFocused(true)}
                    onBlur={() => setIsConfirmFocused(false)}
                  />
                </View>
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setIsConfirmSecure(!isConfirmSecure)}
                  accessibilityRole="button"
                  accessibilityLabel={isConfirmSecure ? "Show confirm MPIN" : "Hide confirm MPIN"}
                >
                  <MaterialCommunityIcons
                    name={isConfirmSecure ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmMpin && (
                <Text style={styles.inputError}>{errors.confirmMpin}</Text>
              )}
            </View>
          </Card>
        </ScrollView>

        {/* Footer Actions */}
        <View style={styles.footer}>
          <PrimaryButton
            label="Update MPIN"
            onPress={handleUpdateMpin}
            loading={isLoading}
            variant="primary"
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmationModal
        visible={isSuccessModalVisible}
        title="Success"
        message="Security MPIN updated successfully!"
        confirmLabel="OK"
        confirmVariant="success"
        iconName="check-circle-outline"
        onConfirm={() => {
          setIsSuccessModalVisible(false);
          router.back();
        }}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: any, isDark: boolean) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background.app,
    },
    keyboardView: {
      flex: 1,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      padding: Spacing[4],
      paddingBottom: Spacing[8],
    },
    card: {
      borderColor: colors.border.muted,
      borderWidth: 1,
      borderRadius: Radius.lg,
      padding: Spacing[5],
      backgroundColor: colors.background.card,
    },
    sectionHeading: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
      marginBottom: Spacing[1],
    },
    sectionSubheading: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
      marginBottom: Spacing[5],
      lineHeight: 18,
    },
    inputGroup: {
      marginBottom: Spacing[4],
    },
    inputLabel: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semiBold,
      color: colors.text.secondary,
      marginBottom: Spacing[2],
    },
    inputWrapper: {
      position: 'relative',
      justifyContent: 'center',
    },
    textInputContainer: {
      height: 48,
      borderWidth: 1,
      borderRadius: Radius.md,
      paddingLeft: Spacing[4],
      paddingRight: Spacing[12],
      justifyContent: 'center',
    },
    visualText: {
      fontSize: FontSize.md,
      letterSpacing: 12,
    },
    placeholderText: {
      fontSize: FontSize.md,
      letterSpacing: 0,
    },
    hiddenTextInput: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0,
      paddingLeft: Spacing[4],
      paddingRight: Spacing[12],
      fontSize: FontSize.md,
    },
    eyeButton: {
      position: 'absolute',
      right: Spacing[3],
      height: 48,
      justifyContent: 'center',
      paddingHorizontal: Spacing[2],
    },
    inputError: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.xs,
      color: colors.text.negative,
      marginTop: Spacing[1.5],
      paddingLeft: Spacing[1],
    },
    footer: {
      padding: Spacing[4],
      borderTopWidth: 1,
      borderTopColor: colors.border.default,
      backgroundColor: colors.background.card,
    },
  });
