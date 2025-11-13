import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useState, useEffect, useLayoutEffect, useCallback } from 'react';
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
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { db } from '../../firebase/firebaseConfig';
import { MotiView } from 'moti';

// Re-use the Product interface
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  brand: string;
}

// FIXED ProductCard component with proper image container
const ProductCard = ({ product, index }: { product: Product, index: number }) => {
 const router = useRouter();
 const handlePress = () => {
   if (!product.id) return;
   router.push(`/product/${product.id}` as any);
 };
 
 return (
   <TouchableOpacity activeOpacity={0.9} style={styles.productCard} onPress={handlePress}>
     <MotiView
       from={{ opacity: 0, scale: 0.8 }}
       animate={{ opacity: 1, scale: 1 }}
       transition={{ type: 'spring', delay: index * 50 }}
       style={{ width: '100%' }}
     >
       {/* FIXED: Added proper image container */}
       <View style={styles.productImageContainer}>
         <Image 
           source={{ uri: product.imageUrl }} 
           style={styles.productImage} 
           resizeMode="cover"
         />
       </View>
       <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
       <Text style={styles.productPrice}>₹{product.price}</Text>
     </MotiView>
   </TouchableOpacity>
 );
};

export default function CategoryScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { name } = useLocalSearchParams<{ name: string }>();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: name || 'Category',
      headerTitleAlign: 'center',
    });
  }, [navigation, name]);

  useEffect(() => {
    if (!name) return;

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      console.log(`Fetching products for category: ${name}`);
      try {
        const productsRef = collection(db, 'products');
        
        const q = query(
          productsRef,
          where('category', '==', name),
          orderBy('name_lowercase', 'asc')
        );
        
        const querySnapshot = await getDocs(q);
        const fetchedProducts: Product[] = [];
        querySnapshot.forEach((doc) => {
          fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
        });
        
        setProducts(fetchedProducts);
        console.log(`Found ${fetchedProducts.length} products in category ${name}`);
        
      } catch (err: any) {
        console.error("Error fetching category products:", err);
        if (err.code === 'failed-precondition') {
          setError(`Query requires an index. Please create it in Firebase (link in terminal)`);
          console.error(err.message);
        } else {
          setError("Failed to load products.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [name]);

  return (
    <SafeAreaView style={styles.container}>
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
          <Text style={styles.infoText}>No products found in "{name}".</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={({ item, index }) => <ProductCard product={item} index={index} />}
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
    marginHorizontal: '1%',
    overflow: 'hidden',
  },
  // FIXED: Added proper image container
  productImageContainer: {
    width: '100%',
    height: 150,
    borderRadius: SIZES.radius - 4,
    marginBottom: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.cardMedium,
  },
  productImage: {
    width: '100%',
    height: '100%',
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
    textAlign: 'center',
  },
});