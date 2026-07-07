/**
 * AGS Thangamaligai — Screen: MPIN Login
 *
 * Route: /(auth)/mpin-login
 *
 * User enters their 6-dot MPIN after OTP verification.
 * Uses reusable AuthLayoutWrapper, AuthButton, and AuthTheme tokens.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'react-native';

import { AuthLayoutWrapper } from '@/components/ui/AuthLayoutWrapper';
import { AuthButton } from '@/components/ui/AuthButton';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';
import { useAuthStore } from '@/stores/authStore';

const BRAND_RED  = AuthTheme.red;
const BRAND_GOLD = AuthTheme.gold;
const MPIN_LENGTH = 6;

// ─── Dot indicator ────────────────────────────────────────────────────────────

interface MpinDotProps {
  filled: boolean;
  isError: boolean;
}

function MpinDot({ filled, isError }: MpinDotProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (filled) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 80,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 100,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [filled]);

  return (
    <Animated.View
      style={[
        styles.dot,
        filled && styles.dotFilled,
        isError && styles.dotError,
        { transform: [{ scale: scaleAnim }] },
      ]}
    />
  );
}

// ─── Keypad Key ───────────────────────────────────────────────────────────────

interface KeypadKeyProps {
  value: string;
  label?: string;
  onPress: () => void;
  disabled?: boolean;
}

function KeypadKey({ value, label, onPress, disabled = false }: KeypadKeyProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.88,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 90,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  if (!value && !label) {
    return <View style={styles.keyPlaceholder} />;
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.key, disabled && styles.keyDisabled]}
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={label ?? value}
      >
        <Text style={[styles.keyText, disabled && styles.keyTextDisabled]}>
          {value}
        </Text>
        {label ? (
          <Text style={styles.keySubText}>{label}</Text>
        ) : null}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MpinLoginScreen() {
  const router  = useRouter();
  const login   = useAuthStore((s) => s.login);

  const [mpin, setMpin]           = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleDigit = (digit: string) => {
    if (mpin.length < MPIN_LENGTH) {
      setError('');
      setMpin((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setMpin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleLogin = async () => {
    if (mpin.length < MPIN_LENGTH) return;
    setIsLoading(true);
    setError('');

    try {
      // TODO: Replace with actual API call → POST /auth/login
      // const response = await apiClient.post(Endpoints.auth.login, { phone, pin: mpin });
      // login(response.data.user.accessToken, response.data.profile);

      // Simulate API
      await new Promise((r) => setTimeout(r, 1200));

      // Mock login success
      login('mock-jwt-token', {
        id: '1',
        name: 'AGS Member',
        phone: '9999999999',
        email: 'member@agsjewellers.com',
      });
      router.replace('/(app)/(tabs)');
    } catch (err: any) {
      const code = err?.response?.data?.code;
      if (code === 'INVALID_CREDENTIALS') {
        const remaining = err.response?.data?.attemptsRemaining;
        setError(
          remaining
            ? `Incorrect MPIN. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Incorrect MPIN. Please try again.'
        );
      } else if (code === 'ACCOUNT_LOCKED') {
        setError('Account locked. Please contact your branch.');
      } else {
        setError('Login failed. Please try again.');
      }
      triggerShake();
      setMpin('');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-submit when 6 digits entered
  useEffect(() => {
    if (mpin.length === MPIN_LENGTH) {
      handleLogin();
    }
  }, [mpin]);

  const KEYPAD = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', 'back'],
  ];

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <AuthLayoutWrapper showBackButton onBackPress={() => router.replace('/(auth)/login')}>

        {/* ── Welcome ─────────────────────────────────────────────── */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Enter MPIN</Text>
          <Text style={styles.welcomeSubtitle}>
            Use your 6-digit security MPIN to access your account
          </Text>
        </View>

        {/* ── Gold divider ─────────────────────────────────────────── */}
        <View style={styles.goldDivider} />

        {/* ── MPIN Dots ────────────────────────────────────────────── */}
        <Animated.View
          style={[
            styles.dotsRow,
            { transform: [{ translateX: shakeAnim }] },
          ]}
        >
          {Array.from({ length: MPIN_LENGTH }).map((_, i) => (
            <MpinDot
              key={i}
              filled={i < mpin.length}
              isError={!!error}
            />
          ))}
        </Animated.View>

        {/* ── Error Message ────────────────────────────────────────── */}
        {error ? (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={14} color="#E53935" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* ── Keypad ───────────────────────────────────────────────── */}
        <View style={styles.keypad}>
          {KEYPAD.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.keyRow}>
              {row.map((key, keyIndex) => {
                if (key === 'back') {
                  return (
                    <TouchableOpacity
                      key={keyIndex}
                      style={styles.key}
                      onPress={handleBackspace}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel="Delete last digit"
                    >
                      <MaterialCommunityIcons
                        name="backspace-outline"
                        size={22}
                        color="#555555"
                      />
                    </TouchableOpacity>
                  );
                }
                if (key === '') {
                  return <View key={keyIndex} style={styles.keyPlaceholder} />;
                }
                return (
                  <KeypadKey
                    key={keyIndex}
                    value={key}
                    onPress={() => handleDigit(key)}
                    disabled={isLoading}
                  />
                );
              })}
            </View>
          ))}
        </View>

        {/* ── Login Button ─────────────────────────────────────────── */}
        <AuthButton
          label={isLoading ? 'Verifying…' : 'Login'}
          onPress={handleLogin}
          loading={isLoading}
          disabled={mpin.length < MPIN_LENGTH || isLoading}
          iconName="login"
          style={styles.loginButton}
        />

        {/* ── Forgot MPIN ──────────────────────────────────────────── */}
        <TouchableOpacity
          onPress={() => router.push('/(auth)/forgot-mpin')}
          style={styles.forgotRow}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="lock-reset" size={14} color={BRAND_RED} />
          <Text style={styles.forgotText}>Forgot MPIN?</Text>
        </TouchableOpacity>
      </AuthLayoutWrapper>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  welcomeSection: {
    marginBottom: Spacing[4],
    marginTop: Spacing[2],
  },
  welcomeTitle: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: AuthTheme.headline,
    letterSpacing: -0.5,
    marginBottom: Spacing[1],
  },
  welcomeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: AuthTheme.subtitle,
    lineHeight: 18,
  },
  goldDivider: {
    height: 2,
    width: 40,
    backgroundColor: BRAND_GOLD,
    borderRadius: 1,
    marginBottom: Spacing[6],
    opacity: 0.8,
  },

  // ── Dots ──────────────────────────────────────────────────────────────────
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing[3],
    marginBottom: Spacing[3],
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D0D0D0',
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: BRAND_RED,
    borderColor: BRAND_RED,
  },
  dotError: {
    borderColor: '#E53935',
    backgroundColor: '#E53935',
  },

  // ── Error ─────────────────────────────────────────────────────────────────
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[1],
    marginBottom: Spacing[3],
    minHeight: 20,
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#E53935',
  },

  // ── Keypad ────────────────────────────────────────────────────────────────
  keypad: {
    marginBottom: Spacing[5],
    alignItems: 'center',
  },
  keyRow: {
    flexDirection: 'row',
    gap: Spacing[4],
    marginBottom: Spacing[2],
  },
  key: {
    width: 72,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  keyDisabled: {
    opacity: 0.4,
  },
  keyPlaceholder: {
    width: 72,
    height: 56,
  },
  keyText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: '#333333',
  },
  keyTextDisabled: {
    color: '#AAAAAA',
  },
  keySubText: {
    fontFamily: FontFamily.regular,
    fontSize: 8,
    color: '#999999',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // ── Login Button ──────────────────────────────────────────────────────────
  loginButton: {
    marginBottom: Spacing[4],
  },

  // ── Forgot MPIN ───────────────────────────────────────────────────────────
  forgotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[1.5],
  },
  forgotText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: BRAND_RED,
  },
});
