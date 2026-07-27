/**
 * AGS Thangamaligai — Screen: Get Started
 *
 * Route: /(auth)/get-started
 *
 * Welcome screen showing Sign In and Sign Up options.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { AuthButton } from '@/components/ui/AuthButton';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const { width: W } = Dimensions.get('window');
const GOLD = '#C89B3C';
const GOLD_DARK = '#9B7520';

export default function GetStartedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);

  React.useEffect(() => {
    setLanguage('English');
  }, [setLanguage]);

  const handleSignIn = () => {
    router.push('/(auth)/login' as Href);
  };

  const handleSignUp = () => {
    router.push('/(auth)/signup' as Href);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      <View style={[styles.inner, { paddingBottom: Math.max(insets.bottom + Spacing[4], Spacing[8]) }]}>
        {/* Brand logo container */}
        <View style={styles.logoWrapper}>
          <View style={[styles.iconBox, { backgroundColor: colors.background.card }]}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.brandTitle, { color: colors.text.primary }]}>AGS</Text>
          <Text style={styles.brandSubtitle}>THANGAMALIGAI</Text>
        </View>

        {/* Welcome Text */}
        <View style={styles.textWrapper}>
          {/* Language Switcher */}
          <View style={styles.langWrapper}>
            <View style={[styles.langContainer, isDark && { backgroundColor: '#262626', borderColor: colors.border.muted }]}>
              <TouchableOpacity
                style={styles.langBtn}
                onPress={() => setLanguage('Tamil')}
                activeOpacity={0.8}
              >
                {language === 'Tamil' ? (
                  <LinearGradient
                    colors={['#E5C07B', '#C99D4B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.activeGradient}
                  >
                    <Text style={styles.activeText}>தமிழ்</Text>
                  </LinearGradient>
                ) : (
                  <Text style={styles.inactiveText}>தமிழ்</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.langBtn}
                onPress={() => setLanguage('English')}
                activeOpacity={0.8}
              >
                {language === 'English' ? (
                  <LinearGradient
                    colors={['#E5C07B', '#C99D4B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.activeGradient}
                  >
                    <Text style={styles.activeText}>EN</Text>
                  </LinearGradient>
                ) : (
                  <Text style={styles.inactiveText}>EN</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.welcomeTitle, { color: colors.text.primary }]}>
            {t('beginSavingsJourney' as any)}
          </Text>
          <Text style={[styles.welcomeSubtitle, { color: colors.text.secondary }]}>
            {t('getStartedSubtitle' as any)}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.btnWrapper}>
          <AuthButton
            label={t('signIn')}
            onPress={handleSignIn}
            backgroundColor={GOLD}
            shadowColor={GOLD_DARK}
            style={styles.actionBtn}
          />
          <TouchableOpacity
            style={styles.outlineBtn}
            onPress={handleSignUp}
            activeOpacity={0.7}
          >
            <Text style={styles.outlineBtnText}>{t('createAccount')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  inner: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[10],
    paddingBottom: Spacing[8],
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: Spacing[4],
  },
  iconBox: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
    shadowColor: '#9B7520',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  brandTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    letterSpacing: 4,
    textAlign: 'center',
  },
  brandSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: '#8E9AA6',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 2,
  },
  textWrapper: {
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
  },
  langWrapper: {
    alignItems: 'center',
    marginBottom: Spacing[5],
    width: '100%',
  },
  langContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F1E6', // Light beige/cream background
    borderRadius: 24,
    padding: 3,
    borderWidth: 1,
    borderColor: '#E6DEC9', // Cream border
  },
  langBtn: {
    width: 84,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    overflow: 'hidden',
  },
  activeGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4A3B18', // Dark brown/bronze text
  },
  inactiveText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8A8276', // Greyish-brown inactive text
  },
  welcomeTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: Spacing[3],
    lineHeight: 28,
  },
  welcomeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#8E9AA6',
    textAlign: 'center',
    lineHeight: 22,
  },
  btnWrapper: {
    width: '100%',
    gap: Spacing[3],
  },
  actionBtn: {
    width: '100%',
  },
  outlineBtn: {
    width: '100%',
    height: 52,
    borderWidth: 1.5,
    borderColor: GOLD,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  outlineBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: GOLD,
    letterSpacing: 0.4,
  },
});
