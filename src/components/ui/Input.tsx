/**
 * AGS Thangamaligai — Component: Input
 *
 * Premium reusable input field. Supports labels, placeholder, left/right icons,
 * secure input toggle, and validation error styles.
 */

import React, { forwardRef, useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
  TouchableOpacity,
  Platform,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTheme } from '@/hooks/useTheme';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '../../constants';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: string;
  leftIconLibrary?: 'MI' | 'MCI';
  rightIcon?: string;
  rightIconLibrary?: 'MI' | 'MCI';
  onRightIconPress?: () => void;
  required?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
}

export const Input = forwardRef<TextInput, InputProps>(({
  label,
  error,
  leftIcon,
  leftIconLibrary = 'MI',
  rightIcon,
  rightIconLibrary = 'MI',
  onRightIconPress,
  required = false,
  containerStyle,
  inputStyle,
  labelStyle,
  errorStyle,
  secureTextEntry,
  onFocus,
  onBlur,
  ...props
}, ref) => {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const inputRef = React.useRef<TextInput>(null);

  React.useImperativeHandle(ref, () => inputRef.current as TextInput);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  const showPasswordToggle = secureTextEntry !== undefined;
  const isSecure = secureTextEntry && !isPasswordVisible;

  // Determine inputMode from keyboardType if not explicitly provided
  let derivedInputMode: TextInputProps['inputMode'] = undefined;
  const isNumericKeyboard = props.keyboardType === 'numeric' || props.keyboardType === 'number-pad' || props.keyboardType === 'decimal-pad';
  
  if (isNumericKeyboard) {
    derivedInputMode = 'numeric';
  } else if (props.keyboardType === 'email-address') {
    derivedInputMode = 'email';
  } else if (props.keyboardType === 'phone-pad') {
    derivedInputMode = 'tel';
  } else if (props.keyboardType === 'url') {
    derivedInputMode = 'url';
  }

  const isSecurePin = secureTextEntry && isNumericKeyboard;

  const handleTogglePassword = () => {
    const wasFocused = inputRef.current?.isFocused();
    setIsPasswordVisible((prev) => !prev);
    if (wasFocused && !isSecurePin) {
      inputRef.current?.blur();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  const renderLeftIcon = () => {
    if (!leftIcon) return null;
    if (leftIconLibrary === 'MCI') {
      return (
        <MaterialCommunityIcons
          name={leftIcon as any}
          size={20}
          color={isFocused ? colors.brand.primary : colors.text.secondary}
          style={styles.leftIcon}
        />
      );
    }
    return (
      <MaterialIcons
        name={leftIcon as any}
        size={20}
        color={isFocused ? colors.brand.primary : colors.text.secondary}
        style={styles.leftIcon}
      />
    );
  };

  const renderRightIcon = () => {
    if (showPasswordToggle) {
      return (
        <TouchableOpacity
          onPress={handleTogglePassword}
          style={styles.rightIconButton}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name={isPasswordVisible ? 'eye' : 'eye-off'}
            size={20}
            color={colors.text.secondary}
          />
        </TouchableOpacity>
      );
    }

    if (!rightIcon) return null;

    const iconColor = isFocused ? colors.brand.primary : colors.text.secondary;

    if (onRightIconPress) {
      return (
        <TouchableOpacity
          onPress={onRightIconPress}
          style={styles.rightIconButton}
          activeOpacity={0.7}
        >
          {rightIconLibrary === 'MCI' ? (
            <MaterialCommunityIcons name={rightIcon as any} size={20} color={iconColor} />
          ) : (
            <MaterialIcons name={rightIcon as any} size={20} color={iconColor} />
          )}
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.rightIconWrapper}>
        {rightIconLibrary === 'MCI' ? (
          <MaterialCommunityIcons name={rightIcon as any} size={20} color={iconColor} />
        ) : (
          <MaterialIcons name={rightIcon as any} size={20} color={iconColor} />
        )}
      </View>
    );
  };

  const hasValue = props.value !== undefined && props.value !== null && props.value !== '';

  return (
    <View style={[styles.container, containerStyle]}>
      {!!label && (
        <Text style={[styles.label, { color: colors.text.secondary }, labelStyle]}>
          {label}
          {required && <Text style={{ color: colors.text.negative }}> *</Text>}
        </Text>
      )}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.background.elevated,
            borderColor: error
              ? colors.text.negative
              : isFocused
              ? colors.brand.primary
              : colors.border.default,
          },
        ]}
      >
        {renderLeftIcon()}

        {isSecurePin ? (
          <View style={{ flex: 1, height: '100%', justifyContent: 'center', position: 'relative' }}>
            <Text
              style={[
                styles.textInput,
                {
                  color: hasValue ? colors.text.primary : colors.text.muted,
                  paddingLeft: leftIcon ? Spacing[2] : Spacing[3.5],
                  paddingRight: (showPasswordToggle || rightIcon) ? Spacing[1] : Spacing[3.5],
                  fontFamily: (hasValue && isSecure) ? (Platform.OS === 'android' ? 'monospace' : 'Courier') : FontFamily.regular,
                  textAlignVertical: 'center',
                  lineHeight: 48,
                },
                inputStyle,
              ]}
              pointerEvents="none"
            >
              {hasValue
                ? (isSecure ? '\u2022'.repeat(props.value!.toString().length) : props.value)
                : props.placeholder}
            </Text>
            <TextInput
              ref={inputRef}
              style={[
                styles.textInput,
                {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  opacity: 0,
                  paddingLeft: leftIcon ? Spacing[2] : Spacing[3.5],
                  paddingRight: (showPasswordToggle || rightIcon) ? Spacing[1] : Spacing[3.5],
                },
                inputStyle,
              ]}
              placeholderTextColor="transparent"
              secureTextEntry={false}
              onFocus={handleFocus}
              onBlur={handleBlur}
              autoCorrect={false}
              inputMode={props.inputMode || derivedInputMode}
              {...props}
            />
          </View>
        ) : (
          <TextInput
            ref={inputRef}
            style={[
              styles.textInput,
              {
                color: colors.text.primary,
                paddingLeft: leftIcon ? Spacing[2] : Spacing[3.5],
                paddingRight: (showPasswordToggle || rightIcon) ? Spacing[1] : Spacing[3.5],
              },
              inputStyle,
            ]}
            placeholderTextColor={colors.text.muted}
            secureTextEntry={isSecure}
            onFocus={handleFocus}
            onBlur={handleBlur}
            autoCorrect={false}
            inputMode={props.inputMode || derivedInputMode}
            {...props}
          />
        )}

        {renderRightIcon()}
      </View>

      {!!error && (
        <Text style={[styles.errorText, { color: colors.text.negative }, errorStyle]}>
          {error}
        </Text>
      )}
    </View>
  );
});

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing[4],
    alignSelf: 'stretch',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing[1.5],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  leftIcon: {
    marginLeft: Spacing[3.5],
  },
  rightIconButton: {
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: Spacing[3.5],
  },
  rightIconWrapper: {
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: Spacing[3.5],
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginTop: Spacing[1.5],
    paddingLeft: Spacing[1],
  },
});

export default Input;
