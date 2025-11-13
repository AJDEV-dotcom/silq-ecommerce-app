import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

// --- GRADIENT BLOB COMPONENT ---
interface OrbProps {
  size: number;
  color: string;
  delay: number;
  duration: number;
  startX: number;
  startY: number;
}

const GradientBlob: React.FC<OrbProps> = ({ size, color, delay, duration, startX, startY }) => {
  const translateY = useSharedValue(startY);
  const translateX = useSharedValue(startX);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.5);
  
  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(startY + (Math.random() - 0.5) * 150, {
          duration,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1)
        }), -1, true
      )
    );
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(startX + (Math.random() - 0.5) * 150, {
          duration: duration * 1.2,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1)
        }), -1, true
      )
    );
    scale.value = withDelay(
      delay,
      withRepeat(
        withTiming(1.3, { duration: duration * 0.8, easing: Easing.inOut(Easing.ease) }), -1, true
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0.7, { duration: duration * 0.6, easing: Easing.inOut(Easing.ease) }), -1, true
      )
    );
  }, []);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));
  
  return (
    <Animated.View style={[styles.blobContainer, animatedStyle]}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }} />
    </Animated.View>
  );
};

const AnimatedBackground = () => {
  const blobs = useRef(
    Array.from({ length: 5 }).map((_, i) => ({
      id: i,
      size: 200 + Math.random() * 150,
      color: i % 2 === 0
        ? 'rgba(215, 38, 61, 0.12)'
        : 'rgba(244, 91, 105, 0.08)',
      delay: Math.random() * 2000,
      duration: 12000 + Math.random() * 8000,
      startX: Math.random() * windowWidth,
      startY: Math.random() * windowHeight,
    }))
  ).current;
  
  return (
    <View style={styles.backgroundWrapper}>
      {blobs.map((blob) => (
        <GradientBlob key={blob.id} {...blob} />
      ))}
    </View>
  );
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
    } catch (error) {
      console.error("Error signing out:", error);
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return COLORS.primary;
      case 'user':
        return COLORS.accentSoft;
      default:
        return COLORS.textMuted;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return 'shield-checkmark';
      case 'user':
        return 'person';
      default:
        return 'help-circle';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <AnimatedBackground />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.mainTitle}>My Profile</Text>

        {/* User Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="person-circle-outline" size={SIZES.icon * 3} color={COLORS.primary} />
          <Text style={styles.emailText}>{user.email}</Text>
          
          {/* Enhanced Role Badge */}
          <View style={[styles.roleBadge, { backgroundColor: `${getRoleBadgeColor(user.role)}20`, borderColor: getRoleBadgeColor(user.role) }]}>
            <Ionicons 
              name={getRoleIcon(user.role) as any} 
              size={18} 
              color={getRoleBadgeColor(user.role)} 
            />
            <Text style={[styles.roleText, { color: getRoleBadgeColor(user.role) }]}>
              {user.role.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* My Orders Button */}
        <TouchableOpacity 
          style={styles.menuButton} 
          onPress={() => router.push('/orders' as any)}
        >
          <Ionicons name="receipt-outline" size={SIZES.icon} color={COLORS.textPrimary} />
          <Text style={styles.menuButtonText}>My Orders</Text>
        </TouchableOpacity>

        {/* Admin Panel Link (Conditional) */}
        {user.role === 'admin' && (
          <TouchableOpacity 
            style={styles.adminButton} 
            onPress={() => router.push('/(admin)' as any)}
          >
            <Ionicons name="cog-outline" size={SIZES.icon} color={COLORS.accentSoft} />
            <Text style={styles.adminButtonText}>Admin Dashboard</Text>
          </TouchableOpacity>
        )}
        
        {/* Sign Out Button */}
        <TouchableOpacity 
          style={styles.signOutButton} 
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={SIZES.icon} color={COLORS.white} />
              <Text style={styles.signOutButtonText}>Sign Out</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: windowWidth,
    height: windowHeight,
    overflow: 'hidden',
    zIndex: 0,
  },
  blobContainer: {
    position: 'absolute',
  },
  scrollContent: {
    paddingHorizontal: SIZES.padding,
    zIndex: 1,
  },
  mainTitle: {
    fontSize: SIZES.font.h1,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    padding: SIZES.padding,
    width: '100%',
    textAlign: 'center',
    marginTop: SIZES.margin,
  },
  infoCard: {
    width: '100%',
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    alignItems: 'center',
    marginTop: SIZES.padding,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  emailText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary,
    marginTop: SIZES.margin,
    marginBottom: SIZES.padding,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding * 1.5,
    paddingVertical: SIZES.padding * 0.6,
    borderRadius: SIZES.radius * 4,
    borderWidth: 1.5,
    gap: 8,
  },
  roleText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.small,
    letterSpacing: 1.5,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardLight,
    width: '100%',
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    marginTop: SIZES.padding * 1.5,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  menuButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginLeft: SIZES.margin,
  },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardMedium,
    width: '100%',
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    marginTop: SIZES.margin,
    borderWidth: 1,
    borderColor: COLORS.accentSoft,
    ...SHADOWS.medium,
  },
  adminButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.accentSoft,
    marginLeft: SIZES.margin,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    width: '100%',
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    marginTop: SIZES.margin,
    minHeight: 50,
    ...SHADOWS.medium,
  },
  signOutButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
    marginLeft: SIZES.margin,
  },
});