import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/hooks/useAuth';
import { useUserStore } from '@/store/userStore';

export default function RootLayout() {
  useAuth();
  const { profile, isLoading } = useUserStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!profile) {
      if (!inAuth) router.replace('/(auth)/welcome');
    } else if (!profile.onboardingComplete) {
      if (!inOnboarding) router.replace('/(onboarding)/step1-personal');
    } else {
      if (inAuth || inOnboarding) router.replace('/(tabs)/dashboard');
    }
  }, [profile, isLoading]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
