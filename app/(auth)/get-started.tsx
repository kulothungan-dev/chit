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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { AuthButton } from '@/components/ui/AuthButton';

const { width: W } = Dimensions.get('window');
const GOLD = '#C89B3C';
const GOLD_DARK = '#9B7520';

export default function GetStartedScreen() {
  const router = useRouter();

  const handleSignIn = () => {
    router.push('/(auth)/login' as Href);
  };

  const handleSignUp = () => {
    router.push('/(auth)/signup' as Href);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.inner}>
        {/* Brand logo container */}
        <View style={styles.logoWrapper}>
          <View style={styles.iconBox}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brandTitle}>AGS</Text>
          <Text style={styles.brandSubtitle}>THANGAMALIGAI</Text>
        </View>

        {/* Welcome Text */}
        <View style={styles.textWrapper}>
          <Text style={styles.welcomeTitle}>Begin Your Gold Savings Journey</Text>
          <Text style={styles.welcomeSubtitle}>
            Save systematically, buy gold securely, and watch your wealth grow with our trusted jewellery chit schemes.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.btnWrapper}>
          <AuthButton
            label="Sign in"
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
            <Text style={styles.outlineBtnText}>Create Account</Text>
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
