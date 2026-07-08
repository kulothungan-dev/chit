import React from 'react';
import { View, Text, StyleSheet, Platform, Dimensions } from 'react-native';
import Toast, { ToastConfig } from 'react-native-toast-message';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '../constants';

const SCREEN_WIDTH = Dimensions.get('window').width;

// ─── Toast Configuration ─────────────────────────────────────────────────────

export const toastConfig: ToastConfig = {
  success: ({ text1, text2 }) => (
    <View style={[styles.card, styles.successCard]}>
      <View style={[styles.accentBar, { backgroundColor: Colors.semantic.success }]} />
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(27, 138, 60, 0.12)' }]}>
          <MaterialCommunityIcons name="check-circle" size={22} color={Colors.semantic.success} />
        </View>
      </View>
      <View style={styles.textContainer}>
        {text1 ? <Text style={styles.titleText}>{text1}</Text> : null}
        {text2 ? <Text style={styles.messageText}>{text2}</Text> : null}
      </View>
    </View>
  ),

  error: ({ text1, text2 }) => (
    <View style={[styles.card, styles.errorCard]}>
      <View style={[styles.accentBar, { backgroundColor: '#D32F2F' }]} />
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(211, 47, 47, 0.12)' }]}>
          <MaterialCommunityIcons name="alert-circle" size={22} color="#D32F2F" />
        </View>
      </View>
      <View style={styles.textContainer}>
        {text1 ? <Text style={styles.titleText}>{text1}</Text> : null}
        {text2 ? <Text style={styles.messageText}>{text2}</Text> : null}
      </View>
    </View>
  ),

  warning: ({ text1, text2 }) => (
    <View style={[styles.card, styles.warningCard]}>
      <View style={[styles.accentBar, { backgroundColor: Colors.semantic.warning }]} />
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(230, 81, 0, 0.12)' }]}>
          <MaterialCommunityIcons name="alert" size={22} color={Colors.semantic.warning} />
        </View>
      </View>
      <View style={styles.textContainer}>
        {text1 ? <Text style={styles.titleText}>{text1}</Text> : null}
        {text2 ? <Text style={styles.messageText}>{text2}</Text> : null}
      </View>
    </View>
  ),

  info: ({ text1, text2 }) => (
    <View style={[styles.card, styles.infoCard]}>
      <View style={[styles.accentBar, { backgroundColor: Colors.brand.primary }]} />
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(200, 155, 60, 0.12)' }]}>
          <MaterialCommunityIcons name="information" size={22} color={Colors.brand.primary} />
        </View>
      </View>
      <View style={styles.textContainer}>
        {text1 ? <Text style={styles.titleText}>{text1}</Text> : null}
        {text2 ? <Text style={styles.messageText}>{text2}</Text> : null}
      </View>
    </View>
  ),
};

// ─── Helper Functions ────────────────────────────────────────────────────────

let lastToastTime = 0;
let lastToastMessage = '';

/**
 * Checks if a toast notification with the same message was recently displayed
 * to prevent toast spamming and notification fatigue.
 */
const shouldShowToast = (message: string): boolean => {
  const now = Date.now();
  if (message === lastToastMessage && now - lastToastTime < 2500) {
    return false;
  }
  lastToastTime = now;
  lastToastMessage = message;
  return true;
};

/**
 * Triggers a success toast notification.
 */
export const showSuccess = (message: string, title: string = 'Success') => {
  if (!shouldShowToast(message)) return;
  Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
  });
};

/**
 * Triggers an error toast notification.
 */
export const showError = (message: string, title: string = 'Error') => {
  if (!shouldShowToast(message)) return;
  Toast.show({
    type: 'error',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 4000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
  });
};

/**
 * Triggers a warning toast notification.
 */
export const showWarning = (message: string, title: string = 'Warning') => {
  if (!shouldShowToast(message)) return;
  Toast.show({
    type: 'warning',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3500,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
  });
};

/**
 * Triggers an informational toast notification.
 */
export const showInfo = (message: string, title: string = 'Notification') => {
  if (!shouldShowToast(message)) return;
  Toast.show({
    type: 'info',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
  });
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    width: SCREEN_WIDTH - Spacing[6],
    backgroundColor: '#242424', // Elevated premium dark surface
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(200, 155, 60, 0.40)', // Semi-transparent gold border
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[4],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
    alignItems: 'center',
  },
  successCard: {
    borderColor: 'rgba(27, 138, 60, 0.40)', // Semi-transparent green border
  },
  errorCard: {
    borderColor: 'rgba(211, 47, 47, 0.40)', // Semi-transparent red border
  },
  warningCard: {
    borderColor: 'rgba(230, 81, 0, 0.40)', // Semi-transparent warning border
  },
  infoCard: {
    borderColor: 'rgba(200, 155, 60, 0.40)', // Semi-transparent gold border
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  iconContainer: {
    marginRight: Spacing[3],
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing[1],
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: Colors.neutral.white,
    marginBottom: 2,
  },
  messageText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#CCCCCC', // Soft off-white
    lineHeight: 16,
  },
});
