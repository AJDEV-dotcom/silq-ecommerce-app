import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect } from 'react'; // ✅ Import useEffect
import { TouchableOpacity } from 'react-native';
import * as SystemUI from 'expo-system-ui'; // ✅ Import SystemUI
import { COLORS, FONTS, SIZES } from '../../constants/theme';

export default function AdminStackLayout() {
  const router = useRouter();

  // ✅ --- THIS IS THE FIX YOU REQUESTED ---
  // Re-apply the background color fix when this layout loads.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(COLORS.background);
  }, []);
  // ✅ --- END FIX ---

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.background,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontFamily: FONTS.semiBold,
          fontSize: SIZES.font.h3,
        },
        headerShadowVisible: true,
        headerTitleAlign: 'center',

        // ✅ FIX 1: Set the navigator's content background
        contentStyle: {
          backgroundColor: COLORS.background,
        },

        // ✅ FIX 2: Change animation to 'fade' to hide slide flashes
        animation: 'fade',

        // Default back button
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginLeft: SIZES.padding / 2 }}
          >
            <Ionicons
              name="arrow-back"
              size={SIZES.icon * 1.2}
              color={COLORS.textPrimary}
            />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Admin Dashboard',
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/profile')}
              style={{ marginLeft: SIZES.padding / 2 }}
            >
              <Ionicons
                name="arrow-back"
                size={SIZES.icon * 1.2}
                color={COLORS.textPrimary}
              />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="add-product"
        options={{
          title: 'Add New Product',
        }}
      />
      <Stack.Screen
        name="manage-products"
        options={{
          title: 'Manage Products',
        }}
      />
      <Stack.Screen
        name="edit-product/[id]"
        options={{
          title: 'Edit Product',
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}