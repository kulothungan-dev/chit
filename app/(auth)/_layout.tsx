/**
 * AGS Thangamaligai — Layout: Auth Group
 *
 * Route group: /(auth)
 * Screens: login, mpin-login, signup, forgot-mpin
 */

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    />
  );
}
