/**
 * AGS Thangamaligai — Screen: About AGS
 *
 * Route: /static/about
 * Displays corporate values, heritage story, branches, and support contacts.
 */

import React, { useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Card } from '@/components/ui';

// ── Theme & Constants ────────────────────────────────────────────────────────
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { FontFamily, FontSize, FontWeight, Spacing, Radius, Colors } from '@/constants';

export default function AboutAGSScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { scrollBottom } = useAppSafeArea();
  const styles = getStyles(colors);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title="About AGS"
        variant="brand"
        showBack
        onBackPress={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Heritage Section */}
        <Card variant="default" style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="history" size={20} color={colors.brand.primary} />
            <Text style={styles.cardTitle}>Our Heritage</Text>
          </View>
          <Text style={styles.bodyText}>
            Founded in 1978, AGS Thangamaligai has been a trusted household name in gold, silver, and diamond jewelry for over four decades. Guided by our founders' vision, we celebrate key milestones in generations of families by crafting jewelry that represents purity, quality, and legacy.
          </Text>
        </Card>

        {/* Core Values */}
        <Card variant="default" style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="star-outline" size={20} color={colors.brand.primary} />
            <Text style={styles.cardTitle}>Core Values</Text>
          </View>
          
          <View style={styles.valueRow}>
            <MaterialCommunityIcons name="shield-check" size={16} color={Colors.gold.gold} />
            <View style={styles.valueTextContainer}>
              <Text style={styles.valueTitle}>100% BIS Hallmarked Purity</Text>
              <Text style={styles.valueDesc}>
                Every gram of gold is rigorously tested and stamped with official BIS hallmarking certification.
              </Text>
            </View>
          </View>

          <View style={styles.valueRow}>
            <MaterialCommunityIcons name="cash-multiple" size={16} color={Colors.gold.gold} />
            <View style={styles.valueTextContainer}>
              <Text style={styles.valueTitle}>Transparent Pricing</Text>
              <Text style={styles.valueDesc}>
                Daily rate updates reflect correct market values with no hidden wastage charges or setup fees.
              </Text>
            </View>
          </View>

          <View style={styles.valueRow}>
            <MaterialCommunityIcons name="hammer-wrench" size={16} color={Colors.gold.gold} />
            <View style={styles.valueTextContainer}>
              <Text style={styles.valueTitle}>Master Craftsmanship</Text>
              <Text style={styles.valueDesc}>
                Artisanal handcrafting combined with modern precision creates unique jewelry pieces.
              </Text>
            </View>
          </View>
        </Card>

        {/* Branches */}
        <Card variant="default" style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="store-outline" size={20} color={colors.brand.primary} />
            <Text style={styles.cardTitle}>Our Showrooms</Text>
          </View>
          <Text style={styles.bodyText}>
            Visit our state-of-the-art showrooms for purchases, exchanges, and scheme redemptions:
          </Text>
          <View style={styles.branchList}>
            <Text style={styles.branchText}>• Chennai (T. Nagar - Flagship Store)</Text>
            <Text style={styles.branchText}>• Madurai (South Masi Street)</Text>
            <Text style={styles.branchText}>• Coimbatore (Cross Cut Road)</Text>
            <Text style={styles.branchText}>• Salem (Car Street)</Text>
            <Text style={styles.branchText}>• Trichy (Chinthamani Area)</Text>
          </View>
        </Card>

        {/* Contact Info */}
        <Card variant="default" style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="phone-outline" size={20} color={colors.brand.primary} />
            <Text style={styles.cardTitle}>Customer Support</Text>
          </View>
          
          <View style={styles.contactRow}>
            <Text style={styles.contactLabel}>Toll Free:</Text>
            <Text style={styles.contactValue}>1800 425 8882</Text>
          </View>

          <View style={styles.contactRow}>
            <Text style={styles.contactLabel}>Email:</Text>
            <Text style={styles.contactValue}>support@agsthangamaligai.com</Text>
          </View>

          <View style={styles.contactRow}>
            <Text style={styles.contactLabel}>Corporate HQ:</Text>
            <Text style={[styles.contactValue, { maxWidth: '65%', textAlign: 'right' }]}>
              No. 12, Gold Palace Building, T. Nagar, Chennai - 600017
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background.app,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: Spacing[4],
      paddingTop: Spacing[5],
      // paddingBottom set dynamically via useAppSafeArea
    },
    card: {
      marginBottom: Spacing[4],
      padding: Spacing[4],
      borderWidth: 1,
      borderColor: colors.border.muted,
      borderRadius: Radius.md,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing[2],
      marginBottom: Spacing[3.5],
    },
    cardTitle: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
    },
    bodyText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.sm,
      color: colors.text.primary,
      lineHeight: 21,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing[2.5],
      marginBottom: Spacing[3],
    },
    valueTextContainer: {
      flex: 1,
    },
    valueTitle: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
      marginBottom: 2,
    },
    valueDesc: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.xs,
      color: colors.text.secondary,
      lineHeight: 16,
    },
    branchList: {
      marginTop: Spacing[2.5],
      gap: Spacing[1.5],
    },
    branchText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
    },
    contactRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: Spacing[2],
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border.muted,
    },
    contactLabel: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
    },
    contactValue: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
    },
  });
