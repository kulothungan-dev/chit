/**
 * AGS Thangamaligai — Gesture Provider
 *
 * Global context provider wrapping GestureHandlerRootView and rendering
 * the Floating Gesture Button + Overlay on top of all application screens.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  GestureNavigationContext,
  HapticType,
  triggerHapticFeedback,
} from '@/hooks/useGestureNavigation';

export interface GestureProviderProps {
  children: React.ReactNode;
}

export function GestureProvider({ children }: GestureProviderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const triggerHaptic = useCallback((type: HapticType = 'light') => {
    triggerHapticFeedback(type);
  }, []);

  const contextValue = useMemo(
    () => ({
      isMenuOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      isDragging,
      setIsDragging,
      triggerHaptic,
    }),
    [isMenuOpen, openMenu, closeMenu, toggleMenu, isDragging, triggerHaptic]
  );

  return (
    <View style={styles.root}>
      <GestureNavigationContext.Provider value={contextValue}>
        {children}
      </GestureNavigationContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
