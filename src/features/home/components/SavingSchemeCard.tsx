/**
 * AGS Thangamaligai — Component: SavingSchemeCard
 *
 * Premium card representing a savings scheme.
 * Implements the design from the screenshot:
 * - Full-bleed background image with dark overlay.
 * - Content aligned to the bottom-left.
 * - Large bold uppercase title.
 * - "EXPLORE MORE →" call-to-action link.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '../../../constants';
import { useTheme } from '../../../hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import type { SavingSchemeProduct } from '../types/home.types';

interface SavingSchemeCardProps {
  scheme: SavingSchemeProduct;
  onPress: (scheme: SavingSchemeProduct) => void;
  width?: number;
}

export const SavingSchemeCard = memo<SavingSchemeCardProps>(({ scheme, onPress, width = 290 }) => {
  const { isDark } = useTheme();
  const { t } = useTranslation();
  
  const bg = scheme.backgroundColor || '#3D1A0A';
  const overlay = scheme.overlayColor || 'rgba(0,0,0,0.40)';

  return (
    <TouchableOpacity 
      style={[styles.cardContainer, { backgroundColor: bg, width }]}
      onPress={() => onPress(scheme)}
      activeOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`Explore ${scheme.name}`}
    >
      {/* Background Image */}
      {scheme.imageUri && (
        <Image 
          source={{ uri: scheme.imageUri }} 
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {/* Dark overlay to ensure readability */}
      <View style={[styles.slideOverlay, { backgroundColor: overlay }]} />

      {/* Decorative background circle for premium depth */}
      <View style={styles.decorCircle} />

      {/* ── Content Container ── */}
      <View style={styles.contentContainer}>
        {/* Scheme Name */}
        <Text style={styles.schemeName} numberOfLines={2}>
          {scheme.name}
        </Text>
        
        {/* Explore More link */}
        <Text style={styles.exploreMore}>
          {t('exploreMore')}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

SavingSchemeCard.displayName = 'SavingSchemeCard';

const styles = StyleSheet.create({
  cardContainer: {
    height: 180,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  slideOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  decorCircle: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    bottom: -40,
    right: -30,
  },
  contentContainer: {
    flex: 1,
    padding: Spacing[5],
    justifyContent: 'flex-end', // Aligns the text to the bottom left
  },
  schemeName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg + 2, // Large bold title
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    lineHeight: 24,
  },
  exploreMore: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    marginTop: Spacing[2],
    letterSpacing: 1.2,
    opacity: 0.95,
  },
});
