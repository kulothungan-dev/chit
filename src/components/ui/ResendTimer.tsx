/**
 * AGS Thangamaligai — Reusable Component: ResendTimer
 *
 * Countdown timer for OTP resend. Shows "Resend code in MM:SS" while
 * counting down, then shows a tappable "Resend OTP" link when done.
 *
 * Usage:
 *   <ResendTimer seconds={60} onResend={handleResend} />
 */

import React, { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { FontFamily, FontSize, Spacing } from '@/constants';
import { useTranslation } from '@/utils/i18n';

const GOLD = '#C89B3C';

export interface ResendTimerProps {
  /** Initial countdown in seconds (default: 60) */
  seconds?: number;
  /** Called when user taps "Resend OTP" */
  onResend: () => void;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function ResendTimer({ seconds = 60, onResend }: ResendTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { t } = useTranslation();

  // Reset and restart whenever `seconds` prop changes (e.g. after resend)
  useEffect(() => {
    setRemaining(seconds);
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current!);
  }, [seconds]);

  const handleResend = () => {
    onResend();
    // Caller should update the `seconds` prop to restart
  };

  return (
    <View style={styles.row}>
      {remaining > 0 ? (
        <Text style={styles.countdownText}>
          Resend code in{' '}
          <Text style={styles.timer}>{formatTime(remaining)}</Text>
        </Text>
      ) : (
        <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
          <Text style={styles.resendLink}>{t('resendOtp')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    marginTop: Spacing[4],
  },
  countdownText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
  },
  timer: {
    fontFamily: FontFamily.bold,
    color: GOLD,
  },
  resendLink: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: GOLD,
    textDecorationLine: 'underline',
  },
});
