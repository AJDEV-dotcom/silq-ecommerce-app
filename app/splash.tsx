import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react'; // ✅ Added useState
import { Dimensions, StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { COLORS, FONTS } from '../constants/theme';
import { useAuth } from '../context/AuthContext'; // ✅ Added useAuth

const { width } = Dimensions.get('window');

const SplashScreen: React.FC = () => {
  const router = useRouter();
  const { user, isLoading } = useAuth(); // ✅ Added for navigation
  const [animationDone, setAnimationDone] = useState(false); // ✅ Added for navigation

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.9);
  const glowOpacity = useSharedValue(0);

  // This is your original useEffect for animations
  useEffect(() => {
    // Fade and scale in
    logoOpacity.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.elastic(1)) });
    glowOpacity.value = withTiming(0.6, { duration: 800, easing: Easing.out(Easing.cubic) });

    // Pulse glow
    glowOpacity.value = withTiming(0.3, { duration: 800, easing: Easing.inOut(Easing.cubic) });

    // Fade out near the end
    setTimeout(() => {
      logoOpacity.value = withTiming(0, { duration: 600 });
      logoScale.value = withTiming(1.1, { duration: 600 });
    }, 2200);

    // ✅ NAVIGATION CHANGE
    // This now sets a state variable instead of navigating directly
    const timeout = setTimeout(() => {
      setAnimationDone(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, []); // ⬅️ Empty dependency array, runs once

  // ✅ NEW useEffect for navigation logic ONLY
  useEffect(() => {
    // Wait for both animation to be done AND auth to be loaded
    if (animationDone && !isLoading) {
      const targetRoute = user ? '/(tabs)/home' : '/(auth)/login';
      router.replace(targetRoute);
    }
  }, [animationDone, isLoading, user, router]);


  // This is your original style logic
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  // This is your original JSX
  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.surfaceDark]}
      style={styles.container}
    >
      {/* Soft crimson gradient accent */}
      <LinearGradient
        colors={[COLORS.primary + '55', 'transparent']}
        style={styles.overlay}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Glowing aura */}
      <Animated.View style={[styles.glow, glowStyle]} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <Text style={styles.logoText}>Silq</Text>
      </Animated.View>
    </LinearGradient>
  );
};

// This is your original styles object
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  glow: {
    position: 'absolute',
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: width,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
    filter: 'blur(50px)',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontFamily: FONTS.logo,
    fontSize: 90,
    color: COLORS.textPrimary,
    textShadowColor: COLORS.primary + '80',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 20,
  },
});

export default SplashScreen;