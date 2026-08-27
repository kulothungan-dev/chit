/**
 * AGS Thangamaligai — Component: Dropdown
 *
 * Premium modal-driven selector that replaces default platform pickers.
 * Offers smooth bottom-sheet feel on iOS/Android.
 */

import React, { memo, useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
  StyleProp,
  TextInput,
  Keyboard,
  Animated,
  Platform,
  KeyboardEvent,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing, Shadows } from '../../constants';
import { useTheme } from '@/hooks/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface DropdownOption<T extends string = string> {
  label: string;
  value: T;
}

export interface DropdownProps<T extends string = string> {
  label?: string;
  value: T;
  options: DropdownOption<T>[];
  onValueChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  triggerStyle?: StyleProp<ViewStyle>;
  leftIcon?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  required?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Dropdown = memo(<T extends string = string>({
  label,
  value,
  options,
  onValueChange,
  style,
  triggerStyle,
  leftIcon,
  searchable = false,
  searchPlaceholder = 'Search...',
  required = false,
}: DropdownProps<T>) => {
  const [visible, setVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { colors, isDark } = useTheme();

  // Animated bottom offset — lifts sheet above keyboard
  const sheetBottom = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = (e: KeyboardEvent) => {
      Animated.timing(sheetBottom, {
        toValue: e.endCoordinates.height,
        duration: Platform.OS === 'ios' ? (e.duration ?? 250) : 200,
        useNativeDriver: false,
      }).start();
    };

    const onHide = (e: KeyboardEvent) => {
      Animated.timing(sheetBottom, {
        toValue: 0,
        duration: Platform.OS === 'ios' ? (e.duration ?? 200) : 200,
        useNativeDriver: false,
      }).start();
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
      sheetBottom.setValue(0);
    };
  }, [visible, sheetBottom]);

  const selectedOption = options.find((opt) => opt.value === value);
  const styles = getStyles(colors, isDark);

  // Defensive fallback: prevent hardcoded light colors in triggerStyle from breaking Dark Mode
  const resolvedTriggerStyle = [
    styles.trigger,
    triggerStyle,
    isDark && (triggerStyle as any)?.backgroundColor === '#FFFFFF' && { backgroundColor: colors.background.card },
    isDark && (triggerStyle as any)?.backgroundColor === '#fff' && { backgroundColor: colors.background.card },
    isDark && (triggerStyle as any)?.borderColor === '#E5D5C5' && { borderColor: colors.border.default },
  ];

  const handleSelect = useCallback(
    (val: T) => {
      Keyboard.dismiss();
      onValueChange(val);
      setVisible(false);
      setSearchQuery('');
    },
    [onValueChange],
  );

  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    setVisible(false);
    setSearchQuery('');
  }, []);

  const filteredOptions = searchable && searchQuery
    ? options.filter((opt) => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : options;

  return (
    <View style={style}>
      {!!label && (
        <Text style={styles.fieldLabel}>
          {label}
          {required && <Text style={{ color: colors.text.negative }}> *</Text>}
        </Text>
      )}

      {/* Trigger Button */}
      <TouchableOpacity
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
        style={resolvedTriggerStyle}
        accessibilityRole="combobox"
        accessibilityState={{ expanded: visible }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {!!leftIcon && (
            <MaterialCommunityIcons
              name={leftIcon as any}
              size={20}
              color={colors.text.secondary}
              style={{ marginRight: 12 }}
            />
          )}
          <Text
            style={[
              styles.triggerText,
              !selectedOption && { color: colors.text.muted },
            ]}
          >
            {selectedOption?.label ?? 'Select option'}
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.text.secondary} />
      </TouchableOpacity>

      {/* Dropdown Top Modal */}
      <Modal
        visible={visible}
        transparent
        statusBarTranslucent
        hardwareAccelerated
        animationType="fade"
        onRequestClose={handleClose}
      >
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <Animated.View style={styles.modalContent}>
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{label ?? 'Select Option'}</Text>
                  <TouchableOpacity
                    onPress={handleClose}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialCommunityIcons name="close" size={22} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                {/* Search Bar */}
                {searchable && (
                  <View style={styles.searchContainer}>
                    <MaterialCommunityIcons
                      name="magnify"
                      size={18}
                      color={colors.text.muted}
                      style={styles.searchIcon}
                    />
                    <TextInput
                      style={styles.searchInput}
                      placeholder={searchPlaceholder}
                      placeholderTextColor={colors.text.muted}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity
                        onPress={() => setSearchQuery('')}
                        style={styles.clearButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <MaterialCommunityIcons
                          name="close-circle"
                          size={18}
                          color={colors.text.muted}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Options List */}
                <FlatList
                  data={filteredOptions}
                  keyExtractor={(item) => item.value}
                  keyboardShouldPersistTaps="always"
                  renderItem={({ item }) => {
                    const isSelected = item.value === value;
                    return (
                      <TouchableOpacity
                        onPress={() => handleSelect(item.value)}
                        style={[
                          styles.optionItem,
                          isSelected && styles.selectedOptionItem,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            isSelected && styles.selectedOptionText,
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={Colors.brand.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  }}
                  contentContainerStyle={styles.listContent}
                />
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}) as <T extends string = string>(props: DropdownProps<T>) => React.ReactElement;

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  fieldLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.muted,
    marginBottom: Spacing[1.5],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3.5],
    paddingVertical: Spacing[2.5],
    minWidth: 120,
  },
  triggerText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: colors.text.primary,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.background.overlay,
    justifyContent: 'flex-start',
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[12],
  },
  modalContent: {
    backgroundColor: colors.background.elevated,
    borderRadius: Radius.xl,
    paddingTop: Spacing[2],
    paddingBottom: Spacing[5],
    maxHeight: '65%',
    borderWidth: 1,
    borderColor: colors.border.default,
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[5],
    paddingBottom: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.muted,
    marginHorizontal: Spacing[5],
    marginTop: Spacing[3],
    paddingHorizontal: Spacing[3],
    height: 42,
  },
  searchIcon: {
    marginRight: Spacing[2],
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: colors.text.primary,
    padding: 0,
  },
  clearButton: {
    marginLeft: Spacing[2],
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  listContent: {
    paddingVertical: Spacing[2],
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[3.5],
    paddingHorizontal: Spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.muted,
  },
  selectedOptionItem: {
    backgroundColor: isDark ? 'rgba(200, 155, 60, 0.15)' : 'rgba(200, 155, 60, 0.08)',
  },
  optionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: colors.text.primary,
  },
  selectedOptionText: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: colors.brand.primary,
  },
});

export default Dropdown;
