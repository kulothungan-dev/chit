import { Stack } from 'expo-router';
import { SideDrawer } from '@/components/ui';

export default function AppLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <SideDrawer />
    </>
  );
}
