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
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius, Colors } from '@/constants';
import { AppHeader } from '@/components/ui';
import { MpinDots } from '@/components/ui/MpinDots';
import { NumPad } from '@/components/ui/NumPad';
import { AuthButton } from '@/components/ui/AuthButton';
import { showSuccess } from '@/utils/toast';
import { getSecureItem, saveSecureItem } from '@/utils/storage';
import { useTranslation } from '@/utils/i18n';
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { sendAppNotification } from '@/services/notificationTemplates';
import { NotificationType } from '@/types';

const GOLD = '#C89B3C';
const MPIN_LEN = 4;

type Phase = 'current' | 'new' | 'confirm';

export default function ChangePinScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { actionBarBottom } = useAppSafeArea();
  const styles = getStyles(colors, isDark);

  const [phase, setPhase] = useState<Phase>('current');
  const [currentMpin, setCurrentMpin] = useState('');
  const [newMpin, setNewMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [storedMpin, setStoredMpin] = useState<string | null>(null);

  useEffect(() => {
    const loadMpin = async () => {
      const pin = await getSecureItem('user_mpin');
      setStoredMpin(pin);
    };
    loadMpin();
  }, []);

  // Current digit string based on phase
  const current =
    phase === 'current' ? currentMpin :
    phase === 'new' ? newMpin : confirmMpin;

  const setCurrent = (val: string) => {
    if (phase === 'current') setCurrentMpin(val);
    else if (phase === 'new') setNewMpin(val);
    else setConfirmMpin(val);
  };

  const handleDigit = (digit: string) => {
    if (current.length >= MPIN_LEN) return;
    setError('');
    const next = current + digit;
    setCurrent(next);

    if (next.length === MPIN_LEN) {
      if (phase === 'current') {
        const targetPin = storedMpin || '1234'; // Default fallback
        if (next !== targetPin) {
          setError(t('incorrectCurrentMpin'));
          setCurrentMpin('');
        } else {
          // Transition to enter new mpin after short delay
          setTimeout(() => setPhase('new'), 300);
        }
      } else if (phase === 'new') {
        // Transition to confirm new mpin after short delay
        setTimeout(() => setPhase('confirm'), 300);
      }
    }
  };

  const handleBackspace = () => {
    setError('');
    if (current.length === 0) {
      if (phase === 'confirm') {
        setPhase('new');
      } else if (phase === 'new') {
        setPhase('current');
      }
      return;
    }
    setCurrent(current.slice(0, -1));
  };

  const handleUpdate = () => {
    if (currentMpin.length < MPIN_LEN) {
      setError(t('enterCurrentMpinError'));
      setPhase('current');
      return;
    }
    if (newMpin.length < MPIN_LEN) {
      setError(t('enterNewMpinError'));
      setPhase('new');
      return;
    }
    if (confirmMpin.length < MPIN_LEN) {
      setError(t('enterConfirmMpinError'));
      return;
    }
    if (newMpin !== confirmMpin) {
      setError(t('newMpinMismatch'));
      setConfirmMpin('');
      setPhase('confirm');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      try {
        await saveSecureItem('user_mpin', confirmMpin);
        sendAppNotification(NotificationType.PIN_UPDATED);
      } catch (err) {
        console.error('Failed to save updated MPIN:', err);
      }
      setLoading(false);
      showSuccess(t('mpinUpdatedSuccess'), 'Success');
      router.back();
    }, 1000);
  };

  const allFilled = phase === 'confirm' && confirmMpin.length === MPIN_LEN;

  // Header Title & Subtitle based on active phase
  const getHeaderInfo = () => {
    switch (phase) {
      case 'current':
        return {
          title: t('enterCurrentMpinTitle'),
          subtitle: t('enterCurrentMpinSubtitle'),
        };
      case 'new':
        return {
          title: t('enterNewMpinTitle'),
          subtitle: t('enterNewMpinSubtitle'),
        };
      case 'confirm':
        return {
          title: t('confirmNewMpinScreenTitle'),
          subtitle: t('confirmNewMpinScreenSubtitle'),
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <SafeAreaView style={styles.root} edges={['left', 'right']}>
      <AppHeader
        title={t('changeMpinTitle')}
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? '#1A1A1A' : '#FFFFFF'}
      />

      <View style={[styles.inner, { paddingBottom: actionBarBottom + Spacing[6] }]}>
        {/* ── Lock icon ── */}
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name="lock-outline" size={36} color={GOLD} />
        </View>

        {/* ── Title ── */}
        <Text style={styles.title}>{headerInfo.title}</Text>

        {/* ── Subtitle ── */}
        <Text style={styles.subtitle}>{headerInfo.subtitle}</Text>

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
            label={t('updateMpin')}
            onPress={handleUpdate}
            loading={loading}
            disabled={!allFilled}
            backgroundColor={allFilled ? GOLD : 'rgba(200,155,60,0.45)'}
            shadowColor={allFilled ? GOLD : 'transparent'}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function getStyles(colors: ReturnType<typeof useTheme>['colors'], isDark: boolean) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background.app,
    },
    inner: {
      flex: 1,
      alignItems: 'center',
      paddingTop: Spacing[10],
      paddingBottom: Spacing[6],
    },
    iconBox: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: isDark ? 'rgba(200,155,60,0.15)' : '#FBF3E0',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing[5],
      shadowColor: GOLD,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.35 : 0.18,
      shadowRadius: 10,
      elevation: 4,
    },
    title: {
      fontFamily: FontFamily.bold,
      fontSize: 26,
      color: colors.text.primary,
      textAlign: 'center',
      lineHeight: 34,
      marginBottom: Spacing[2],
    },
    subtitle: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
      textAlign: 'center',
      paddingHorizontal: Spacing[8],
      marginBottom: Spacing[5],
    },
    errorText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.xs,
      color: Colors.semantic.error,
      textAlign: 'center',
      marginTop: Spacing[2],
      paddingHorizontal: Spacing[6],
    },
    padWrapper: {
      width: '100%',
      marginTop: Spacing[6],
      flex: 1,
      justifyContent: 'center',
    },
    btnWrapper: {
      width: '100%',
      paddingHorizontal: Spacing[6],
      marginTop: Spacing[4],
    },
  });
}
