/**
 * AGS Thangamaligai — Component: AppKeyboardAvoidingView
 *
 * Wrapper/Alias for KeyboardAvoidingContainer to preserve backwards compatibility.
 */

import React from 'react';
import { KeyboardAvoidingContainer, KeyboardAvoidingContainerProps } from '../common/KeyboardAvoidingContainer';

export type AppKeyboardAvoidingViewProps = KeyboardAvoidingContainerProps;

export function AppKeyboardAvoidingView(props: AppKeyboardAvoidingViewProps) {
  return <KeyboardAvoidingContainer {...props} />;
}

export default AppKeyboardAvoidingView;
