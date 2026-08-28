/**
 * AGS Thangamaligai — Screen: Notifications List View
 *
 * Route: /(app)/notifications
 *
 * Full Notification List Page featuring:
 *  - Filter tabs: All, Unread, Schemes, Payments, Security
 *  - "Mark all as read" batch action
 *  - Type-specific status icons & color coding for all 5 dynamic events
 *  - Unread dot indicator
 *  - Tap card → marks as read & deep links to relevant screen
 *  - Swipe / delete item button
 *  - Clean empty state
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader } from '@/components/ui/AppHeader';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { KeyboardAvoidingContainer } from '@/components/common/KeyboardAvoidingContainer';
import { useNotificationStore } from '@/stores/notificationStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { NotificationType, Notification } from '@/types/notification.types';

type FilterTab = 'ALL' | 'UNREAD' | 'SCHEMES' | 'PAYMENTS' | 'SECURITY';

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationStore((s) => s.deleteNotification);
  const unreadCount = useNotificationStore((s) => s.unreadCount());

  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  // ── Filtered List ────────────────────────────────────────────────────────────

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeFilter === 'UNREAD') return !item.isRead;
      if (activeFilter === 'SCHEMES') {
        return (
          item.type === NotificationType.SCHEME_JOIN ||
          item.type === NotificationType.SCHEME_MATURED ||
          item.type === NotificationType.SCHEME_OVERDUE
        );
      }
      if (activeFilter === 'PAYMENTS') {
        return (
          item.type === NotificationType.PAYMENT_SUCCESS ||
          item.type === NotificationType.PAYMENT_FAILED ||
          item.type === NotificationType.PAYMENT_DUE
        );
      }
      if (activeFilter === 'SECURITY') {
        return item.type === NotificationType.PIN_UPDATED || item.type === NotificationType.SYSTEM;
      }
      return true;
    });
  }, [notifications, activeFilter]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  // ── Event Icon & Color Config ─────────────────────────────────────────────────

  const getEventVisuals = (type: NotificationType) => {
    switch (type) {
      case NotificationType.SCHEME_JOIN:
        return {
          icon: 'crown-outline',
          bg: 'rgba(200, 155, 60, 0.15)',
          color: '#C89B3C',
        };
      case NotificationType.SCHEME_MATURED:
        return {
          icon: 'trophy-outline',
          bg: 'rgba(200, 155, 60, 0.2)',
          color: '#D97706',
        };
      case NotificationType.PAYMENT_SUCCESS:
        return {
          icon: 'check-circle-outline',
          bg: 'rgba(22, 163, 74, 0.15)',
          color: '#16A34A',
        };
      case NotificationType.PAYMENT_FAILED:
        return {
          icon: 'alert-circle-outline',
          bg: 'rgba(220, 38, 38, 0.15)',
          color: '#DC2626',
        };
      case NotificationType.PIN_UPDATED:
        return {
          icon: 'shield-key-outline',
          bg: 'rgba(79, 70, 229, 0.15)',
          color: '#4F46E5',
        };
      default:
        return {
          icon: 'bell-outline',
          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : '#F3F4F6',
          color: colors.text.secondary,
        };
    }
  };

  const formatTimeAgo = (isoDate: string) => {
    const time = new Date(isoDate).getTime();
    const diff = Math.floor((Date.now() - time) / 1000); // seconds

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 172800) return 'Yesterday';
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleCardPress = (item: Notification) => {
    markAsRead(item.id);
    if (item.actionRoute) {
      try {
        router.push(item.actionRoute as never);
      } catch (err) {
        console.warn('[Notifications] Deep link failed:', err);
      }
    }
  };

  // ── Filter Chips Bar ─────────────────────────────────────────────────────────

  const renderFilterChips = () => {
    const filters: { key: FilterTab; label: string }[] = [
      { key: 'ALL', label: 'All' },
      { key: 'UNREAD', label: `Unread (${unreadCount})` },
      { key: 'SCHEMES', label: 'Schemes' },
      { key: 'PAYMENTS', label: 'Payments' },
      { key: 'SECURITY', label: 'Security' },
    ];

    return (
      <View style={styles.chipsContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.chipsScroll}
          renderItem={({ item }) => {
            const isActive = activeFilter === item.key;
            return (
              <TouchableOpacity
                style={[
                  styles.chip,
                  { backgroundColor: colors.background.card, borderColor: colors.border.default },
                  isActive && { backgroundColor: Colors.gold.gold, borderColor: Colors.gold.gold },
                ]}
                onPress={() => setActiveFilter(item.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: colors.text.secondary },
                    isActive && styles.chipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    );
  };

  // ── Item Renderer ────────────────────────────────────────────────────────────

  const renderItem = ({ item }: { item: Notification }) => {
    const visuals = getEventVisuals(item.type);

    return (
      <TouchableOpacity
        onPress={() => handleCardPress(item)}
        activeOpacity={0.85}
        style={styles.cardWrapper}
      >
        <Card
          style={StyleSheet.flatten([
            styles.notifCard,
            !item.isRead && {
              backgroundColor: isDark ? 'rgba(200, 155, 60, 0.08)' : '#FFFDF5',
              borderColor: isDark ? 'rgba(200, 155, 60, 0.3)' : '#FDE68A',
            },
          ])}
        >
          <View style={styles.cardHeaderRow}>
            {/* Visual Icon */}
            <View style={[styles.iconBox, { backgroundColor: visuals.bg }]}>
              <MaterialCommunityIcons name={visuals.icon as any} size={22} color={visuals.color} />
            </View>

            {/* Content Text */}
            <View style={styles.textContent}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: colors.text.primary }]}>
                  {item.title}
                </Text>
                {!item.isRead && <View style={styles.unreadDot} />}
              </View>
              <Text style={[styles.body, { color: colors.text.secondary }]}>
                {item.body}
              </Text>
              <Text style={[styles.timeAgo, { color: colors.text.muted }]}>
                {formatTimeAgo(item.createdAt)}
              </Text>
            </View>

            {/* Delete button */}
            <TouchableOpacity
              onPress={() => deleteNotification(item.id)}
              style={styles.deleteBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialCommunityIcons name="close" size={18} color={colors.text.muted} />
            </TouchableOpacity>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.brand.primary} />

      <AppHeader
        title="Notifications"
        variant="brand"
        showBack
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingContainer style={styles.flex}>
        {/* Top Control Bar */}
        <View style={styles.topControlRow}>
          <Text style={[styles.counterText, { color: colors.text.secondary }]}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </Text>

          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead} activeOpacity={0.7}>
              <Text style={styles.markAllText}>Mark all as read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Chips */}
        {renderFilterChips()}

        {/* Notification List */}
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold.gold}
              colors={[Colors.gold.gold]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="bell-off-outline"
              title="No Notifications"
              description={
                activeFilter === 'UNREAD'
                  ? 'You have no unread notifications.'
                  : 'You have no notifications matching this category.'
              }
            />
          }
        />
      </KeyboardAvoidingContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[1],
  },
  counterText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs + 1,
  },
  markAllText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs + 1,
    color: Colors.gold.gold,
  },

  // ── Filter Chips ──
  chipsContainer: {
    marginVertical: Spacing[2],
  },
  chipsScroll: {
    paddingHorizontal: Spacing[4],
    gap: Spacing[2],
  },
  chip: {
    paddingHorizontal: Spacing[3] + 2,
    paddingVertical: Spacing[1] + 2,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
  },

  // ── List & Cards ──
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[8],
    gap: Spacing[3],
  },
  cardWrapper: {
    marginBottom: 2,
  },
  notifCard: {
    padding: Spacing[3] + 2,
    borderRadius: Radius.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing[3],
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm + 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gold.gold,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs + 1,
    marginTop: 2,
    lineHeight: 18,
  },
  timeAgo: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs - 1,
    marginTop: 6,
  },
  deleteBtn: {
    padding: 2,
  },
});
