/**
 * AGS Thangamaligai — Component: ConfirmationModal
 *
 * A reusable modal styled for customer-friendly, professional alerts
 * and discard confirmation workflows.
 */

import React, { memo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
  Platform,
  Animated,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmVariant?: 'primary' | 'destructive' | 'success';
  iconName?: string;
  iconLibrary?: 'MCI' | 'MI';
  iconColor?: string;
  showConfirmButton?: boolean;
  isToast?: boolean;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────────────────────
// ToastBanner — animated slide-down banner (used by isToast mode)
// ─────────────────────────────────────────────────────────────────────────────
interface ToastBannerProps {
  visible: boolean;
  title: string;
  message: string;
  bgColor: string;
  iconName: string;
  iconLibrary?: 'MCI' | 'MI';
  onDismiss?: () => void;
}

const ToastBanner = memo<ToastBannerProps>(({
  visible,
  title,
  message,
  bgColor,
  iconName,
  iconLibrary = 'MCI',
  onDismiss,
}) => {
  // Controls whether the Modal is actually mounted in the tree
  const [modalVisible, setModalVisible] = React.useState(visible);

  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Mount first, then animate in
      setModalVisible(true);
      translateY.setValue(-120);
      opacity.setValue(0);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 18,
          stiffness: 200,
          mass: 0.8,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animate out, then unmount
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -120,
          duration: 260,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setModalVisible(false);
      });
    }
  }, [visible, translateY, opacity]);

  if (!modalVisible) return null;

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View
        pointerEvents="box-none"
        style={toastStyles.backdrop}
      >
        <Animated.View
          style={[
            toastStyles.card,
            {
              backgroundColor: bgColor,
              transform: [{ translateY }],
              opacity,
            },
          ]}
          accessible
          accessibilityRole="alert"
          accessibilityLabel={`${title}. ${message}`}
        >
          {/* Checkmark circle */}
          <View style={toastStyles.iconCircle}>
            {iconLibrary === 'MI' ? (
              <MaterialIcons name={iconName as any} size={22} color={Colors.neutral.white} />
            ) : (
              <MaterialCommunityIcons name={iconName as any} size={22} color={Colors.neutral.white} />
            )}
          </View>

          {/* Text block */}
          <View style={toastStyles.textBlock}>
            <Text style={toastStyles.toastTitle}>{title}</Text>
            <Text style={toastStyles.toastMessage}>{message}</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});
ToastBanner.displayName = 'ToastBanner';

const toastStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'flex-end',
    backgroundColor: 'transparent',
  },
  card: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    right: 12,
    width: '78%',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 8,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
  },
  toastTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    marginBottom: 2,
  },
  toastMessage: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: 'rgba(255,255,255,0.92)',
    lineHeight: 16,
  },
});

export const ConfirmationModal = memo<ConfirmationModalProps>(({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel,
  onConfirm,
  onCancel,
  confirmVariant = 'primary',
  iconName = 'alert-circle-outline',
  iconLibrary = 'MCI',
  iconColor,
  showConfirmButton = true,
  isToast = false,
}) => {
  const { colors, isDark } = useTheme();

  // Colors based on variant
  const variantConfig = {
    primary: {
      color: colors.brand.primary,
      iconBg: isDark ? 'rgba(192, 0, 30, 0.15)' : 'rgba(192, 0, 30, 0.08)',
    },
    destructive: {
      color: Colors.semantic.error,
      iconBg: isDark ? 'rgba(211, 47, 47, 0.15)' : 'rgba(211, 47, 47, 0.08)',
    },
    success: {
      color: Colors.semantic.success,
      iconBg: isDark ? 'rgba(27, 138, 60, 0.15)' : 'rgba(27, 138, 60, 0.08)',
    },
  }[confirmVariant];

  const resolvedIconColor = iconColor ?? variantConfig.color;

  const renderIcon = () => {
    if (!iconName) return null;
    const size = 38;
    return iconLibrary === 'MI' ? (
      <MaterialIcons name={iconName as any} size={size} color={resolvedIconColor} />
    ) : (
      <MaterialCommunityIcons name={iconName as any} size={size} color={resolvedIconColor} />
    );
  };

  const hasButtons = showConfirmButton || (cancelLabel && onCancel);

  if (isToast) {
    const toastBgColor = confirmVariant === 'success'
      ? '#4CAF50'
      : confirmVariant === 'destructive'
        ? Colors.semantic.error
        : colors.brand.primary;

    return (
      <ToastBanner
        visible={visible}
        title={title}
        message={message}
        bgColor={toastBgColor}
        iconName={iconName}
        iconLibrary={iconLibrary}
        onDismiss={onCancel}
      />
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      hardwareAccelerated
      animationType="fade"
      onRequestClose={onCancel || onConfirm}
    >
      <TouchableWithoutFeedback onPress={onCancel}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.modalContent,
                {
                  backgroundColor: colors.background.card,
                  borderColor: colors.border.muted,
                },
              ]}
              accessible
              accessibilityRole="alert"
              accessibilityLabel={`${title}. ${message}`}
            >
              {/* Top Decorative Icon */}
              {!!iconName && (
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: variantConfig.iconBg,
                    },
                  ]}
                >
                  {renderIcon()}
                </View>
              )}

              {/* Title & Message */}
              <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
              <Text style={[styles.message, { color: colors.text.secondary, marginBottom: hasButtons ? Spacing[6] : 0 }]}>{message}</Text>

              {/* Actions Button Layout */}
              {hasButtons && (
                <View style={styles.actionContainer}>
                  {!!cancelLabel && onCancel && (
                    <TouchableOpacity
                      style={[
                        styles.btn,
                        styles.cancelBtn,
                        {
                          backgroundColor: colors.background.muted,
                          borderColor: colors.border.default,
                        },
                      ]}
                      onPress={onCancel}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={cancelLabel}
                    >
                      <Text style={[styles.btnText, styles.cancelBtnText, { color: colors.text.secondary }]}>
                        {cancelLabel}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {showConfirmButton && onConfirm && (
                    <TouchableOpacity
                      style={[
                        styles.btn,
                        {
                          backgroundColor: variantConfig.color,
                          width: cancelLabel && onCancel ? '48%' : '100%',
                        },
                      ]}
                      onPress={onConfirm}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={confirmLabel}
                    >
                      <Text style={[styles.btnText, { color: Colors.neutral.white }]}>
                        {confirmLabel}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
});

ConfirmationModal.displayName = 'ConfirmationModal';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing[5],
  },
  modalContent: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing[6],
    alignItems: 'center',
    width: '100%',
    maxWidth: SCREEN_WIDTH > 400 ? 340 : 310,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    marginBottom: Spacing[2],
  },
  message: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: Spacing[6],
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: Spacing[2],
  },
  btn: {
    flexGrow: 1,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[2],
  },
  cancelBtn: {
    borderWidth: 1,
    width: '48%',
  },
  btnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  cancelBtnText: {
    fontFamily: FontFamily.medium,
    fontWeight: FontWeight.medium,
  },
});
