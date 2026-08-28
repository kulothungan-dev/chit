/**
 * AGS Thangamaligai — Component: KeyboardAvoidingContainer
 *
 * Global, standardized wrapper component for keyboard avoidance and scrolling across iOS and Android.
 *
 * Features & Platform Rules:
 *  - iOS: behavior="padding", enabled=true by default.
 *  - Android: behavior=undefined, enabled=false by default.
 *    Android handles soft input window resize natively via windowSoftInputMode ("adjustResize").
 *    Setting padding behavior on Android causes infinite scroll recalculation loops, layout jumping, and flickering.
 *  - Scrollable: When `scrollable={true}`, wraps children inside a ScrollView configured with
 *    `keyboardShouldPersistTaps="handled"` so inputs remain accessible and dismissable.
 */

import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  ViewStyle,
  KeyboardAvoidingViewProps,
  ScrollViewProps,
} from 'react-native';

export interface KeyboardAvoidingContainerProps {
  children: React.ReactNode;
  /** Style for outer KeyboardAvoidingView container */
  style?: StyleProp<ViewStyle>;
  /** Content container style when scrollable is true */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Keyboard avoiding behavior ('padding' | 'height' | 'position'). Defaults to 'padding' on iOS, undefined on Android. */
  behavior?: KeyboardAvoidingViewProps['behavior'];
  /** Distance between top of user screen and React Native view. Defaults to 0. */
  keyboardVerticalOffset?: number;
  /** Whether keyboard avoiding is enabled. Defaults to true on iOS, false on Android. */
  enabled?: boolean;
  /** Whether to wrap children in a ScrollView that scrolls when the keyboard opens. Defaults to false. */
  scrollable?: boolean;
  /** How taps outside inputs are handled when scrollable is true. Defaults to 'handled'. */
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
  /** Whether to show vertical scroll indicator when scrollable is true. Defaults to false. */
  showsVerticalScrollIndicator?: boolean;
  /** Pointer events mode (e.g. 'box-none' for bottom sheet modals). */
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
  /** Optional testID for component testing */
  testID?: string;
}

export function KeyboardAvoidingContainer({
  children,
  style,
  contentContainerStyle,
  behavior = Platform.OS === 'ios' ? 'padding' : undefined,
  keyboardVerticalOffset = 0,
  enabled = Platform.OS === 'ios',
  scrollable = false,
  keyboardShouldPersistTaps = 'handled',
  showsVerticalScrollIndicator = false,
  pointerEvents,
  testID,
}: KeyboardAvoidingContainerProps) {
  return (
    <KeyboardAvoidingView
      style={style}
      behavior={behavior}
      enabled={enabled}
      keyboardVerticalOffset={keyboardVerticalOffset}
      pointerEvents={pointerEvents}
      testID={testID}
    >
      {scrollable ? (
        <ScrollView
          contentContainerStyle={contentContainerStyle}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </KeyboardAvoidingView>
  );
}

export default KeyboardAvoidingContainer;
