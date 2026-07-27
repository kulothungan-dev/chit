import React, { useEffect, useRef } from 'react';
import { StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { Spacing, Radius } from '@/constants';

interface ScrollToTopButtonProps {
  visible: boolean;
  onPress: () => void;
  bottomOffset?: number;
}

export function ScrollToTopButton({ visible, onPress, bottomOffset }: ScrollToTopButtonProps) {
  const { colors } = useTheme();
  const { scrollBottom } = useAppSafeArea();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: visible ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const scale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  // Default bottom positioning uses scrollBottom (from useAppSafeArea)
  const bottom = bottomOffset !== undefined ? bottomOffset : scrollBottom + Spacing[2];

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom,
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: colors.brand.primary,
            shadowColor: colors.brand.primary,
          },
        ]}
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Scroll to top"
      >
        <MaterialCommunityIcons name="chevron-up" size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: Spacing[4],
    zIndex: 99,
  },
  button: {
    width: 46,
    height: 46,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
});
