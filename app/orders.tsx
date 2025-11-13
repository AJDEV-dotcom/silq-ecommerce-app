import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter, useFocusEffect, useNavigation } from 'expo-router';
import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { MotiView } from 'moti'; // --- 1. Import MotiView ---
import { COLORS, FONTS, SHADOWS, SIZES } from '../constants/theme';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { CartItem } from '../context/CartContext';

// Define the Order interface
interface Order {
  id: string;
  userId: string;
  totalPrice: number;
  itemCount: number;
  status: string;
  createdAt: Timestamp;
  items: CartItem[];
}

// --- Reusable Order Card Component (Styled Up) ---
const OrderCard = ({ order, index }: { order: Order; index: number }) => {
  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return 'Date not available';
    return timestamp.toDate().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // --- 2. Added MotiView for animation ---
  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 300, delay: index * 50 }}
      style={styles.cardContainer}
    >
      <View style={styles.cardHeader}>
        {/* --- 3. Added Icon to Header --- */}
        <View style={styles.headerLeft}>
          <Ionicons name="receipt-outline" size={SIZES.icon * 0.9} color={COLORS.textMuted} />
          <Text style={styles.orderIdText}>Order #{order.id.substring(0, 6)}...</Text>
        </View>
        <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          {/* --- 4. Added Status Badge --- */}
          <View style={[styles.statusBadge, getStatusStyle(order.status)]}>
            <Text style={styles.statusBadgeText}>{order.status}</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Items:</Text>
          <Text style={styles.detailValue}>{order.itemCount}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total:</Text>
          {/* --- 5. Styled up Total Price --- */}
          <Text style={styles.totalPrice}>₹{order.totalPrice.toFixed(2)}</Text>
        </View>
      </View>
    </MotiView>
  );
};

// Helper function to return style for status badge
const getStatusStyle = (status: string) => {
  if (status.toLowerCase() === 'pending') {
    return styles.statusPending;
  }
  if (status.toLowerCase() === 'shipped') {
    return styles.statusShipped;
  }
  if (status.toLowerCase() === 'delivered') {
    return styles.statusDelivered;
  }
  return styles.statusDefault;
};


// --- Main Order History Screen ---
export default function OrderHistoryScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const router = useRouter(); // --- 6. Added router for empty state button ---
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'My Orders', // Simplified title
      headerTitleAlign: 'center',
      headerStyle: { backgroundColor: COLORS.background },
      headerTintColor: COLORS.textPrimary,
      headerTitleStyle: { fontFamily: FONTS.semiBold },
      headerBackTitleVisible: false,
      headerShadowVisible: false, // Cleaner look
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const fetchOrders = async () => {
        if (!user) {
          setError("You must be logged in to view orders.");
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);
        console.log(`Fetching orders for user: ${user.uid}`);
        try {
          const ordersRef = collection(db, 'orders');
          const q = query(
            ordersRef, 
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );

          const querySnapshot = await getDocs(q);
          const fetchedOrders: Order[] = [];
          querySnapshot.forEach((doc) => {
            fetchedOrders.push({ id: doc.id, ...doc.data() } as Order);
          });

          setOrders(fetchedOrders);
          console.log(`Fetched ${fetchedOrders.length} orders`);

        } catch (err: any) {
          console.error("Error fetching orders:", err);
          if (err.code === 'failed-precondition') {
            setError(`Query requires an index. Please create it in the Firebase console. The link is in your terminal logs.`);
          } else {
            setError("Failed to load order history.");
          }
        } finally {
          setLoading(false);
        }
      };

      fetchOrders();
    }, [user])
  );

  // --- Render Logic ---

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.infoText}>Loading Orders...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={SIZES.icon * 2} color={COLORS.primary} />
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="receipt-outline" size={SIZES.icon * 3} color={COLORS.textMuted} />
        <Text style={styles.title}>No Orders Found</Text>
        <Text style={styles.infoText}>You haven't placed any orders yet.</Text>
        {/* --- 7. Added shopping button to empty state --- */}
        <TouchableOpacity
          style={styles.shoppingButton}
          onPress={() => router.push('/')} // Navigate to home
        >
          <Text style={styles.shoppingButtonText}>Start Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={orders}
        renderItem={({ item, index }) => <OrderCard order={item} index={index} />} // --- 8. Pass index ---
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContentContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// --- Updated Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.padding * 2,
  },
  title: {
    fontSize: SIZES.font.h2,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    marginTop: SIZES.margin,
    textAlign: 'center',
  },
  infoText: {
    fontFamily: FONTS.regular,
    color: COLORS.textSecondary,
    marginTop: SIZES.margin / 2,
    textAlign: 'center',
    maxWidth: '80%',
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    marginTop: SIZES.margin,
    textAlign: 'center',
    paddingHorizontal: SIZES.padding,
  },
  listContentContainer: {
    padding: SIZES.margin,
  },
  // --- New Empty State Button Style ---
  shoppingButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.padding * 0.75,
    paddingHorizontal: SIZES.padding * 2,
    borderRadius: SIZES.radius,
    marginTop: SIZES.margin * 2,
    ...SHADOWS.medium,
  },
  shoppingButtonText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.white,
    fontSize: SIZES.font.body,
  },
  // --- Updated Order Card Styles ---
  cardContainer: {
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    ...SHADOWS.small,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden', // Ensures rounded corners apply to children
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // Align items vertically
    padding: SIZES.padding * 0.75,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cardMedium, // Slight highlight for header
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderIdText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.textPrimary,
    fontSize: SIZES.font.body,
    marginLeft: SIZES.margin / 2, // Space between icon and text
  },
  orderDate: {
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: SIZES.font.small,
  },
  cardBody: {
    padding: SIZES.padding * 0.75,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // Center badge with label
    marginBottom: SIZES.margin / 1.5, // Increased spacing
  },
  detailLabel: {
    fontFamily: FONTS.regular,
    color: COLORS.textSecondary,
    fontSize: SIZES.font.body,
  },
  detailValue: {
    fontFamily: FONTS.semiBold,
    color: COLORS.textPrimary,
    fontSize: SIZES.font.body,
  },
  totalPrice: {
    fontFamily: FONTS.bold,
    color: COLORS.accentSoft,
    fontSize: SIZES.font.h3, // Made total price larger
  },
  // --- New Status Badge Styles ---
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: SIZES.radius / 2,
  },
  statusBadgeText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.small,
    color: COLORS.white,
  },
  statusPending: {
    backgroundColor: 'rgba(244, 162, 97, 0.2)', // Orange-ish
    borderColor: '#E76F51',
    borderWidth: 1,
  },
  statusShipped: {
    backgroundColor: 'rgba(58, 134, 255, 0.2)', // Blue-ish
    borderColor: '#3A86FF',
    borderWidth: 1,
  },
  statusDelivered: {
    backgroundColor: 'rgba(88, 190, 112, 0.2)', // Green-ish
    borderColor: '#58BE70',
    borderWidth: 1,
  },
  statusDefault: {
    backgroundColor: COLORS.border,
  },
});