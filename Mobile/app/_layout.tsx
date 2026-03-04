import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { LoadingSpinner } from '@/components/ui/loading-spinner';



function AuthGuard() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === 'login' || segments[0] === 'register';
    const inUserArea = segments[0] === '(user)';
    const inAdminArea = segments[0] === '(admin)';

    if (!isAuthenticated) {
      if (!inAuth) router.replace('/login');
    } else if (isAdmin) {
      if (!inAdminArea) router.replace('/(admin)/dashboard');
    } else {
      if (!inUserArea) router.replace('/(user)/(tabs)/create');
    }
  }, [isAuthenticated, isLoading, isAdmin, segments]);

  return null;
}

function RootLayoutInner() {
  const colorScheme = useColorScheme();
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner message="Loading Posterly..." />;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthGuard />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(user)" />
        <Stack.Screen name="(admin)" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutInner />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
