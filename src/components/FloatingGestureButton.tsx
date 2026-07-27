/**
 * AGS Thangamaligai — Component: Floating Gesture Button (FAB)
 *
 * Draggable, edge-snapping floating navigation button built with
 * React Native Gesture Handler & Reanimated.
 */

import React, { useCallback, useEffect } from 'react';
import { StyleSheet, Dimensions, View, Keyboard, KeyboardEvent, Platform } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';

import { GESTURE_CONFIG } from '@/constants/gestureConfig';
import { useGestureNavigation, triggerHapticFeedback } from '@/hooks/useGestureNavigation';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BUTTON_SIZE = GESTURE_CONFIG.BUTTON_SIZE;
const PADDING = GESTURE_CONFIG.EDGE_PADDING;

export function FloatingGestureButton() {
  const insets = useSafeAreaInsets();
  const { isMenuOpen, toggleMenu, setIsDragging } = useGestureNavigation();

  // Screen Boundaries
  const minX = PADDING;
  const maxX = SCREEN_WIDTH - BUTTON_SIZE - PADDING;
  const minY = insets.top + PADDING;
  const defaultMaxY = SCREEN_HEIGHT - insets.bottom - BUTTON_SIZE - PADDING;

  // Initial Coordinates (Bottom Right)
  const initialX = maxX;
  const initialY = defaultMaxY - GESTURE_CONFIG.INITIAL_BOTTOM;

  // Shared Values for UI Thread performance (60 FPS)
  const translateX = useSharedValue(initialX);
  const translateY = useSharedValue(initialY);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const isDraggingSV = useSharedValue(false);

  // Keyboard avoidance shared values
  const keyboardHeight = useSharedValue(0);
  const isKeyboardVisible = useSharedValue(false);

  // Keyboard Event Listeners for smooth positioning on auth & input screens
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onKeyboardShow = (e: KeyboardEvent) => {
      const height = e.endCoordinates.height;
      keyboardHeight.value = height;
      isKeyboardVisible.value = true;

      // Position button slightly above the open keyboard
      const activeMaxY = SCREEN_HEIGHT - height - BUTTON_SIZE - PADDING - 12;

      if (translateY.value > activeMaxY) {
        translateY.value = withSpring(Math.max(minY, activeMaxY), GESTURE_CONFIG.SPRING_CONFIG);
      }
    };

    const onKeyboardHide = () => {
      isKeyboardVisible.value = false;
      keyboardHeight.value = 0;

      // Restore position smoothly within standard screen bounds
      const restoredY = Math.min(defaultMaxY, Math.max(minY, translateY.value));
      translateY.value = withSpring(restoredY, GESTURE_CONFIG.SPRING_CONFIG);
    };

    const showSub = Keyboard.addListener(showEvent, onKeyboardShow);
    const hideSub = Keyboard.addListener(hideEvent, onKeyboardHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [defaultMaxY, minY]);

  // Helper JS function for Haptics & State
  const onLongPressDetected = useCallback(() => {
    triggerHapticFeedback('medium');
    setIsDragging(true);
  }, [setIsDragging]);

  const onTapDetected = useCallback(() => {
    triggerHapticFeedback('light');
    toggleMenu();
  }, [toggleMenu]);

  const onDragEnd = useCallback(() => {
    setIsDragging(false);
  }, [setIsDragging]);

  // 1. Pan Gesture — Handles dragging & snapping
  const panGesture = Gesture.Pan()
    .manualActivation(true) // Activate manually via longpress or explicit drag movement
    .onTouchesMove((event, state) => {
      if (isDraggingSV.value) {
        state.activate();
      } else {
        state.fail();
      }
    })
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
      scale.value = withSpring(1.15);
    })
    .onUpdate((event) => {
      let newX = startX.value + event.translationX;
      let newY = startY.value + event.translationY;

      const activeMaxY = isKeyboardVisible.value
        ? SCREEN_HEIGHT - keyboardHeight.value - BUTTON_SIZE - PADDING - 12
        : defaultMaxY;

      // Clamp X & Y within dynamic screen bounds
      newX = Math.max(minX, Math.min(maxX, newX));
      newY = Math.max(minY, Math.min(activeMaxY, newY));

      translateX.value = newX;
      translateY.value = newY;
    })
    .onEnd(() => {
      // Snap to closest edge (Left or Right)
      const snapToX = translateX.value < SCREEN_WIDTH / 2 ? minX : maxX;
      translateX.value = withSpring(snapToX, GESTURE_CONFIG.SPRING_CONFIG);
      translateY.value = withSpring(translateY.value, GESTURE_CONFIG.SPRING_CONFIG);
    })
    .onFinalize(() => {
      scale.value = withSpring(1);
      isDraggingSV.value = false;
      runOnJS(onDragEnd)();
    });

  // 2. Long Press Gesture — Enables drag mode
  const longPressGesture = Gesture.LongPress()
    .minDuration(GESTURE_CONFIG.LONG_PRESS_DURATION)
    .onStart(() => {
      isDraggingSV.value = true;
      scale.value = withSequence(
        withTiming(1.2, { duration: 100 }),
        withSpring(1.1)
      );
      runOnJS(onLongPressDetected)();
    });

  // 3. Single Tap Gesture — Open/Close Menu
  const tapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .onEnd(() => {
      if (!isDraggingSV.value) {
        rotation.value = withTiming(isMenuOpen ? 0 : 45, { duration: 250 });
        runOnJS(onTapDetected)();
      }
    });

  // Composed Gestures: Tap or LongPress+Pan
  const composedGesture = Gesture.Race(
    tapGesture,
    Gesture.Simultaneous(longPressGesture, panGesture)
  );

  // Animated Styles
  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    };
  });

  const animatedIconStyle = useAnimatedStyle(() => {
    const rotateDeg = interpolate(
      isMenuOpen ? 1 : 0,
      [0, 1],
      [0, 135],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ rotate: `${rotateDeg}deg` }],
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[styles.container, animatedButtonStyle]}>
        <LinearGradient
          colors={['#E5C07B', '#C89B3C', '#9B7520']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Animated.View style={animatedIconStyle}>
            <MaterialCommunityIcons
              name={isMenuOpen ? 'close' : 'plus'}
              size={28}
              color="#FFFFFF"
            />
          </Animated.View>
        </LinearGradient>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    zIndex: 99999, // Ensure button floats above all screen views & native overlays
    elevation: 10,
    shadowColor: '#9B7520',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  gradient: {
    width: '100%',
    height: '100%',
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
});

