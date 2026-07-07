/**
 * AGS Thangamaligai — Screen: Signup
 *
 * Route: /(auth)/signup
 *
 * New member registration screen. Shows a contact-branch message
 * since AGS accounts are created in-store. Uses same AuthTheme.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'react-native';
import { AuthLayoutWrapper } from '@/components/ui/AuthLayoutWrapper';
import { AuthButton } from '@/components/ui/AuthButton';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';

const BRAND_RED  = AuthTheme.red;
const BRAND_GOLD = AuthTheme.gold;

const SHOWROOMS = [
  { icon: 'map-marker-outline', text: 'Coimbatore — RS Puram Showroom' },
  { icon: 'map-marker-outline', text: 'Coimbatore — Gandhipuram Showroom' },
  { icon: 'map-marker-outline', text: 'Pollachi — Main Road Showroom' },
];

export default function SignupScreen() {
  const router = useRouter();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <AuthLayoutWrapper showBackButton onBackPress={() => router.back()}>

        {/* Header */}
        <View style={styles.welcomeSection}>
          <Text style={styles.title}>New Member</Text>
          <Text style={styles.subtitle}>
            AGS Jewellers accounts are created at our showrooms
          </Text>
        </View>

        <View style={styles.goldDivider} />

        {/* Icon badge */}
        <View style={styles.iconBadge}>
          <MaterialCommunityIcons name="account-tie-outline" size={40} color={BRAND_RED} />
        </View>

        {/* Description */}
        <Text style={styles.description}>
          To become an AGS Jewellers member and start your gold savings scheme,
          please visit any of our showrooms. Our relationship managers will help
          you set up your account with your KYC documents.
        </Text>

        {/* Showroom list */}
        <View style={styles.showroomCard}>
          <Text style={styles.showroomTitle}>Our Showrooms</Text>
          {SHOWROOMS.map((s, i) => (
            <View key={i} style={styles.showroomRow}>
              <MaterialCommunityIcons name={s.icon as any} size={14} color={BRAND_RED} />
              <Text style={styles.showroomText}>{s.text}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <AuthButton
          label="Back to Login"
          onPress={() => router.replace('/(auth)/login')}
          iconName="arrow-left"
          style={styles.button}
        />

        {/* Help line */}
        <View style={styles.helpRow}>
          <MaterialCommunityIcons name="phone-outline" size={14} color="#BBBBBB" />
          <Text style={styles.helpText}>
            Call us: <Text style={styles.helpLink}>1800-XXX-XXXX</Text> (Toll Free)
          </Text>
        </View>
      </AuthLayoutWrapper>
    </>
  );
}

const styles = StyleSheet.create({
  welcomeSection: { marginBottom: Spacing[4], marginTop: Spacing[2] },
  title: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: AuthTheme.headline,
    letterSpacing: -0.5,
    marginBottom: Spacing[1],
  },
  subtitle: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: AuthTheme.subtitle, lineHeight: 18 },
  goldDivider: { height: 2, width: 40, backgroundColor: BRAND_GOLD, borderRadius: 1, marginBottom: Spacing[5], opacity: 0.8 },
  iconBadge: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: '#FFF0F3',
    borderWidth: 2, borderColor: 'rgba(200, 16, 46, 0.15)',
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginBottom: Spacing[5],
  },
  description: {
    fontFamily: FontFamily.regular, fontSize: FontSize.sm,
    color: '#666666', lineHeight: 20, textAlign: 'center',
    marginBottom: Spacing[5],
  },
  showroomCard: {
    borderWidth: 1, borderColor: 'rgba(227, 168, 44, 0.3)',
    backgroundColor: '#FFF8F0', borderRadius: Radius.md,
    padding: Spacing[4], marginBottom: Spacing[5],
  },
  showroomTitle: {
    fontFamily: FontFamily.semiBold, fontSize: FontSize.sm,
    color: '#555555', marginBottom: Spacing[3], letterSpacing: 0.3,
  },
  showroomRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2], marginBottom: Spacing[2] },
  showroomText: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: '#666666' },
  button: { marginBottom: Spacing[4] },
  helpRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing[1.5] },
  helpText: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: '#AAAAAA' },
  helpLink: { fontFamily: FontFamily.semiBold, color: BRAND_RED },
});
