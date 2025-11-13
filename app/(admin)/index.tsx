import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();

  return (
  <View style={styles.container}>
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <MotiView
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 600 }}
          style={styles.welcomeSection}
        >
          <Text style={styles.welcomeText}>Welcome, Admin</Text>
          <Text style={styles.subtitleText}>Manage your store efficiently</Text>
        </MotiView>

        {/* Menu Buttons */}
        <View style={styles.menuContainer}>
          <MotiView
            from={{ opacity: 0, translateX: -50 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: 'spring', delay: 200 }}
          >
            <TouchableOpacity 
              style={styles.menuButton} 
              onPress={() => router.push('/(admin)/add-product')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(215, 38, 61, 0.1)' }]}>
                <Ionicons name="add-circle" size={SIZES.icon * 1.5} color={COLORS.primary} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuButtonText}>Add New Product</Text>
                <Text style={styles.menuButtonSubtext}>Create a new product listing</Text>
              </View>
              <Ionicons name="chevron-forward" size={SIZES.icon} color={COLORS.textMuted} />
            </TouchableOpacity>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateX: -50 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: 'spring', delay: 400 }}
          >
            <TouchableOpacity 
              style={styles.menuButton} 
              onPress={() => router.push('/(admin)/manage-products')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(244, 91, 105, 0.1)' }]}>
                <Ionicons name="list" size={SIZES.icon * 1.5} color={COLORS.accentSoft} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuButtonText}>Manage Products</Text>
                <Text style={styles.menuButtonSubtext}>Edit or remove existing products</Text>
              </View>
              <Ionicons name="chevron-forward" size={SIZES.icon} color={COLORS.textMuted} />
            </TouchableOpacity>
          </MotiView>

          {/* Placeholder for future features */}
          <MotiView
            from={{ opacity: 0, translateX: -50 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: 'spring', delay: 600 }}
          >
            <TouchableOpacity 
              style={[styles.menuButton, styles.disabledButton]} 
              disabled
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(128, 128, 128, 0.1)' }]}>
                <Ionicons name="analytics" size={SIZES.icon * 1.5} color={COLORS.textMuted} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={[styles.menuButtonText, styles.disabledText]}>View Analytics</Text>
                <Text style={styles.menuButtonSubtext}>Coming soon</Text>
              </View>
              <Ionicons name="chevron-forward" size={SIZES.icon} color={COLORS.textMuted} />
            </TouchableOpacity>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateX: -50 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: 'spring', delay: 800 }}
          >
            <TouchableOpacity 
              style={[styles.menuButton, styles.disabledButton]} 
              disabled
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(128, 128, 128, 0.1)' }]}>
                <Ionicons name="receipt" size={SIZES.icon * 1.5} color={COLORS.textMuted} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={[styles.menuButtonText, styles.disabledText]}>Manage Orders</Text>
                <Text style={styles.menuButtonSubtext}>Coming soon</Text>
              </View>
              <Ionicons name="chevron-forward" size={SIZES.icon} color={COLORS.textMuted} />
            </TouchableOpacity>
          </MotiView>
        </View>

        {/* Quick Stats Section */}
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', delay: 1000, duration: 600 }}
          style={styles.statsContainer}
        >
          <Text style={styles.statsTitle}>Quick Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="cube" size={SIZES.icon * 1.3} color={COLORS.primary} />
              <Text style={styles.statNumber}>--</Text>
              <Text style={styles.statLabel}>Total Products</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="trending-up" size={SIZES.icon * 1.3} color={COLORS.accentSoft} />
              <Text style={styles.statNumber}>--</Text>
              <Text style={styles.statLabel}>Orders Today</Text>
            </View>
          </View>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SIZES.padding * 2,
  },
  welcomeSection: {
    paddingHorizontal: SIZES.padding * 2,
    paddingVertical: SIZES.padding * 2,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: SIZES.font.h2,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SIZES.margin / 2,
  },
  subtitleText: {
    fontSize: SIZES.font.body,
    fontFamily: FONTS.regular,
    color: COLORS.textSecondary,
  },
  menuContainer: {
    paddingHorizontal: SIZES.padding,
    paddingTop: SIZES.padding,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardLight,
    padding: SIZES.padding * 1.2,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  disabledButton: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.margin,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  menuButtonSubtext: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.small,
    color: COLORS.textSecondary,
  },
  disabledText: {
    color: COLORS.textMuted,
  },
  statsContainer: {
    paddingHorizontal: SIZES.padding * 2,
    paddingTop: SIZES.padding * 2,
  },
  statsTitle: {
    fontSize: SIZES.font.h3,
    fontFamily: FONTS.semiBold,
    color: COLORS.textPrimary,
    marginBottom: SIZES.margin,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SIZES.margin,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardLight,
    padding: SIZES.padding * 1.5,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  statNumber: {
    fontSize: SIZES.font.h2,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    marginTop: SIZES.margin / 2,
    marginBottom: SIZES.margin / 4,
  },
  statLabel: {
    fontSize: SIZES.font.small,
    fontFamily: FONTS.regular,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});