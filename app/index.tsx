import { Redirect } from 'expo-router';

/** Root index — redirect straight to the Home tab. */
export default function Index() {
  return <Redirect href="/(app)/(tabs)" />;
}
