import { Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  // Simple stack for login/signup, no header
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}

