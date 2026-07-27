/**
 * AGS Thangamaligai — Gesture Navigation Hook & Context
 */

import { createContext, useContext } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticType = 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error';

export interface GestureNavigationContextType {
  isMenuOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  triggerHaptic: (type?: HapticType) => void;
}

export const GestureNavigationContext = createContext<GestureNavigationContextType | null>(null);

export function useGestureNavigation(): GestureNavigationContextType {
  const context = useContext(GestureNavigationContext);
  if (!context) {
    throw new Error('useGestureNavigation must be used within a GestureProvider');
  }
  return context;
}

/**
 * Utility function to trigger haptic feedback safely
 */
export async function triggerHapticFeedback(type: HapticType = 'light') {
  if (Platform.OS === 'web') return;

  try {
    switch (type) {
      case 'light':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'selection':
        await Haptics.selectionAsync();
        break;
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      default:
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Graceful fallback if haptics fail on device
  }
}
