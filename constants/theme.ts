import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const COLORS = {
  // Core Palette
  crimson: '#D7263D',
  nights: '#02182B',

  // Primary / Background
  primary: '#D7263D',
  background: '#02182B',

  // Layered Surfaces
  cardLight: '#08243D',   // Light card backgrounds (for banners, categories, new arrivals)
  cardMedium: '#132F4C',  // Alternate darker card backgrounds
  surfaceDark: '#01111D', // Deep background areas

  // Accents & Highlights
  accentSoft: '#F45B69',
  border: 'rgba(255,255,255,0.08)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#C9D1D9',
  textMuted: '#9AA4B1',

  // Utility
  white: '#FFFFFF',
  black: '#000000',
  gray: '#A0A0A0',
  lightGray: '#DADCE0',
  darkGray: '#94A1B2',

  // Legacy (for existing code)
  atlasRed: '#D7263D',
  bisque: '#02182B',
};

export const SIZES = {
  padding: 20,
  margin: 16,
  radius: 12,
  font: {
    h1: 28,
    h2: 24,
    h3: 20,
    body: 16,
    small: 12,
  },
  icon: 24,
  // --- ADDED THESE ---
  width,
  height,
  // --- END ADDITION ---
};

export const FONTS = {
  regular: 'Poppins-Regular',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
  logo: 'EmilysCandy-Regular', // <-- ADDED THIS FONT
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
};

