/**
 * Root Layout — Mounts providers, loads fonts, configures StatusBar.
 */

import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'react-native';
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
import SplashScreenView from '@/components/SplashScreenView';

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

function AuthProtectedRoot() {
  const token = useAuthStore((state) => state.token);
  const isOnboardingCompleted = useAuthStore((state) => state.isOnboardingCompleted);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';
    const isPublicStatic = segments[0] === 'static';
    const isOnboarding = segments[0] === 'onboarding';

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
            router.replace('/(auth)/login');
          }
        } else if (!token && !inAuthGroup && !isPublicStatic) {
          // User is not authenticated and trying to access app screens -> redirect to login
          router.replace('/(auth)/login');
        } else if (token && inAuthGroup) {
          // User is authenticated and trying to access login -> redirect to app dashboard
          router.replace('/(app)/(tabs)');
        }
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [token, isOnboardingCompleted, segments]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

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
    if (fontsLoaded || fontError) {
      // Hide native splash immediately — the custom animated splash takes over
      SplashScreen.hideAsync().catch((e) =>
        console.warn('Splash screen hide error:', e)
      );
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <AuthProtectedRoot />
        {showSplash && (
          <SplashScreenView onFinish={() => setShowSplash(false)} />
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

