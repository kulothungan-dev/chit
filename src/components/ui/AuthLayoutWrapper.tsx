/**
 * AGS Thangamaligai — Component: AuthLayoutWrapper
 *
 * A reusable layout wrapper for authentication screens that renders
 * a premium teal/gold organic wave header, brand logo, scroll container,
 * and standard app footer (Agaram Solutions + Version).
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { FontFamily, FontSize, FontWeight, Spacing } from '@/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Brand colours — red & white for AGS Jewellers
const BRAND_RED         = '#C8102E';
const BRAND_RED_DARK    = '#A00D24';
const BRAND_GOLD        = '#E3A82C';

interface AuthLayoutWrapperProps {
  children: React.ReactNode;
  showBackButton?: boolean;
  onBackPress?: () => void;
  headerHeight?: number;
}

export function AuthLayoutWrapper({
  children,
  showBackButton = false,
  onBackPress,
  headerHeight = 290,
}: AuthLayoutWrapperProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const svgWidth  = SCREEN_WIDTH;
  const svgHeight = headerHeight;

  /**
   * Two-layer wave:
   *  - bottom layer: slightly lighter teal (depth/shadow)
   *  - top layer   : main teal fills the header rectangle with a smooth
   *                  organic concave base curve
   */
  const bottomWavePath = `
    M 0 0
    L 0 ${svgHeight - 15}
    C ${svgWidth * 0.25} ${svgHeight + 10}
      ${svgWidth * 0.75} ${svgHeight - 25}
      ${svgWidth}        ${svgHeight - 5}
    L ${svgWidth} 0
    Z
  `;

  const mainWavePath = `
    M 0 0
    L 0 ${svgHeight - 25}
    C ${svgWidth * 0.28} ${svgHeight + 5}
      ${svgWidth * 0.72} ${svgHeight - 35}
      ${svgWidth}        ${svgHeight - 15}
    L ${svgWidth} 0
    Z
  `;

  /* Small accent wave — translucent white that flows diagonally */
  const accentPath = `
    M 0 ${svgHeight * 0.45}
    C ${svgWidth * 0.30} ${svgHeight * 0.30}
      ${svgWidth * 0.65} ${svgHeight * 0.55}
      ${svgWidth}        ${svgHeight * 0.35}
    L ${svgWidth} 0
    L 0 0
    Z
  `;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? colors.background.app : '#F5F7F8' },
      ]}
    >
      {/* ── Premium Wave Header ─────────────────────────────────── */}
      <View style={[styles.headerContainer, { height: svgHeight + 20 }]}>
        <Svg
          width={svgWidth}
          height={svgHeight + 20}
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <SvgGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0"   stopColor={BRAND_RED_DARK} stopOpacity="1" />
              <Stop offset="1"   stopColor={BRAND_RED}      stopOpacity="1" />
            </SvgGradient>
          </Defs>

          {/* Bottom shadow wave */}
          <Path d={bottomWavePath} fill="rgba(0,0,0,0.18)" />

          {/* Main red gradient wave */}
          <Path d={mainWavePath} fill="url(#redGrad)" />

          {/* Diagonal light-accent sweep */}
          <Path d={accentPath} fill="rgba(255,255,255,0.07)" />
        </Svg>

        {/* Back Button */}
        {showBackButton && (
          <TouchableOpacity
            style={[styles.backButton, { top: insets.top + Spacing[1] }]}
            onPress={onBackPress}
            activeOpacity={0.7}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
        )}

        {/* Brand Area */}
        <View style={[styles.brandWrapper, { paddingTop: insets.top + Spacing[2] }]}>
          {/* Gold ring around the logo */}
          <View style={styles.logoRing}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../../../assets/icon.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* SINCE badge */}
          <View style={styles.estdBadge}>
            <View style={styles.estdLine} />
            <Text style={styles.estdText}>SINCE  1908</Text>
            <View style={styles.estdLine} />
          </View>

          {/* Brand Name */}
          <Text style={styles.brandTitleTamil}>AGS JEWELLERS</Text>
          <Text style={styles.brandSubtitleTamil}>{t('homeSubtitle')}</Text>

          {/* Gold accent divider */}
          <View style={styles.goldDivider} />
        </View>
      </View>

      {/* ── Main Content Body ───────────────────────────────────── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentBody}>{children}</View>

        {/* ── Footer ──────────────────────────────────────────── */}
        <View style={styles.footerWrapper}>
          <View style={styles.footerDivider} />
          <View style={styles.footerRow}>
            {/* Agaram Solutions logo text with a subtle underline dot */}
            <View style={styles.agaramBadge}>
              <Text style={styles.agaramText}>
                <Text style={styles.agaramA}>A</Text>garam
              </Text>
              <Text style={styles.agaramSolutions}>SOLUTIONS</Text>
            </View>
            <View style={styles.footerSeparator} />
            <Text style={styles.versionText}>Version 3.0.22</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ── Header ────────────────────────────────────────────────────────
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 5,
  },
  backButton: {
    position: 'absolute',
    left: Spacing[4],
    zIndex: 10,
    padding: Spacing[2],
  },
  backArrow: {
    fontSize: 22,
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
  },

  // ── Brand ─────────────────────────────────────────────────────────
  brandWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: BRAND_GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BRAND_GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: Spacing[1],
  },
  logoContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  estdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginTop: Spacing[1],
    marginBottom: 2,
  },
  estdLine: {
    width: 20,
    height: 0.8,
    backgroundColor: BRAND_GOLD,
    opacity: 0.7,
  },
  estdText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs - 3,
    fontWeight: FontWeight.medium,
    color: BRAND_GOLD,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  brandTitleTamil: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl + 10,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 4,
    marginTop: 2,
  },
  brandSubtitleTamil: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: BRAND_GOLD,
    letterSpacing: 5,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  goldDivider: {
    width: '32%',
    height: 1.5,
    backgroundColor: BRAND_GOLD,
    opacity: 0.6,
    marginTop: Spacing[2],
  },

  // ── Scroll / Content ──────────────────────────────────────────────
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing[6],
  },
  contentBody: {
    marginTop: 295,          // Push content below the floating header
    paddingHorizontal: Spacing[5],
    flex: 1,
  },

  // ── Footer ────────────────────────────────────────────────────────
  footerWrapper: {
    alignItems: 'center',
    marginTop: Spacing[6],
    marginBottom: Spacing[4],
    paddingHorizontal: Spacing[5],
  },
  footerDivider: {
    width: '40%',
    height: 1,
    backgroundColor: '#E8E8E8',
    marginBottom: Spacing[3],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[3],
  },
  agaramBadge: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  agaramText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: BRAND_RED,
    letterSpacing: 0.3,
  },
  agaramA: {
    color: BRAND_GOLD,
  },
  agaramSolutions: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs - 3,
    color: '#AAAAAA',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  footerSeparator: {
    width: 1,
    height: 14,
    backgroundColor: '#DDDDDD',
  },
  versionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#999999',
  },
});
