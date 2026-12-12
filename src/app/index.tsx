import { Redirect } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';

export default function Index() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);

  if (isAuthenticated && hasOnboarded) {
    return <Redirect href="/(tabs)" />;
  }
  return <Redirect href="/welcome" />;
}
