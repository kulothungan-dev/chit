import React from 'react';
import { View, Text, StyleSheet, Platform, Dimensions, TouchableOpacity } from 'react-native';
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

  successAction: ({ text1, text2, props }) => (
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
      {props?.actionLabel && props?.onActionPress ? (
        <TouchableOpacity style={styles.actionButton} onPress={props.onActionPress}>
          <Text style={styles.actionText}>{props.actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  ),

  errorAction: ({ text1, text2, props }) => (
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
      {props?.actionLabel && props?.onActionPress ? (
        <TouchableOpacity style={styles.actionButton} onPress={props.onActionPress}>
          <Text style={styles.actionTextError}>{props.actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  ),
};

import { useUIStore } from '../stores/uiStore';

// ─── Helper Functions ────────────────────────────────────────────────────────

const translateToast = (text: string, lang: string): string => {
  if (lang !== 'Tamil') return text;
  
  // Pattern matches for dynamic strings
  const successMatch = text.match(/Payment of (.*) was successful!/);
  if (successMatch) {
    return `${successMatch[1]} செலுத்துதல் வெற்றிகரமாக முடிந்தது!`;
  }
  
  const failureMatch = text.match(/Your payment of (.*) for (.*) could not be processed\./);
  if (failureMatch) {
    return `${failureMatch[2]}-க்கான உங்களது ${failureMatch[1]} செலுத்துதலைச் செயல்படுத்த முடியவில்லை.`;
  }

  // Exact matches
  const exactMatches: Record<string, string> = {
    'Success': 'வெற்றி',
    'Payment Successful': 'செலுத்துதல் வெற்றிகரமாக முடிந்தது',
    'Error': 'பிழை',
    'Payment Failed': 'செலுத்துதல் தோல்வியுற்றது',
    'Warning': 'எச்சரிக்கை',
    'Notification': 'அறிவிப்பு',
    'Session': 'அமர்வு',
    'Invalid OTP': 'தவறான OTP',
    'Verification Failed': 'சரிபார்ப்பு தோல்வியடைந்தது',
    'PDF Downloaded': 'PDF பதிவிறக்கம் செய்யப்பட்டது',
    'Download Failed': 'பதிவிறக்கம் தோல்வியடைந்தது',
    'Share Failed': 'பகிர்வு தோல்வியடைந்தது',
    'Security MPIN updated successfully!': 'பாதுகாப்பு MPIN வெற்றிகரமாக புதுப்பிக்கப்பட்டது!',
    'Receipt PDF has been saved to your device.': 'ரசீது PDF உங்கள் சாதனத்தில் சேமிக்கப்பட்டது.',
    'Receipt PDF has been saved to your Download folder.': 'ரசீது PDF உங்கள் பதிவிறக்கங்கள் கோப்புறையில் சேமிக்கப்பட்டது.',
    'PDF sharing module is missing in this build.': 'இந்த பதிப்பில் PDF பகிர்வு தொகுதி இல்லை.',
    'Sharing is not available on this device.': 'இந்த சாதனத்தில் பகிர்வு வசதி கிடைக்கவில்லை.',
    'An error occurred while generating or saving the receipt PDF. Please try again.': 'ரசீது PDF ஐ உருவாக்கும் போது அல்லது சேமிக்கும் போது ஒரு பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    'Could not share PDF receipt.': 'PDF ரசீதைப் பகிர முடியவில்லை.',
    'Could not open share provision.': 'பகிர்வு வசதியைத் திறக்க முடியவில்லை.',
    'Image Picker native module not found. Please rebuild the app.': 'Image Picker நேட்டிவ் மாட்யூல் கிடைக்கவில்லை. பயன்பாட்டை மீண்டும் உருவாக்கவும்.',
    'Failed to upload image. Please try again.': 'படத்தைப் பதிவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    'Failed to select image.': 'படத்தைத் தேர்ந்தெடுக்க முடியவில்லை.',
    'Server logout failed. Local session cleared.': 'சேவையக வெளியேற்றம் தோல்வியடைந்தது. உள்ளூர் அமர்வு அழிக்கப்பட்டது.',
    'Incorrect OTP. Please try again.': 'தவறான OTP. மீண்டும் முயற்சிக்கவும்.',
    'Failed to verify OTP. Please try again.': 'OTP ஐ சரிபார்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  };

  return exactMatches[text] || text;
};

const translateTitle = (title: string, lang: string): string => {
  if (lang !== 'Tamil') return title;
  const exactMatches: Record<string, string> = {
    'Success': 'வெற்றி',
    'Payment Successful': 'செலுத்துதல் வெற்றிகரமாக முடிந்தது',
    'Error': 'பிழை',
    'Payment Failed': 'செலுத்துதல் தோல்வியுற்றது',
    'Warning': 'எச்சரிக்கை',
    'Notification': 'அறிவிப்பு',
    'Session': 'அமர்வு',
    'Invalid OTP': 'தவறான OTP',
    'Verification Failed': 'சரிபார்ப்பு தோல்வியடைந்தது',
    'PDF Downloaded': 'PDF பதிவிறக்கம் செய்யப்பட்டது',
    'Download Failed': 'பதிவிறக்கம் தோல்வியடைந்தது',
    'Share Failed': 'பகிர்வு தோல்வியடைந்தது',
  };
  return exactMatches[title] || title;
};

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
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'success',
    text1: tTitle,
    text2: tMsg,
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
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'error',
    text1: tTitle,
    text2: tMsg,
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
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'warning',
    text1: tTitle,
    text2: tMsg,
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
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'info',
    text1: tTitle,
    text2: tMsg,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
  });
};

const translateActionLabel = (label: string): string => {
  const matches: Record<string, string> = {
    'VIEW': 'காண்க',
    'OPEN': 'திறக்கவும்',
    'RETRY': 'மீண்டும் முயற்சி',
  };
  return matches[label.toUpperCase()] || label;
};

/**
 * Triggers a success toast notification with an action link.
 */
export const showSuccessWithAction = (
  message: string,
  title: string = 'Success',
  actionLabel: string,
  onActionPress: () => void
) => {
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);
  const tActionLabel = lang === 'Tamil' ? translateActionLabel(actionLabel) : actionLabel;

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'successAction',
    text1: tTitle,
    text2: tMsg,
    position: 'top',
    visibilityTime: 5000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
    props: {
      actionLabel: tActionLabel,
      onActionPress: () => {
        Toast.hide();
        onActionPress();
      },
    },
  });
};

/**
 * Triggers an error toast notification with an action link.
 */
export const showErrorWithAction = (
  message: string,
  title: string = 'Error',
  actionLabel: string,
  onActionPress: () => void
) => {
  const lang = useUIStore.getState().language;
  const tMsg = translateToast(message, lang);
  const tTitle = translateTitle(title, lang);
  const tActionLabel = lang === 'Tamil' ? translateActionLabel(actionLabel) : actionLabel;

  if (!shouldShowToast(tMsg)) return;
  Toast.show({
    type: 'errorAction',
    text1: tTitle,
    text2: tMsg,
    position: 'top',
    visibilityTime: 6000,
    autoHide: true,
    topOffset: Platform.OS === 'ios' ? 60 : 40,
    props: {
      actionLabel: tActionLabel,
      onActionPress: () => {
        Toast.hide();
        onActionPress();
      },
    },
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
  actionButton: {
    paddingVertical: Spacing[1.5],
    paddingHorizontal: Spacing[3],
    marginLeft: Spacing[2],
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.brand.primary,
  },
  actionTextError: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#FF7043',
  },
});
