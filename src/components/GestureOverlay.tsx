/**
 * AGS Thangamaligai — Component: Gesture Overlay & Quick Navigation Menu
 *
 * Edge swipe detector (Back/Menu gestures) and animated quick navigation sheet.
 */

import React, { useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Dimensions,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useRouter, usePathname, Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { GESTURE_CONFIG } from '@/constants/gestureConfig';
import { useGestureNavigation, triggerHapticFeedback } from '@/hooks/useGestureNavigation';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function GestureOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { isMenuOpen, closeMenu, openMenu } = useGestureNavigation();

  // Edge Swipe Handlers
  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      triggerHapticFeedback('light');
      router.back();
    }
  }, [router]);

  const handleActionPress = useCallback(
    (route: string) => {
      triggerHapticFeedback('selection');
      closeMenu();

      if (route === 'BACK') {
        if (router.canGoBack()) {
          router.back();
        }
      } else {
        router.push(route as Href);
      }
    },
    [closeMenu, router]
  );

  // Edge Pan Gesture (Swipe from left edge to go back)
  const edgePanGesture = Gesture.Pan()
    .onEnd((event) => {
      const { x, translationX, translationY } = event;
      const startX = x - translationX;

      // Left edge swipe right -> Go back
      if (startX <= GESTURE_CONFIG.EDGE_SWIPE_ZONE && translationX > GESTURE_CONFIG.SWIPE_THRESHOLD) {
        runOnJS(handleGoBack)();
      }

      // Swipe up -> Open menu
      if (translationY < -GESTURE_CONFIG.SWIPE_THRESHOLD && Math.abs(translationX) < 50) {
        runOnJS(openMenu)();
      }

      // Swipe down -> Close menu
      if (translationY > GESTURE_CONFIG.SWIPE_THRESHOLD && Math.abs(translationX) < 50) {
        runOnJS(closeMenu)();
      }
    });

  return (
    <View style={styles.fullScreenContainer} pointerEvents="box-none">
      {/* Edge Gesture Detection Area (Transparent overlay on edges) */}
      <GestureDetector gesture={edgePanGesture}>
        <View style={styles.gestureDetectorZone} pointerEvents="box-none" />
      </GestureDetector>

      {/* Floating Menu Backdrop & Bottom Sheet */}
      {isMenuOpen && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={styles.backdrop}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} />

          <Animated.View
            entering={SlideInDown.springify().damping(20).stiffness(200)}
            exiting={SlideOutDown.duration(200)}
            style={[
              styles.sheetContainer,
              { paddingBottom: Math.max(insets.bottom + Spacing[4], Spacing[6]) },
            ]}
          >
            {/* Handle bar */}
            <View style={styles.sheetHandle} />

            {/* Menu Header */}
            <Text style={styles.menuTitle}>Quick Navigation</Text>

            {/* Action Grid */}
            <View style={styles.actionGrid}>
              {GESTURE_CONFIG.MENU_ACTIONS.map((action) => {
                const isActive = pathname === action.route;
                return (
                  <TouchableOpacity
                    key={action.id}
                    style={[styles.actionItem, isActive && styles.activeActionItem]}
                    onPress={() => handleActionPress(action.route)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.iconCircle, isActive && styles.activeIconCircle]}>
                      <MaterialCommunityIcons
                        name={action.icon as any}
                        size={24}
                        color={isActive ? '#FFFFFF' : '#C89B3C'}
                      />
                    </View>
                    <Text style={[styles.actionLabel, isActive && styles.activeActionLabel]}>
                      {action.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}



const styles = StyleSheet.create({
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99990,
  },
  gestureDetectorZone: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    zIndex: 9995,
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[3],
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    marginBottom: Spacing[3],
  },
  menuTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#1F2937',
    marginBottom: Spacing[4],
    letterSpacing: 0.4,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing[4],
    width: '100%',
  },
  actionItem: {
    width: (SCREEN_WIDTH - Spacing[6] * 2 - Spacing[4] * 2) / 3,
    alignItems: 'center',
    paddingVertical: Spacing[3],
    borderRadius: Radius.lg,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  activeActionItem: {
    backgroundColor: 'rgba(200, 155, 60, 0.08)',
    borderColor: '#C89B3C',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(200, 155, 60, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[2],
  },
  activeIconCircle: {
    backgroundColor: '#C89B3C',
  },
  actionLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#4B5563',
    textAlign: 'center',
  },
  activeActionLabel: {
    fontFamily: FontFamily.bold,
    color: '#C89B3C',
  },
});
