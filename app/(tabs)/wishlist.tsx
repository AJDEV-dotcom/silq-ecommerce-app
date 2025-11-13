import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image'; // Using expo-image

// Define Product interface
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  brand: string;
}

import { doc, getDoc, collection, where, query, getDocs, documentId } from 'firebase/firestore';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { db } from '../../firebase/firebaseConfig';
import { useWishlist } from '../../context/WishlistContext';

// WishlistItemCard component (Unchanged)
const WishlistItemCard = ({ product, onRemove }: { product: Product; onRemove: (id: string) => void }) => {
  const router = useRouter();
  const goToProduct = () => router.push(`/product/${product.id}`);

  return (
    <TouchableOpacity style={styles.cardContainer} onPress={goToProduct} activeOpacity={0.8}>
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.cardImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />
      <View style={styles.cardDetails}>
        <Text style={styles.cardBrand}>{product.brand}</Text>
        <Text style={styles.cardName} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.cardPrice}>₹{product.price}</Text>
      </View>
      <TouchableOpacity style={styles.removeButton} onPress={() => onRemove(product.id)}>
        <Ionicons name="trash-outline" size={SIZES.icon * 0.9} color={COLORS.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};


export default function WishlistScreen() {
  const { wishlistItems, removeFromWishlist, loading: wishlistLoading } = useWishlist();
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  
  // --- REFACTORED: Simplified loading and error states ---
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // This effect syncs our component's loading state with the context's loading state
  useEffect(() => {
    setIsLoading(wishlistLoading);
  }, [wishlistLoading]);

  // This effect fetches product details based on the context's item list
  useEffect(() => {
    const fetchWishlistProducts = async () => {
      // If the context is still loading, wait for it to finish
      if (wishlistLoading) {
        return;
      }

      // If context is done and the list is empty, we're done loading.
      if (!wishlistItems || wishlistItems.length === 0) {
        setWishlistProducts([]);
        setIsLoading(false);
        return;
      }

      // If we are here, context is done AND we have items.
      // Set loading to true while we fetch product details.
      setIsLoading(true);
      setError(null);
      
      try {
        const productsRef = collection(db, 'products');
        const q = query(productsRef, where(documentId(), 'in', wishlistItems.slice(0, 30)));

        const querySnapshot = await getDocs(q);
        const fetchedProducts: Product[] = [];
        querySnapshot.forEach((doc) => {
          fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
        });

        setWishlistProducts(fetchedProducts);
        // This is the key: even if items were fetched, the *resulting*
        // list of valid products might be empty.
        
      } catch (err) {
        console.error("Error fetching wishlist products:", err);
        setError("Failed to load wishlist items.");
      } finally {
        // We are done loading, whether we succeeded or failed.
        setIsLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [wishlistItems, wishlistLoading]); // This effect runs when the context state changes

  const handleRemove = (productId: string) => {
    removeFromWishlist(productId);
  };

  // --- NEW RENDER LOGIC ---

  // 1. Check Loading State
  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.infoText}>Loading Wishlist...</Text>
      </SafeAreaView>
    );
  }

  // 2. Check Error State
  if (error) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={SIZES.icon * 2} color={COLORS.primary} />
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  // 3. Check Empty State (THE FIX)
  // We check the *final* list (wishlistProducts), not the source (wishlistItems).
  // This handles the "stale data" problem.
  if (wishlistProducts.length === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="heart-outline" size={SIZES.icon * 3} color={COLORS.textMuted} />
        <Text style={styles.title}>Your Wishlist is Empty</Text>
        <Text style={styles.infoText}>Add items from product pages to see them here.</Text>
        <TouchableOpacity
          style={styles.shoppingButton}
          onPress={() => router.push('/')}
        >
          <Text style={styles.shoppingButtonText}>Start Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // 4. Display Wishlist Items
  // If we're here, isLoading is false, error is null, AND wishlistProducts.length > 0
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.mainTitle}>My Wishlist</Text>
      <FlatList
        data={wishlistProducts}
        renderItem={({ item }) => (
          <WishlistItemCard product={item} onRemove={handleRemove} />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContentContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// (All styles remain the same)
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
  mainTitle: {
    fontSize: SIZES.font.h1,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    paddingHorizontal: SIZES.padding,
    paddingTop: SIZES.padding,
    paddingBottom: SIZES.margin,
    textAlign: 'center',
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
      lineHeight: 20,
      maxWidth: '80%'
  },
  errorText: {
      fontFamily: FONTS.semiBold,
      color: COLORS.primary,
      marginTop: SIZES.margin,
      textAlign: 'center',
  },
  listContentContainer: {
    paddingHorizontal: SIZES.margin,
    paddingBottom: 100,
  },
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
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardLight,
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
    width: 80,
    height: 100,
    borderRadius: SIZES.radius / 2,
    marginRight: SIZES.margin,
    backgroundColor: COLORS.cardMedium,
  },
  cardDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  cardBrand: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.small,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  cardName: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardPrice: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.body,
    color: COLORS.accentSoft,
  },
  removeButton: {
    padding: SIZES.padding / 2,
    marginLeft: SIZES.margin / 2,
  },
});