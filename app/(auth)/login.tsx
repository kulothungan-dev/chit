/**
 * AGS Thangamaligai — Screen: Login
 *
 * Route: /(auth)/login
 *
 * Returning user login via mobile number + 4-digit MPIN.
 *
 * Components used:
 *   <AuthFormHeader />  — "WELCOME BACK" badge + title
 *   <PhoneInputField /> — mobile number with 🇮🇳 +91 prefix
 *   <Input />           — secure 4-digit MPIN field
 *   <AuthButton />      — gold "Login" CTA
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { PhoneInputField } from '@/components/ui/PhoneInputField';
import { Input } from '@/components/ui/Input';
import { AuthButton } from '@/components/ui/AuthButton';

const GOLD      = '#C89B3C';
const GOLD_MUTE = 'rgba(200,155,60,0.50)';

export default function LoginScreen() {
  const router      = useRouter();
  const storeLogin  = useAuthStore((s) => s.login);
  const mpinRef     = useRef<TextInput>(null);

  const [phone, setPhone]   = useState('');
  const [mpin, setMpin]     = useState('');
  const [errors, setErrors] = useState<{ phone?: string; mpin?: string }>({});
  const [loading, setLoading] = useState(false);

  const isReady = phone.length === 10 && mpin.length === 4;

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (errors.phone) setErrors((e) => ({ ...e, phone: '' }));
    if (val.length === 10) mpinRef.current?.focus();
  };

  const validate = () => {
    const e: typeof errors = {};
    if (phone.length !== 10) e.phone = 'Enter a valid 10-digit mobile number';
    if (mpin.length !== 4)   e.mpin  = 'Enter your 4-digit MPIN';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    setLoading(true);
    // TODO: authenticate via API — replace stub token with real JWT
    setTimeout(() => {
      storeLogin('stub-token', {
        id: '1',
        name: 'User',
        phone,
        email: '',
      });
      setLoading(false);
      router.replace('/(app)/(tabs)' as Href);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Brand icon ── */}
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="star-four-points" size={32} color="#FFFFFF" />
          </View>

          {/* ── Header ── */}
          <AuthFormHeader
            badge="WELCOME BACK"
            title={'Login to\nAGS Thangamaligai'}
            subtitle={undefined}
          />

          {/* ── Mobile number ── */}
          <PhoneInputField
            label="MOBILE NUMBER"
            placeholder="98765 43210"
            value={phone}
            onChangeText={handlePhoneChange}
            error={errors.phone}
          />

          {/* ── 4-digit MPIN ── */}
          <View style={styles.mpinWrapper}>
            <Input
              ref={mpinRef}
              label="4-DIGIT MPIN"
              placeholder="••••"
              value={mpin}
              onChangeText={(v) => {
                setMpin(v.replace(/\D/g, '').slice(0, 4));
                if (errors.mpin) setErrors((e) => ({ ...e, mpin: '' }));
              }}
              leftIcon="lock-outline"
              leftIconLibrary="MCI"
              secureTextEntry
              keyboardType="number-pad"
              maxLength={4}
              error={errors.mpin}
            />

            {/* Forgot MPIN link — right-aligned */}
            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => router.push('/(auth)/forgot-mpin' as Href)}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotText}>Forgot MPIN?</Text>
            </TouchableOpacity>
          </View>

          {/* ── Login button ── */}
          <AuthButton
            label="Login"
            onPress={handleLogin}
            loading={loading}
            backgroundColor={isReady ? GOLD : GOLD_MUTE}
            shadowColor={isReady ? '#9B7520' : 'transparent'}
            style={styles.loginBtn}
          />

          {/* ── Signup link ── */}
          <View style={styles.signupRow}>
            <Text style={styles.signupText}>New to AGS? </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/signup' as Href)}
              activeOpacity={0.7}
            >
              <Text style={styles.signupLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: { flex: 1 },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[8],
    paddingBottom: Spacing[10],
    alignItems: 'center',
  },

  // Brand icon — gold rounded square
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: 18,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[6],
    shadowColor: '#9B7520',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
    alignSelf: 'center',
  },

  // MPIN section
  mpinWrapper: {
    width: '100%',
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: -Spacing[2],
    marginBottom: Spacing[5],
    paddingVertical: Spacing[1],
  },
  forgotText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: GOLD,
  },

  // Login button
  loginBtn: {
    width: '100%',
  },

  // Signup link row
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing[5],
  },
  signupText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
  },
  signupLink: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: GOLD,
  },
});
