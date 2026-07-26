/**
 * AGS Jewellers — Component: PhoneInputField
 *
 * Reusable mobile number input with:
 *   - India flag emoji + "+91" country code prefix
 *   - A red rounded border that activates on focus
 *   - Error state support
 *   - Uses design-system tokens (FontFamily, FontSize, Spacing, Radius, AuthTheme)
 */

import React, { forwardRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PhoneInputFieldProps extends Omit<TextInputProps, 'style'> {
  /** Optional label shown above the input */
  label?: string;
  /** Validation error message */
  error?: string;
  /** Override container wrapper style */
  containerStyle?: ViewStyle;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const PhoneInputField = forwardRef<TextInput, PhoneInputFieldProps>(
  ({ label, error, containerStyle, onFocus, onBlur, onChangeText, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = (e: any) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: any) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const handleChangeText = (text: string) => {
      const digitsOnly = text.replace(/\D/g, '').slice(0, 10);
      onChangeText?.(digitsOnly);
    };

    const borderColor = error
      ? '#E53935'
      : isFocused
      ? '#C89B3C'
      : '#E0E0E0';

    return (
      <View style={[styles.wrapper, containerStyle]}>
        {/* Label */}
        {label ? (
          <Text style={styles.label}>{label}</Text>
        ) : null}

        {/* Input row */}
        <View
          style={[
            styles.inputRow,
            { borderColor, borderWidth: isFocused ? 1.5 : 1 },
          ]}
        >
          {/* Country prefix */}
          <View style={styles.prefix}>
            {/* India flag (emoji) */}
            <Text style={styles.flagEmoji}>🇮🇳</Text>
            <View style={styles.prefixDivider} />
            <Text style={styles.prefixCode}>+91</Text>
          </View>

          {/* Text input */}
          <TextInput
            ref={ref}
            style={[
              styles.input,
              { letterSpacing: props.value ? 1.2 : 0 },
            ]}
            placeholderTextColor="#AAAAAA"
            keyboardType="number-pad"
            maxLength={10}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChangeText={handleChangeText}
            autoCorrect={false}
            autoComplete="tel"
            {...props}
          />
        </View>

        {/* Error */}
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}
      </View>
    );
  }
);

PhoneInputField.displayName = 'PhoneInputField';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#777777',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing[2],
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    backgroundColor: '#FFFFFF',
    height: 54,
    overflow: 'hidden',
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[3],
    gap: Spacing[2],
  },
  flagEmoji: {
    fontSize: 20,
    lineHeight: 24,
  },
  prefixDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
  },
  prefixCode: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    color: '#333333',
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: '#1A1A1A',
    paddingRight: Spacing[3],
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1.5],
    paddingLeft: Spacing[1],
  },
});

export default PhoneInputField;
