import { Redirect } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';

/** Root index — redirect dynamically depending on onboarding and authentication state. */
export default function Index() {
  const isOnboardingCompleted = useAuthStore((state) => state.isOnboardingCompleted);
  const token = useAuthStore((state) => state.token);

  if (!isOnboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }
  if (!token) {
    return <Redirect href="/(auth)/get-started" />;
  }
  return <Redirect href="/(app)/(tabs)" />;
}
