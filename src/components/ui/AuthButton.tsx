/**
 * AGS Thangamaligai — Component: AuthButton
 *
 * A reusable, animated primary action button used on every
 * authentication screen (login, signup, mpin-login, forgot-mpin).
 *
 * Colour is driven by the centralized AuthTheme tokens so that a
 * single token change updates all auth screens at once.
 */

import React, { useRef } from 'react';
import {
  Animated,
  Easing,
  TouchableOpacity,
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthButtonProps {
  /** Button label text */
  label: string;
  /** Called when the button is pressed */
  onPress: () => void;
  /** Show loading spinner in place of icon + label */
  loading?: boolean;
  /** Disable all interaction */
  disabled?: boolean;
  /** MaterialCommunityIcons name (shown left of label when not loading) */
  iconName?: string;
  /** Use MaterialIcons instead of MaterialCommunityIcons */
  iconLibrary?: 'MCI' | 'MI';
  /** Override container style */
  style?: ViewStyle;
  /** Override background colour — defaults to AuthTheme.btnBg */
  backgroundColor?: string;
  /** Override shadow colour — defaults to AuthTheme.btnShadow */
  shadowColor?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AuthButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  iconName,
  iconLibrary = 'MCI',
  style,
  backgroundColor = AuthTheme.btnBg,
  shadowColor = AuthTheme.btnShadow,
}: AuthButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // Subtle press animation
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.96,
        duration: 90,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 110,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  const isDisabled = disabled || loading;

  const IconComponent = iconLibrary === 'MI' ? MaterialIcons : MaterialCommunityIcons;

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }, style]}>
      <TouchableOpacity
        style={[
          styles.btn,
          {
            backgroundColor: isDisabled ? '#AAAAAA' : backgroundColor,
            shadowColor,
          },
          loading && styles.btnLoading,
        ]}
        onPress={handlePress}
        activeOpacity={0.85}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <View style={styles.content}>
            {!!iconName && (
              <IconComponent
                name={iconName as any}
                size={20}
                color="#FFFFFF"
              />
            )}
            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  btn: {
    width: '100%',
    paddingVertical: Spacing[4],
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  btnLoading: {
    opacity: 0.8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  label: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

export default AuthButton;
