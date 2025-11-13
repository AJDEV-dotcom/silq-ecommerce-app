import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { CartItem, useCart } from '../../context/CartContext'; // Import CartItem and useCart

// --- Reusable Cart Item Card Component ---
const CartItemCard = ({ item }: { item: CartItem }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const router = useRouter();

  const handleGoToProduct = () => {
    // Navigate to the product's detail page
    router.push(`/product/${item.productId}`);
  };

  const handleIncrease = () => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleDecrease = () => {
    updateQuantity(item.id, item.quantity - 1); // Context handles removal if quantity hits 0
  };

  const handleRemove = () => {
    removeFromCart(item.id);
  };

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity onPress={handleGoToProduct}>
        <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
      </TouchableOpacity>

      <View style={styles.cardDetails}>
        <Text style={styles.cardName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.cardSize}>Size: {item.size}</Text>
        <Text style={styles.cardPrice}>₹{item.price * item.quantity}</Text>
        
        {/* Quantity Selector */}
        <View style={styles.quantityContainer}>
          <TouchableOpacity style={styles.quantityButton} onPress={handleDecrease}>
            <Ionicons name="remove-outline" size={SIZES.icon * 0.8} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.quantityText}>{item.quantity}</Text>
          <TouchableOpacity style={styles.quantityButton} onPress={handleIncrease}>
            <Ionicons name="add-outline" size={SIZES.icon * 0.8} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Remove Button */}
      <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
        <Ionicons name="trash-outline" size={SIZES.icon * 0.9} color={COLORS.textMuted} />
      </TouchableOpacity>
    </View>
  );
};


// --- Main Cart Screen Component ---
export default function CartScreen() {
  const { cartItems, loading, itemCount, totalPrice } = useCart();
  const router = useRouter();

  const handleCheckout = () => {
    // Navigate to the checkout screen
    console.log('Proceeding to checkout with total:', totalPrice);
    router.push('/checkout');
  };

  // --- Render Logic ---

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.infoText}>Loading Cart...</Text>
      </SafeAreaView>
    );
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="cart-outline" size={SIZES.icon * 3} color={COLORS.textMuted} />
        <Text style={styles.title}>Your Cart is Empty</Text>
        <Text style={styles.infoText}>Add items from product pages to see them here.</Text>
        <TouchableOpacity style={styles.shopButton} onPress={() => router.push('/(tabs)/home')}>
            <Text style={styles.shopButtonText}>Start Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.mainTitle}>My Cart ({itemCount})</Text>

      <FlatList
        data={cartItems}
        renderItem={({ item }) => <CartItemCard item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContentContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* --- Total & Checkout Footer --- */}
      <View style={styles.footerContainer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Price</Text>
          <Text style={styles.totalPrice}>₹{totalPrice.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// --- STYLES (Crimson & Nights Theme) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background, // Nights
  },
  centerContainer: { // For loading, empty states
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.padding * 2,
  },
  mainTitle: {
    fontSize: SIZES.font.h1,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary, // White
    paddingHorizontal: SIZES.padding,
    paddingTop: SIZES.padding,
    paddingBottom: SIZES.margin,
    textAlign: 'center',
  },
  title: {
    fontSize: SIZES.font.h2,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary, // White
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
  shopButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.padding * 0.75,
    paddingHorizontal: SIZES.padding * 2,
    borderRadius: SIZES.radius,
    marginTop: SIZES.padding,
    ...SHADOWS.medium,
  },
  shopButtonText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.white,
    fontSize: SIZES.font.body,
  },
  listContentContainer: {
    paddingHorizontal: SIZES.margin,
    paddingBottom: 200, // Make space for the fixed footer
  },
  // Cart Item Card Styles
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardLight, // Dark card
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    ...SHADOWS.small,
    overflow: 'hidden',
    alignItems: 'center',
    padding: SIZES.padding / 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImage: {
    width: 100,
    height: 120,
    resizeMode: 'cover',
    borderRadius: SIZES.radius / 2,
    marginRight: SIZES.margin,
    backgroundColor: COLORS.cardMedium,
  },
  cardDetails: {
    flex: 1,
    justifyContent: 'space-between', // Space out details
    height: 130, // Fill height
    paddingVertical: SIZES.padding / 4,
  },
  cardName: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardSize: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.small,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  cardPrice: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.body,
    color: COLORS.accentSoft,
    marginTop: 'auto', // Push to bottom
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SIZES.margin / 2,
  },
  quantityButton: {
    backgroundColor: COLORS.cardMedium,
    borderRadius: SIZES.radius * 2,
    padding: SIZES.padding / 4,
    ...SHADOWS.small,
  },
  quantityText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginHorizontal: SIZES.margin,
  },
  removeButton: {
    padding: SIZES.padding / 2,
    marginLeft: SIZES.margin / 2,
    position: 'absolute',
    top: SIZES.padding / 4,
    right: SIZES.padding / 4,
  },
  // Footer Styles
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceDark,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SIZES.margin,
    paddingBottom: 80, // Extra padding for safe area
    ...SHADOWS.medium,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.margin,
  },
  totalLabel: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary,
  },
  totalPrice: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h2,
    color: COLORS.textPrimary,
  },
  checkoutButton: {
    backgroundColor: COLORS.primary,
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
  },
});

