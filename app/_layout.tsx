/**
 * Root Layout — Mounts providers, loads fonts, configures StatusBar.
 */

import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar, Alert, Platform } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import SplashScreenView from '@/components/SplashScreenView';
import Toast from 'react-native-toast-message';
import { toastConfig } from '@/utils/toast';
import { GestureProvider } from '@/providers/GestureProvider';
import { usePushNotifications } from '@/hooks/usePushNotifications';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60, // 1 minute
    },
  },
});

function AuthProtectedRoot({ isVerifyingSession }: { isVerifyingSession: boolean }) {
  const token = useAuthStore((state) => state.token);
  const isOnboardingCompleted = useAuthStore((state) => state.isOnboardingCompleted);
  const segments = useSegments();
  const router = useRouter();

  // Initialize push notification listener & token lifecycle
  usePushNotifications(token);

  useEffect(() => {
    if (isVerifyingSession) return; // Wait until background session/biometrics check is completed

    const inAuthGroup    = segments[0] === '(auth)';
    const isPublicStatic = segments[0] === 'static';
    const isOnboarding   = segments[0] === 'onboarding';
    // Screens inside (auth) that are safe even after a token is present
    // (e.g. account-created shows a success splash before pushing to app)
    const isPostSignupScreen = segments[1] === 'account-created';

    // Delay redirection to next tick to ensure navigation context is fully mounted/ready
    const timer = setTimeout(() => {
      if (!isOnboardingCompleted) {
        if (!isOnboarding) {
          router.replace('/onboarding');
        }
      } else {
        // Onboarding is completed
        if (isOnboarding) {
          if (token) {
            router.replace('/(app)/(tabs)');
          } else {
            router.replace('/(auth)/get-started');
          }
        } else if (!token && !inAuthGroup && !isPublicStatic) {
          // Unauthenticated user trying to access app screens → get-started
          router.replace('/(auth)/get-started');
        } else if (token && inAuthGroup && !isPostSignupScreen) {
          // Authenticated user inside auth group → push to dashboard
          // (except account-created which navigates itself after animation)
          router.replace('/(app)/(tabs)');
        }
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [token, isOnboardingCompleted, segments, isVerifyingSession]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [isVerifying, setIsVerifying] = useState(true);
  const themeMode = useUIStore((state) => state.themeMode);
  const isDark = themeMode === 'dark';

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
  });

  useEffect(() => {
    if (Platform.OS === 'android') {
      try {
        const NavigationBar = require('expo-navigation-bar');
        NavigationBar.setStyle?.(isDark ? 'dark' : 'light');
      } catch {
        // Native module not linked in current binary (e.g. Expo Go)
      }
    }
  }, [isDark]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      // Hide native splash immediately — the custom animated splash takes over
      SplashScreen.hideAsync().catch((e) =>
        console.warn('Splash screen hide error:', e)
      );
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    const checkSessionAndBiometrics = async () => {
      const token = useAuthStore.getState().token;
      const isBiometricEnabled = useAuthStore.getState().isBiometricEnabled;

      if (!token) {
        setIsVerifying(false);
        return;
      }

      // 1. Session verification check with 5-second hard timeout
      const apiCall = new Promise<boolean>((resolve) => {
        // Mock verification API endpoint (e.g. backend auth token check)
        setTimeout(() => {
          if (token === 'stub-token') {
            resolve(true);
          } else {
            resolve(false); // token invalid/expired
          }
        }, 1500); // verify in background
      });

      const timeoutPromise = new Promise<boolean>((_, reject) =>
        setTimeout(() => reject(new Error('Session verification timeout')), 5000)
      );

      let isSessionValid = false;
      try {
        isSessionValid = await Promise.race([apiCall, timeoutPromise]);
      } catch (error) {
        console.warn('Session check timeout or error:', error);
      }

      if (!isSessionValid) {
        useAuthStore.getState().logout();
        setIsVerifying(false);
        return;
      }

      // 2. Biometric check if enabled
      if (isBiometricEnabled) {
        const promptBiometrics = () =>
          new Promise<boolean>((resolve) => {
            Alert.alert(
              'Biometric Login',
              'Confirm fingerprint/FaceID to unlock AGS Thangamaligai.',
              [
                {
                  text: 'Use MPIN',
                  onPress: () => resolve(false),
                  style: 'cancel',
                },
                {
                  text: 'Unlock',
                  onPress: () => resolve(true),
                },
              ],
              { cancelable: false }
            );
          });

        const success = await promptBiometrics();
        if (!success) {
          useAuthStore.getState().logout(); // lock session, require manual login
        }
      }

      setIsVerifying(false);
    };

    checkSessionAndBiometrics();
  }, []);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GestureProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent={true} />
            <AuthProtectedRoot isVerifyingSession={isVerifying} />
            {showSplash && (
              <SplashScreenView onFinish={() => setShowSplash(false)} />
            )}
            <Toast config={toastConfig} />
          </QueryClientProvider>
        </GestureProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

