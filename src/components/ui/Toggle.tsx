/**
 * AGS Thangamaligai — Component: Toggle (Switch)
 *
 * Reusable animated switch/toggle component matching the brand theme.
 * Handles state transitions smoothly with native Animated drivers.
 */

import React, { memo, useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Animated,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../constants';

export interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export const Toggle = memo<ToggleProps>(({
  value,
  onValueChange,
  disabled = false,
  style,
  accessibilityLabel,
}) => {
  const animTranslate = useRef(new Animated.Value(value ? 20 : 2)).current;
  const animColor = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(animTranslate, {
        toValue: value ? 20 : 2,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(animColor, {
        toValue: value ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start();
  }, [value, animTranslate, animColor]);

  const backgroundColor = animColor.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.neutral.gray300, Colors.brand.primary],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={[styles.container, style]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={accessibilityLabel ?? 'Toggle switch'}
    >
      <Animated.View style={[styles.track, { backgroundColor }]}>
        <Animated.View
          style={[
            styles.knob,
            {
              transform: [{ translateX: animTranslate }],
            },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
});

Toggle.displayName = 'Toggle';

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 24,
    justifyContent: 'center',
  },
  track: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.neutral.white,
    shadowColor: Colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 2,
  },
});

export default Toggle;
