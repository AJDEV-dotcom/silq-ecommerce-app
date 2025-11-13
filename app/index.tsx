import { Redirect } from 'expo-router';
import React from 'react';

export default function AppIndex() {
  // The splash screen is now the "gatekeeper" and will handle
  // auth logic and navigation.
  return <Redirect href="/splash" />;
}