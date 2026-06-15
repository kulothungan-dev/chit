/**
 * AGS Thangamaligai — Component: TabSelector
 *
 * Horizontal tab selector containing buttons for switching tabs (e.g. Active / Completed).
 * Optimized for touch response and visual premium finish.
 */

import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '../../constants';
import { useTheme } from '@/hooks/useTheme';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
}

export interface TabSelectorProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onTabChange: (key: T) => void;
  style?: ViewStyle;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const TabSelector = memo(<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  style,
}: TabSelectorProps<T>) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background.elevated,
          borderColor: colors.border.default,
          borderWidth: 1,
        },
        style,
      ]}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        const inactiveColor = isDark ? colors.text.muted : colors.brand.primary;

        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            activeOpacity={0.85}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={[
              styles.tabButton,
              isActive && styles.activeTabButton,
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                isActive ? styles.activeTabLabel : { color: inactiveColor },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}) as <T extends string = string>(props: TabSelectorProps<T>) => React.ReactElement;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.background.elevated,
    borderRadius: Radius.lg,
    padding: 4,
    width: '100%',
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing[2.5],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  activeTabButton: {
    backgroundColor: Colors.brand.primary,
  },
  tabLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    fontWeight: FontWeight.semiBold,
    letterSpacing: 0.2,
  },
  activeTabLabel: {
    color: Colors.neutral.white,
  },
  inactiveTabLabel: {
    color: Colors.text.muted,
  },
});

export default TabSelector;
