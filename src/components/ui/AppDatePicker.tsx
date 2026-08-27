/**
 * AGS Thangamaligai — Component: AppDatePicker
 *
 * Reusable, self-contained Date Picker input field.
 * Encapsulates modal open/close state internally to prevent parent form screens
 * from re-rendering on calendar toggle.
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, Radius, Spacing } from '@/constants';
import { CalendarPicker } from './CalendarPicker';
import { useTheme } from '@/hooks/useTheme';

export interface AppDatePickerProps {
  label?: string;
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  leftIcon?: string;
  required?: boolean;
  error?: string;
  disableFutureDates?: boolean;
  title?: string;
  style?: StyleProp<ViewStyle>;
  editable?: boolean;
}

export function AppDatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select Date',
  leftIcon = 'calendar-month-outline',
  required = false,
  error,
  disableFutureDates = false,
  title = 'Select Date',
  style,
  editable = true,
}: AppDatePickerProps) {
  const [visible, setVisible] = useState(false);
  const { colors, isDark } = useTheme();

  const handleSelect = (date: string) => {
    onChange(date);
    setVisible(false);
  };

  return (
    <View style={[styles.container, style]}>
      {!!label && (
        <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
          {label.toUpperCase()}
          {required && <Text style={{ color: '#E53935' }}> *</Text>}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => editable && setVisible(true)}
        activeOpacity={editable ? 0.8 : 1}
        style={[
          styles.inputContainer,
          {
            backgroundColor: isDark ? colors.background.card : '#FFFFFF',
            borderColor: error ? '#E53935' : colors.border.default,
          },
          !editable && { opacity: 0.7 },
        ]}
      >
        <MaterialCommunityIcons
          name={leftIcon as any}
          size={20}
          color={colors.text.secondary}
          style={styles.icon}
        />

        <Text
          style={[
            styles.valueText,
            { color: value ? colors.text.primary : colors.text.muted },
          ]}
        >
          {value || placeholder}
        </Text>

        <MaterialCommunityIcons
          name="calendar"
          size={20}
          color={colors.text.secondary}
        />
      </TouchableOpacity>

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <CalendarPicker
        visible={visible}
        value={value}
        onClose={() => setVisible(false)}
        onChange={handleSelect}
        title={title}
        disableFutureDates={disableFutureDates}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing[4],
  },
  inputLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
    color: '#888888',
    marginBottom: Spacing[2],
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing[4],
  },
  icon: {
    marginRight: Spacing[3],
  },
  valueText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1],
    paddingLeft: Spacing[1],
  },
});

export default AppDatePicker;
