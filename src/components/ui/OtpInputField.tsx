/**
 * AGS Thangamaligai — Component: OtpInputField
 *
 * Reusable 6-digit OTP input with:
 *  - 6 individual single-character boxes in a row
 *  - Auto-advance focus on digit entry
 *  - Backspace moves focus to previous cell
 *  - Focused cell: red border (AuthTheme.red)
 *  - Filled cell: subtle red tint background
 *  - onComplete callback when all digits are entered
 *  - error state support
 */

import React, { useRef, useState, forwardRef, useImperativeHandle } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OtpInputFieldProps {
  /** Number of OTP digits (default: 6) */
  length?: number;
  /** Called when all digits are filled */
  onComplete?: (otp: string) => void;
  /** Called on every change */
  onChange?: (otp: string) => void;
  /** Validation error message */
  error?: string;
  /** Disable all inputs */
  disabled?: boolean;
  /** Override container style */
  containerStyle?: ViewStyle;
}

export interface OtpInputFieldRef {
  /** Clear all digits and focus first cell */
  clear: () => void;
  /** Focus the first empty cell */
  focus: () => void;
  /** Pre-fill all cells with a given OTP string */
  setValue: (otp: string) => void;
}

const OTP_LENGTH = 6;

// ─── Component ────────────────────────────────────────────────────────────────

export const OtpInputField = forwardRef<OtpInputFieldRef, OtpInputFieldProps>(
  (
    {
      length = OTP_LENGTH,
      onComplete,
      onChange,
      error,
      disabled = false,
      containerStyle,
    },
    ref
  ) => {
    const [digits, setDigits] = useState<string[]>(Array(length).fill(''));
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);
    const inputRefs = useRef<Array<TextInput | null>>(Array(length).fill(null));

    // Expose clear, focus, and setValue to parent via ref
    useImperativeHandle(ref, () => ({
      clear: () => {
        const cleared = Array(length).fill('');
        setDigits(cleared);
        onChange?.('');
        inputRefs.current[0]?.focus();
      },
      focus: () => {
        const firstEmpty = digits.findIndex((d) => d === '');
        const idx = firstEmpty === -1 ? 0 : firstEmpty;
        inputRefs.current[idx]?.focus();
      },
      setValue: (otp: string) => {
        const chars = otp.slice(0, length).split('');
        const filled = Array(length).fill('').map((_, i) => chars[i] ?? '');
        setDigits(filled);
        const joined = filled.join('');
        onChange?.(joined);
        if (joined.length === length && !joined.includes('')) {
          onComplete?.(joined);
        }
      },
    }));

    const handleChange = (text: string, index: number) => {
      // Only allow single digit
      const digit = text.replace(/[^0-9]/g, '').slice(-1);
      const newDigits = [...digits];
      newDigits[index] = digit;
      setDigits(newDigits);

      const otp = newDigits.join('');
      onChange?.(otp);

      if (digit && index < length - 1) {
        // Auto-advance to next cell
        inputRefs.current[index + 1]?.focus();
      }

      if (otp.length === length && !otp.includes('')) {
        onComplete?.(otp);
      }
    };

    const handleKeyPress = (
      e: NativeSyntheticEvent<TextInputKeyPressEventData>,
      index: number
    ) => {
      if (e.nativeEvent.key === 'Backspace') {
        const newDigits = [...digits];
        if (newDigits[index]) {
          // Clear current cell
          newDigits[index] = '';
          setDigits(newDigits);
          onChange?.(newDigits.join(''));
        } else if (index > 0) {
          // Move to previous cell and clear it
          newDigits[index - 1] = '';
          setDigits(newDigits);
          onChange?.(newDigits.join(''));
          inputRefs.current[index - 1]?.focus();
        }
      }
    };

    return (
      <View style={[styles.wrapper, containerStyle]}>
        <View style={styles.row}>
          {Array.from({ length }).map((_, index) => {
            const isFocused = focusedIndex === index;
            const isFilled = !!digits[index];
            const hasError = !!error;

            return (
              <View
                key={index}
                style={[
                  styles.cell,
                  isFilled && styles.cellFilled,
                  isFocused && styles.cellFocused,
                  hasError && styles.cellError,
                ]}
              >
                <TextInput
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  style={[
                    styles.cellInput,
                    isFilled && styles.cellInputFilled,
                  ]}
                  value={digits[index]}
                  onChangeText={(text) => handleChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() => setFocusedIndex(-1)}
                  keyboardType="number-pad"
                  maxLength={1}
                  editable={!disabled}
                  selectTextOnFocus
                  caretHidden={true}
                  accessibilityLabel={`OTP digit ${index + 1}`}
                />
              </View>
            );
          })}
        </View>

        {/* Error message */}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  }
);

OtpInputField.displayName = 'OtpInputField';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing[2.5] ?? 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cell: {
    width: 46,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: '#D8D8D8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cellFocused: {
    borderColor: '#C89B3C',
    borderWidth: 2,
    backgroundColor: '#FBF3E0',
    shadowColor: '#C89B3C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 2,
  },
  cellFilled: {
    borderColor: '#C89B3C',
    backgroundColor: '#FBF3E0',
  },
  cellError: {
    borderColor: '#E53935',
    backgroundColor: '#FFF3F3',
  },
  cellInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: AuthTheme.headline,
    letterSpacing: 0,
    padding: 0,
  },
  cellInputFilled: {
    color: '#C89B3C',
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[2],
    textAlign: 'center',
  },
});

export default OtpInputField;
