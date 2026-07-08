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

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { AppHeader } from '@/components/ui';
import { MpinDots } from '@/components/ui/MpinDots';
import { NumPad } from '@/components/ui/NumPad';
import { AuthButton } from '@/components/ui/AuthButton';
import { showSuccess } from '@/utils/toast';
import { getSecureItem, saveSecureItem } from '@/utils/storage';

const GOLD = '#C89B3C';
const MPIN_LEN = 4;

type Phase = 'current' | 'new' | 'confirm';

export default function ChangePinScreen() {
  const router = useRouter();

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
          setError('Incorrect current MPIN. Please try again.');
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
      setError('Please enter your 4-digit current MPIN.');
      setPhase('current');
      return;
    }
    if (newMpin.length < MPIN_LEN) {
      setError('Please enter your 4-digit new MPIN.');
      setPhase('new');
      return;
    }
    if (confirmMpin.length < MPIN_LEN) {
      setError('Please confirm your new 4-digit MPIN.');
      return;
    }
    if (newMpin !== confirmMpin) {
      setError('New MPINs do not match. Please try again.');
      setConfirmMpin('');
      setPhase('confirm');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      try {
        await saveSecureItem('user_mpin', confirmMpin);
      } catch (err) {
        console.error('Failed to save updated MPIN:', err);
      }
      setLoading(false);
      showSuccess('Security MPIN updated successfully!', 'Success');
      router.back();
    }, 1000);
  };

  const allFilled = phase === 'confirm' && confirmMpin.length === MPIN_LEN;

  // Header Title & Subtitle based on active phase
  const getHeaderInfo = () => {
    switch (phase) {
      case 'current':
        return {
          title: 'Enter current\nMPIN',
          subtitle: 'Enter your current 4-digit Security MPIN.',
        };
      case 'new':
        return {
          title: 'Enter new\nMPIN',
          subtitle: 'Enter a new 4-digit MPIN for future logins.',
        };
      case 'confirm':
        return {
          title: 'Confirm new\nMPIN',
          subtitle: 'Re-enter the new 4-digit MPIN to confirm.',
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <SafeAreaView style={styles.root} edges={['left', 'right']}>
      <AppHeader
        title="Change Security MPIN"
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.inner}>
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
            label="Update MPIN"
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
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: Spacing[2],
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    textAlign: 'center',
    paddingHorizontal: Spacing[8],
    marginBottom: Spacing[5],
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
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
