/**
 * AGS Thangamaligai — Hook: useAppSafeArea
 *
 * Returns augmented safe-area insets that account for the Android
 * Accessibility Floating Button (and system gesture zones).
 *
 * On Android, the Accessibility Menu / Floating Button lives in the
 * bottom-right corner of the screen, *outside* the normal window insets.
 * Apps like WhatsApp, Instagram, and Google apps handle this by adding
 * extra right & bottom padding to scrollable content and fixed bottom bars.
 *
 * Usage:
 *   const { insets, scrollBottom, actionBarPadding } = useAppSafeArea();
 *
 *   // scrollable container
 *   <ScrollView contentContainerStyle={{ paddingBottom: scrollBottom }} />
 *
 *   // fixed action bar at bottom (e.g. "Next"/"Finish" button row)
 *   <View style={{ paddingBottom: actionBarPadding, paddingRight: actionBarPadding }} />
 */

import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spacing, Layout } from '@/constants';

/**
 * Extra clearance reserved for the Android Floating Accessibility Button.
 * The button is ~48dp in diameter and sits 16dp from the edges, so we
 * add 8dp on top of any existing system inset to keep content clear.
 */
const ANDROID_A11Y_EXTRA = Platform.OS === 'android' ? 8 : 0;

export function useAppSafeArea() {
  const insets = useSafeAreaInsets();

  /**
   * Minimum bottom padding for scrollable containers.
   * Ensures the last item is reachable above the accessibility button.
   */
  const scrollBottom = Math.max(
    insets.bottom + Spacing[6] + ANDROID_A11Y_EXTRA,
    Spacing[12],
  );

  /**
   * Bottom padding for fixed/sticky bottom action bars (e.g. "Finish" bar).
   * Combined with the bar's own internal padding this keeps buttons visible.
   */
  const actionBarBottom = insets.bottom + ANDROID_A11Y_EXTRA;

  /**
   * Extra right padding for fixed action bars.
   * Prevents the accessibility button from sitting over the primary CTA.
   */
  const actionBarRight = insets.right + ANDROID_A11Y_EXTRA;

  /**
   * Bottom padding for scrollable containers inside a screen with the Bottom Tab Bar.
   * Account for tab bar height, a11y offset, and inner padding.
   */
  const tabScrollBottom = Layout.tabBarHeight + insets.bottom + Spacing[4] + ANDROID_A11Y_EXTRA;

  /**
   * Bottom placement offset for Floating Action Buttons (like upscroll) inside tab screens.
   * Places it floating nicely above the absolute tab bar.
   */
  const tabBarOffset = Layout.tabBarHeight + insets.bottom + Spacing[3];

  return {
    /** Raw safe-area insets from the system */
    insets,
    /** paddingBottom for ScrollView contentContainerStyle */
    scrollBottom,
    /** paddingBottom for a fixed bottom action/navigation bar */
    actionBarBottom,
    /** paddingRight for a fixed bottom action bar (accessibility button clearance) */
    actionBarRight,
    /** paddingBottom for scrollables inside a tab screen */
    tabScrollBottom,
    /** FAB bottom offset above bottom tab bar */
    tabBarOffset,
  };
}

export default useAppSafeArea;
