import { Image } from 'expo-image'; // --- FIX: Using expo-image for performance ---
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { collection, endAt, getDocs, orderBy, query, startAt } from 'firebase/firestore';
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
import SearchBar from '../components/common/SearchBar';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { db } from '../firebase/firebaseConfig';

// Re-use the Product interface
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  brand: string;
}

// Reusable Product Card (can be moved to a shared component later)
const ProductCard = ({ item }: { item: Product }) => {
  const router = useRouter();
  return (
    <TouchableOpacity 
      style={styles.productCard} 
      onPress={() => router.push(`/product/${item.id}`)}
    >
      {/* --- FIX: Using expo-image --- */}
      <Image 
        source={{ uri: item.imageUrl }} 
        style={styles.productImage} 
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />
      <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.productPrice}>₹{item.price}</Text>
    </TouchableOpacity>
  );
};


export default function SearchScreen() {
  const router = useRouter();
  const { q: initialQuery } = useLocalSearchParams<{ q: string }>();
  
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (!searchQuery) {
      setLoading(false);
      setProducts([]);
      return;
    }

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      
      const searchTerm = searchQuery.toLowerCase();
      console.log(`Searching for products matching: ${searchTerm}`);
      
      try {
        const productsRef = collection(db, 'products');
        
        const q = query(
          productsRef,
          orderBy('name_lowercase'),
          startAt(searchTerm),
          endAt(searchTerm + '\uf8ff')
        );
        
        const querySnapshot = await getDocs(q);
        const fetchedProducts: Product[] = [];
        querySnapshot.forEach((doc) => {
          fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
        });
        
        setProducts(fetchedProducts);
        console.log(`Found ${fetchedProducts.length} matching products`);
        
      } catch (err: any) {
        console.error("Error searching products:", err);
        if (err.code === 'failed-precondition') {
          setError(`Search requires a new index on 'name_lowercase'. Please create it in Firebase (link in terminal)`);
          console.error(err.message);
        } else {
          setError("Failed to search products.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery]);

  const handleSearchSubmit = (newQuery: string) => {
     setSearchQuery(newQuery);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- FIX: Updated Stack.Screen for theme --- */}
      <Stack.Screen 
        options={{ 
          title: 'Search Results',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: {
            fontFamily: FONTS.semiBold,
          },
          headerShadowVisible: false,
          headerBackVisible: false,
        }} 
      />
      
      {/* --- FIX: Wrapped SearchBar in a View for padding --- */}
      <View style={styles.searchBarContainer}>
        <SearchBar 
          onSearchSubmit={handleSearchSubmit}
          // --- FIX: Removed 'defaultValue' prop ---
        />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.infoText}>No products found matching "{searchQuery}".</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={({ item }) => <ProductCard item={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContentContainer}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  // --- FIX: Added style for search bar wrapper ---
  searchBarContainer: {
    paddingHorizontal: SIZES.padding,
    paddingTop: SIZES.margin,
    paddingBottom: SIZES.margin / 2, // Add some space below the bar
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  infoText: {
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: SIZES.font.body,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    fontSize: SIZES.font.body,
    textAlign: 'center',
  },
  listContentContainer: {
    padding: SIZES.margin,
  },
  productCard: {
    width: '48%',
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    padding: SIZES.padding / 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginHorizontal: '1%',
  },
  productImage: {
    width: '100%',
    height: 150,
    borderRadius: SIZES.radius - 4,
    marginBottom: 8,
    backgroundColor: COLORS.cardMedium,
  },
  productName: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  productPrice: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.accentSoft,
  },
});