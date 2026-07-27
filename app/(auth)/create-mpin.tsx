/**
 * AGS Thangamaligai — Screen: Create MPIN (Step 3 of 3)
 *
 * Route: /(auth)/create-mpin
 *
 * Two-step MPIN creation:
 *   1. User enters a 4-digit MPIN
 *   2. User confirms the same MPIN
 * On match → completes registration and navigates to the app.
 *
 * Components used:
 *   <MpinDots />   — 4 dot progress indicator
 *   <NumPad />     — PIN keypad
 *   <AuthButton /> — "Create Account" CTA
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { MpinDots } from '@/components/ui/MpinDots';
import { NumPad } from '@/components/ui/NumPad';
import { AuthButton } from '@/components/ui/AuthButton';

import { saveSecureItem } from '@/utils/storage';
import { useTranslation } from '@/utils/i18n';

import { useTheme } from '@/hooks/useTheme';

const GOLD      = '#C89B3C';
const MPIN_LEN  = 4;

type Phase = 'create' | 'confirm';

export default function CreateMpinScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  const [phase, setPhase]       = useState<Phase>('create');
  const [mpin, setMpin]         = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  // Current digit string based on phase
  const current     = phase === 'create' ? mpin : confirmMpin;
  const setCurrent  = phase === 'create' ? setMpin : setConfirmMpin;

  const handleDigit = (digit: string) => {
    if (current.length >= MPIN_LEN) return;
    setError('');
    const next = current + digit;
    setCurrent(next);

    if (next.length === MPIN_LEN) {
      if (phase === 'create') {
        // Move to confirm phase after short delay
        setTimeout(() => setPhase('confirm'), 300);
      }
    }
  };

  const handleBackspace = () => {
    setError('');
    setCurrent(current.slice(0, -1));
  };

  const handleCreate = () => {
    if (confirmMpin.length < MPIN_LEN) {
      setError(t('pleaseConfirmMpin'));
      return;
    }
    if (mpin !== confirmMpin) {
      setError(t('mpinMismatchError'));
      setConfirmMpin('');
      setPhase('confirm');
      return;
    }
    setLoading(true);
    setTimeout(async () => {
      try {
        await saveSecureItem('user_mpin', mpin);
      } catch (err) {
        console.error('Failed to save MPIN:', err);
      }
      setLoading(false);
      const redirectTarget = mode === 'reset' ? '/(auth)/mpin-reset-success' : '/(auth)/account-created';
      router.replace(redirectTarget as Href);
    }, 1000);
  };

  const isConfirmPhase  = phase === 'confirm';
  const allFilled       = isConfirmPhase && confirmMpin.length === MPIN_LEN;

  const getTitle = () => {
    if (mode === 'reset') {
      return isConfirmPhase ? t('confirmNewMpin') : t('resetYourMpin');
    }
    return isConfirmPhase ? t('confirmYourMpin') : t('secureYourAccount');
  };

  const getSubtitle = () => {
    if (mode === 'reset') {
      return isConfirmPhase
        ? t('confirmNewMpinDesc')
        : t('resetYourMpinDesc');
    }
    return isConfirmPhase
      ? t('confirmYourMpinDesc')
      : t('secureYourAccountDesc');
  };

  const getCtaLabel = () => {
    if (!isConfirmPhase) return t('continueBtn');
    return mode === 'reset' ? t('resetMpinCta') : t('createAccount');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      <View style={styles.inner}>
        {/* ── Lock icon ── */}
        <View style={[styles.iconBox, isDark && { backgroundColor: 'rgba(200,155,60,0.15)' }]}>
          <MaterialCommunityIcons name="lock-outline" size={36} color={GOLD} />
        </View>

        {/* ── Title ── */}
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {getTitle()}
        </Text>

        {/* ── Subtitle ── */}
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {getSubtitle()}
        </Text>

        {/* ── MPIN dots ── */}
        <MpinDots
          length={MPIN_LEN}
          filled={current.length}
          hasError={!!error}
        />

        {/* ── Error ── */}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* ── Numpad ── */}
        <View style={styles.padWrapper}>
          <NumPad
            onPress={handleDigit}
            onBackspace={handleBackspace}
          />
        </View>

        {/* ── CTA button ── */}
        <View style={styles.btnWrapper}>
          <AuthButton
            label={getCtaLabel()}
            onPress={isConfirmPhase ? handleCreate : () => {}}
            loading={loading}
            disabled={!allFilled && isConfirmPhase}
            backgroundColor={allFilled || !isConfirmPhase ? GOLD : 'rgba(200,155,60,0.45)'}
            shadowColor={GOLD}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing[10],
    paddingBottom: Spacing[6],
  },

  // Lock icon — gold rounded square
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FBF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[5],
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },

  // Title
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: Spacing[2],
  },

  // Subtitle
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    textAlign: 'center',
    paddingHorizontal: Spacing[8],
    marginBottom: Spacing[5],
  },

  // Error
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    textAlign: 'center',
    marginTop: Spacing[2],
    paddingHorizontal: Spacing[6],
  },

  // Numpad
  padWrapper: {
    width: '100%',
    marginTop: Spacing[6],
    flex: 1,
    justifyContent: 'center',
  },

  // Button
  btnWrapper: {
    width: '100%',
    paddingHorizontal: Spacing[6],
    marginTop: Spacing[4],
  },
});
