import { EmilysCandy_400Regular } from '@expo-google-fonts/emilys-candy';
import {
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { SplashScreen as ExpoSplashScreen, Stack, useRouter, useSegments } from 'expo-router';
import * as SystemUI from 'expo-system-ui'; // ✅ Import SystemUI
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '../constants/theme';

import { AuthProvider, useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';

// Prevent the splash screen from auto-hiding
ExpoSplashScreen.preventAutoHideAsync();

function LayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Wait for auth to initialize

    const inAuthGroup = segments[0] === '(auth)';
    
    // If we are on the splash screen, let it handle navigation.
    const inSplash = segments[0] === 'splash';
    if (inSplash) return;

    if (!user && !inAuthGroup && !inSplash) {
      // User is signed out and not on auth or splash, redirect to login
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // User is signed in but on auth screens, redirect to home
      router.replace('/(tabs)/home');
    }
  }, [user, isLoading, segments]);

  // Just return the Stack (no loader)
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="splash" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(admin)" />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      <Stack.Screen
        name="checkout"
        options={{
          presentation: 'modal',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="orders"
        options={{
          presentation: 'modal',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="search"
        options={{
          presentation: 'modal',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="product/[id]"
        options={{
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="category/[name]"
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: { fontFamily: FONTS.semiBold },
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
    'EmilysCandy-Regular': EmilysCandy_400Regular,
  });

  // ✅ --- FIX FOR WHITE FLASH ---
  // Force the native background color to match your app's background
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(COLORS.background);
  }, []);
  // ✅ --- END FIX ---

  useEffect(() => {
    if (fontsLoaded || fontError) {
      ExpoSplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (fontError) {
    console.error("Font loading error:", fontError);
    return null;
  }

  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <LayoutNav />
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

// You can keep this style in case you need it later,
// but it's not currently used by LayoutNav.
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});