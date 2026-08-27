/**
 * AGS Thangamaligai — Component: CalendarPicker
 *
 * A premium, highly interactive custom calendar/date picker modal.
 * Built with pure React Native components for maximum consistency, customizability, and stability.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  FlatList,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing, Shadows } from '../../constants';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';

const { width } = Dimensions.get('window');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

interface CalendarPickerProps {
  visible: boolean;
  value: string; // Format YYYY-MM-DD
  onClose: () => void;
  onChange: (date: string) => void;
  title?: string;
  minYear?: number;
  maxYear?: number;
  disableFutureDates?: boolean;
}

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
  visible,
  value,
  onClose,
  onChange,
  title = 'Select Date',
  minYear = 1930,
  maxYear = new Date().getFullYear() + 10,
  disableFutureDates = false,
}) => {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors, isDark);

  // Parse initial date
  const initialDate = useMemo(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const parts = value.split('-');
      return {
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10) - 1,
        day: parseInt(parts[2], 10),
      };
    }
    const today = new Date();
    return {
      year: today.getFullYear(),
      month: today.getMonth(),
      day: today.getDate(),
    };
  }, [value]);

  const [currentMonth, setCurrentMonth] = useState(initialDate.month);
  const [currentYear, setCurrentYear] = useState(initialDate.year);
  const [selectedDate, setSelectedDate] = useState<{ year: number; month: number; day: number } | null>(null);

  // View state: 'calendar' | 'year' | 'month'
  const [viewMode, setViewMode] = useState<'calendar' | 'year' | 'month'>('calendar');

  // Reset internal states on open
  useEffect(() => {
    if (visible) {
      const todayYear = new Date().getFullYear();
      let yearToSet = initialDate.year;
      if (disableFutureDates && yearToSet > todayYear) {
        yearToSet = todayYear;
      }
      setCurrentMonth(initialDate.month);
      setCurrentYear(yearToSet);
      if (value) {
        setSelectedDate(initialDate);
      } else {
        setSelectedDate(null);
      }
      setViewMode('calendar');
    }
  }, [visible, value, initialDate, disableFutureDates]);

  // Compute days grid
  const daysGrid = useMemo(() => {
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

    const grid = [];
    // Pad empty cells before the first day of the month
    for (let i = 0; i < firstDayIndex; i++) {
      grid.push(null);
    }
    // Add all day numbers
    for (let day = 1; day <= totalDays; day++) {
      grid.push(day);
    }
    return grid;
  }, [currentMonth, currentYear]);

  // Year list options
  const yearsList = useMemo(() => {
    const list = [];
    const absoluteMaxYear = disableFutureDates ? new Date().getFullYear() : maxYear;
    for (let y = absoluteMaxYear; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, [minYear, maxYear, disableFutureDates]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const isNextMonthFuture = useMemo(() => {
    if (!disableFutureDates) return false;
    const today = new Date();
    if (currentYear > today.getFullYear()) return true;
    if (currentYear === today.getFullYear() && currentMonth >= today.getMonth()) return true;
    return false;
  }, [currentYear, currentMonth, disableFutureDates]);

  const handleDaySelect = (day: number) => {
    setSelectedDate({ year: currentYear, month: currentMonth, day });
  };

  const handleConfirm = () => {
    if (selectedDate) {
      const yStr = selectedDate.year.toString();
      const mStr = (selectedDate.month + 1).toString().padStart(2, '0');
      const dStr = selectedDate.day.toString().padStart(2, '0');
      onChange(`${yStr}-${mStr}-${dStr}`);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      hardwareAccelerated
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.modalCard}>
              {/* Header Title */}
              <View style={styles.header}>
                <Text style={styles.titleText}>{title}</Text>
                <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <MaterialCommunityIcons name="close" size={22} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>

              {/* Navigation Header */}
              <View style={styles.navHeader}>
                <TouchableOpacity
                  onPress={handlePrevMonth}
                  disabled={viewMode !== 'calendar'}
                  style={viewMode !== 'calendar' && styles.disabledNavBtn}
                >
                  <MaterialCommunityIcons name="chevron-left" size={24} color={colors.text.primary} />
                </TouchableOpacity>

                <View style={styles.navTitleRow}>
                  <TouchableOpacity onPress={() => setViewMode(viewMode === 'month' ? 'calendar' : 'month')}>
                    <Text style={[styles.navTitleText, viewMode === 'month' && styles.activeNavTitleText]}>
                      {MONTH_NAMES[currentMonth]}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setViewMode(viewMode === 'year' ? 'calendar' : 'year')}>
                    <Text style={[styles.navTitleText, viewMode === 'year' && styles.activeNavTitleText]}>
                      {currentYear}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={handleNextMonth}
                  disabled={viewMode !== 'calendar' || isNextMonthFuture}
                  style={(viewMode !== 'calendar' || isNextMonthFuture) && styles.disabledNavBtn}
                >
                  <MaterialCommunityIcons name="chevron-right" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>

              {/* Mode Views */}
              <View style={styles.contentArea}>
                {viewMode === 'calendar' && (
                  <View>
                    {/* Weekdays Row */}
                    <View style={styles.weekdaysRow}>
                      {WEEKDAYS.map((day, idx) => (
                        <Text key={idx} style={styles.weekdayText}>
                          {day}
                        </Text>
                      ))}
                    </View>

                    {/* Days Grid */}
                    <FlatList
                      data={daysGrid}
                      keyExtractor={(_, index) => index.toString()}
                      numColumns={7}
                      scrollEnabled={false}
                      renderItem={({ item }) => {
                        if (item === null) {
                          return <View style={styles.dayCellEmpty} />;
                        }

                        const isSelected =
                          selectedDate?.year === currentYear &&
                          selectedDate?.month === currentMonth &&
                          selectedDate?.day === item;

                        const isToday =
                          new Date().getFullYear() === currentYear &&
                          new Date().getMonth() === currentMonth &&
                          new Date().getDate() === item;

                        const isFuture = (() => {
                          if (!disableFutureDates) return false;
                          const cellDate = new Date(currentYear, currentMonth, item);
                          const today = new Date();
                          today.setHours(23, 59, 59, 999);
                          return cellDate > today;
                        })();

                        return (
                          <TouchableOpacity
                            onPress={() => handleDaySelect(item)}
                            disabled={isFuture}
                            style={[
                              styles.dayCell,
                              isSelected && styles.dayCellSelected,
                              !isSelected && isToday && styles.dayCellToday,
                              isFuture && styles.dayCellDisabled,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dayText,
                                isSelected && styles.dayTextSelected,
                                !isSelected && isToday && styles.dayTextToday,
                                isFuture && styles.dayTextDisabled,
                              ]}
                            >
                              {item}
                            </Text>
                          </TouchableOpacity>
                        );
                      }}
                    />
                  </View>
                )}

                {viewMode === 'month' && (
                  <FlatList
                    data={MONTH_NAMES}
                    keyExtractor={(_, index) => index.toString()}
                    numColumns={3}
                    renderItem={({ item, index }) => {
                      const isCurrent = currentMonth === index;
                      const isFutureMonth = disableFutureDates && currentYear === new Date().getFullYear() && index > new Date().getMonth();
                      return (
                        <TouchableOpacity
                          style={[
                            styles.monthSelectorBtn, 
                            isCurrent && styles.activeSelectorBtn,
                            isFutureMonth && styles.disabledSelectorBtn
                          ]}
                          disabled={isFutureMonth}
                          onPress={() => {
                            setCurrentMonth(index);
                            setViewMode('calendar');
                          }}
                        >
                          <Text style={[
                            styles.selectorBtnText, 
                            isCurrent && styles.activeSelectorBtnText,
                            isFutureMonth && styles.disabledSelectorBtnText
                          ]}>
                            {item.slice(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />
                )}

                {viewMode === 'year' && (
                  <FlatList
                    data={yearsList}
                    keyExtractor={(item) => item.toString()}
                    numColumns={4}
                    contentContainerStyle={{ paddingBottom: Spacing[4] }}
                    renderItem={({ item }) => {
                      const isCurrent = currentYear === item;
                      return (
                        <TouchableOpacity
                          style={[styles.yearSelectorBtn, isCurrent && styles.activeSelectorBtn]}
                          onPress={() => {
                            setCurrentYear(item);
                            setViewMode('calendar');
                          }}
                        >
                          <Text style={[styles.selectorBtnText, isCurrent && styles.activeSelectorBtnText]}>
                            {item}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />
                )}
              </View>

              {/* Actions Footer */}
              <View style={styles.footer}>
                <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
                  <Text style={styles.cancelBtnText}>{t('calendarCancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleConfirm}
                  disabled={!selectedDate}
                  style={[styles.selectBtn, !selectedDate && styles.disabledSelectBtn]}
                >
                  <Text style={styles.selectBtnText}>{t('calendarConfirm')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const getStyles = (colors: any, isDark: boolean) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.background.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: Spacing[5],
    },
    modalCard: {
      backgroundColor: colors.background.elevated,
      borderRadius: Radius.xl,
      width: '100%',
      maxWidth: 360,
      padding: Spacing[4],
      ...Shadows.lg,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.border.muted,
      paddingBottom: Spacing[3],
      marginBottom: Spacing[3],
    },
    titleText: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
    },
    navHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing[4],
    },
    navTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing[3],
    },
    navTitleText: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semiBold,
      color: colors.text.primary,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
      paddingHorizontal: Spacing[3],
      paddingVertical: Spacing[1.5],
      borderRadius: Radius.md,
    },
    activeNavTitleText: {
      color: colors.brand.primary,
      backgroundColor: isDark ? 'rgba(212, 175, 55, 0.15)' : 'rgba(212, 175, 55, 0.08)',
    },
    disabledNavBtn: {
      opacity: 0.2,
    },
    contentArea: {
      height: 285,
    },
    weekdaysRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: Spacing[2],
    },
    weekdayText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.xs,
      color: colors.text.muted,
      width: (width - 120) / 7,
      textAlign: 'center',
    },
    dayCell: {
      width: (width - 120) / 7,
      height: (width - 120) / 7,
      maxHeight: 38,
      maxWidth: 38,
      justifyContent: 'center',
      alignItems: 'center',
      margin: 1.5,
      borderRadius: Radius.full,
    },
    dayCellEmpty: {
      width: (width - 120) / 7,
      height: (width - 120) / 7,
      maxHeight: 38,
      maxWidth: 38,
      margin: 1.5,
    },
    dayCellSelected: {
      backgroundColor: colors.brand.primary,
    },
    dayCellToday: {
      borderWidth: 1,
      borderColor: colors.brand.primary,
    },
    dayText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.sm,
      color: colors.text.primary,
    },
    dayTextSelected: {
      color: colors.text.onBrand,
      fontFamily: FontFamily.bold,
      fontWeight: FontWeight.bold,
    },
    dayTextToday: {
      color: colors.brand.primary,
      fontFamily: FontFamily.semiBold,
    },
    monthSelectorBtn: {
      flex: 1,
      minWidth: 80,
      margin: Spacing[1.5],
      paddingVertical: Spacing[3],
      borderRadius: Radius.md,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
      alignItems: 'center',
    },
    yearSelectorBtn: {
      flex: 1,
      minWidth: 60,
      margin: Spacing[1],
      paddingVertical: Spacing[2.5],
      borderRadius: Radius.md,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
      alignItems: 'center',
    },
    activeSelectorBtn: {
      backgroundColor: colors.brand.primary,
    },
    selectorBtnText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
    },
    activeSelectorBtnText: {
      color: colors.text.onBrand,
      fontFamily: FontFamily.bold,
      fontWeight: FontWeight.bold,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: Spacing[3],
      marginTop: Spacing[4],
      borderTopWidth: 1,
      borderTopColor: colors.border.muted,
      paddingTop: Spacing[3],
    },
    cancelBtn: {
      paddingHorizontal: Spacing[4],
      paddingVertical: Spacing[2],
    },
    cancelBtnText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
    },
    selectBtn: {
      backgroundColor: colors.brand.primary,
      paddingHorizontal: Spacing[4],
      paddingVertical: Spacing[2],
      borderRadius: Radius.md,
    },
    disabledSelectBtn: {
      backgroundColor: colors.background.disabled,
      opacity: 0.5,
    },
    selectBtnText: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      color: colors.text.onBrand,
    },
    dayCellDisabled: {
      opacity: 0.25,
    },
    dayTextDisabled: {
      color: colors.text.muted,
      textDecorationLine: 'line-through',
    },
    disabledSelectorBtn: {
      opacity: 0.25,
    },
    disabledSelectorBtnText: {
      color: colors.text.muted,
      textDecorationLine: 'line-through',
    },
  });

export default CalendarPicker;
