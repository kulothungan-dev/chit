/**
 * AGS Thangamaligai — Gesture Navigation Configuration
 */

import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const GESTURE_CONFIG = {
  // Button dimensions
  BUTTON_SIZE: 56,
  BUTTON_MARGIN: 16,
  
  // Default position offset from bottom-right (relative to screen)
  INITIAL_BOTTOM: 100,
  INITIAL_RIGHT: 20,

  // Edge snapping padding from screen borders
  EDGE_PADDING: 16,

  // Animation constants
  SPRING_CONFIG: {
    damping: 18,
    stiffness: 180,
    mass: 0.8,
  },

  // Gesture activation parameters
  LONG_PRESS_DURATION: 250, // ms to enter drag mode
  SWIPE_THRESHOLD: 50,      // min distance in px for edge swipe
  SWIPE_VELOCITY: 300,      // min velocity px/s

  // Edge swipe detection zone width from left/right screen edges
  EDGE_SWIPE_ZONE: 24,

  // Menu items list
  MENU_ACTIONS: [
    {
      id: 'back',
      title: 'Back',
      icon: 'arrow-left',
      route: 'BACK',
      color: '#C89B3C',
    },
    {
      id: 'home',
      title: 'Home',
      icon: 'home',
      route: '/(app)/(tabs)',
      color: '#C89B3C',
    },
    {
      id: 'schemes',
      title: 'Schemes',
      icon: 'calendar-check',
      route: '/(app)/(tabs)/schemes',
      color: '#C89B3C',
    },
    {
      id: 'rates',
      title: 'Rate Chart',
      icon: 'chart-line',
      route: '/(app)/(tabs)/rate-chart',
      color: '#C89B3C',
    },
    {
      id: 'profile',
      title: 'Profile',
      icon: 'account',
      route: '/(app)/(tabs)/profile',
      color: '#C89B3C',
    },
  ],
} as const;

export type GestureActionItem = typeof GESTURE_CONFIG.MENU_ACTIONS[number];
