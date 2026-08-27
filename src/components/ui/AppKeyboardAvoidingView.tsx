/**
 * AGS Thangamaligai — Component: AppKeyboardAvoidingView
 *
 * Global wrapper component for keyboard avoidance on iOS and Android.
 *
 * Rules:
 *  - On iOS: behavior="padding", enabled=true.
 *  - On Android: behavior=undefined, enabled=false.
 *    Android handles soft input window resize natively via windowSoftInputMode ("adjustResize").
 *    Setting behavior on Android causes infinite scroll recalculation loops, layout jumping, and flickering.
 */

import React from 'react';
import { KeyboardAvoidingView, Platform, ViewStyle, StyleProp } from 'react-native';

export interface AppKeyboardAvoidingViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  behavior?: 'padding' | 'height' | 'position';
  keyboardVerticalOffset?: number;
  enabled?: boolean;
  /** Pass 'box-none' for modal bottom-sheets so backdrop taps pass through the empty space. */
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
}

export function AppKeyboardAvoidingView({
  children,
  style,
  behavior = Platform.OS === 'ios' ? 'padding' : undefined,
  keyboardVerticalOffset = 0,
  enabled = Platform.OS === 'ios',
  pointerEvents,
}: AppKeyboardAvoidingViewProps) {
  return (
    <KeyboardAvoidingView
      style={style}
      behavior={behavior}
      enabled={enabled}
      keyboardVerticalOffset={keyboardVerticalOffset}
      pointerEvents={pointerEvents}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

export default AppKeyboardAvoidingView;
