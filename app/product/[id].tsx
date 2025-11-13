import { Ionicons } from '@expo/vector-icons';
// Import useNavigation along with other Expo Router hooks
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { MotiView } from 'moti';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator, // Keep Alert for simple fallbacks if needed
  Dimensions,
  Image,
  Modal, // <-- Import Modal
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Define Product interface (must match what CartContext expects)
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  brand: string;
}

import { doc, getDoc } from 'firebase/firestore';
// --- CORRECTED PATHS ---
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme'; // Path is ../ from app/product/
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { db } from '../../firebase/firebaseConfig';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

// --- Custom Alert Modal Component ---
interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

const CustomAlertModal: React.FC<CustomAlertProps> = ({ visible, title, message, onClose }) => {
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring' }}
          style={styles.modalContainer}
          // Prevent modal from closing when pressing inside it
          onStartShouldSetResponder={() => true} 
        >
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={styles.modalButtonText}>OK</Text>
          </TouchableOpacity>
        </MotiView>
      </Pressable>
    </Modal>
  );
};
// --- End Custom Alert Modal ---


export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { addToWishlist, removeFromWishlist, isWishlisted, wishlistItems } = useWishlist();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isLocallyWishlisted, setIsLocallyWishlisted] = useState(false);

  // --- State for Custom Modal ---
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  // ---

  const SIZES_AVAILABLE = ['S', 'M', 'L', 'XL']; // Dummy sizes

  // --- Fetch Product Data ---
  useEffect(() => {
    const fetchProduct = async () => {
      setProduct(null);
      setError(null);
      setIsLocallyWishlisted(false);
      setLoading(true);

      if (!id) {
        setError('Product ID is missing.');
        setLoading(false);
        return;
      }
      try {
        const productRef = doc(db, 'products', id);
        const docSnap = await getDoc(productRef);

        if (docSnap.exists()) {
          const fetchedProduct = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(fetchedProduct);
          const initialStatus = isWishlisted(fetchedProduct.id);
          setIsLocallyWishlisted(initialStatus);
        } else {
          setError('Product not found.');
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // --- Sync local wishlist state if context changes externally ---
  useEffect(() => {
    if (product) {
        const contextWishlisted = isWishlisted(product.id);
        if (isLocallyWishlisted !== contextWishlisted) {
            setIsLocallyWishlisted(contextWishlisted);
        }
    }
  }, [wishlistItems, product, isWishlisted, isLocallyWishlisted]);

  // --- Set Header Options ---
  useLayoutEffect(() => {
    navigation.setOptions({
        title: loading ? 'Loading...' : (error ? 'Error' : (product?.name || 'Product')),
        headerShown: true,
        headerStyle: { backgroundColor: COLORS.background }, // Dark theme
        headerTintColor: COLORS.textPrimary, // White text
        headerTitleStyle: { fontFamily: FONTS.semiBold, color: COLORS.textPrimary },
        headerBackTitleVisible: false,
    });
  }, [navigation, product, loading, error]);

  // --- Wishlist Toggle Function ---
  const toggleWishlist = () => {
    if (!product) return;
    const nextWishlistedState = !isLocallyWishlisted;
    setIsLocallyWishlisted(nextWishlistedState); // Instant UI update
    if (nextWishlistedState) {
      addToWishlist(product.id);
    } else {
      removeFromWishlist(product.id);
    }
  };

  // --- Add to Cart Function (UPDATED) ---
  const handleAddToCart = () => {
    if (!product) return;

    if (!selectedSize) {
      // Use our custom modal
      setModalTitle('Select Size');
      setModalMessage('Please select a size before adding to cart.');
      setModalVisible(true);
      return;
    }
    
    addToCart(product, selectedSize);
    
    // Use our custom modal for success
    setModalTitle('Added to Cart');
    setModalMessage(`${product.name} (Size: ${selectedSize}) has been added.`);
    setModalVisible(true);
    console.log(`Adding ${product.name} (Size: ${selectedSize}) to cart`);
  };


  // --- Render States ---
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Product data could not be loaded.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // --- Main Product Detail UI ---
  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 500 }}
        >
         <Image source={{ uri: product.imageUrl }} style={styles.productImage} resizeMode="cover"/>
         
         <TouchableOpacity style={styles.wishlistButton} onPress={toggleWishlist}>
           <Ionicons 
             name={isLocallyWishlisted ? 'heart' : 'heart-outline'} 
             size={SIZES.icon * 1.2} 
             color={isLocallyWishlisted ? COLORS.primary : COLORS.textPrimary} 
            />
         </TouchableOpacity>

        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', delay: 200, duration: 500 }}
          style={styles.detailsContainer}
        >
         <Text style={styles.brandText}>{product.brand}</Text>
         <Text style={styles.productName}>{product.name}</Text>
         <Text style={styles.productPrice}>₹{product.price}</Text>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>{product.description}</Text>

          <Text style={styles.sectionTitle}>Size</Text>
          <View style={styles.sizeContainer}>
            {SIZES_AVAILABLE.map((size) => (
              <TouchableOpacity 
                key={size} 
                style={[styles.sizeOption, selectedSize === size && styles.sizeOptionSelected]}
                onPress={() => setSelectedSize(size)}
              >
                <Text style={[styles.sizeText, selectedSize === size && styles.sizeTextSelected]}>{size}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </MotiView>
      </ScrollView>
      
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
           <Ionicons name="cart-outline" size={SIZES.icon} color={COLORS.white} />
           <Text style={styles.addToCartButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>

      {/* Render the Custom Modal */}
      <CustomAlertModal 
        visible={modalVisible}
        title={modalTitle}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}

// --- Styles (Updated for Dark Theme & Modal) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background, // Nights
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
    backgroundColor: COLORS.background,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h3,
    color: COLORS.primary, // Crimson
    textAlign: 'center',
    marginBottom: SIZES.margin,
  },
  backButton: {
     backgroundColor: COLORS.primary, // Crimson
     paddingVertical: SIZES.padding * 0.5,
     paddingHorizontal: SIZES.padding,
     borderRadius: SIZES.radius,
     marginTop: SIZES.margin,
   },
  backButtonText: {
     color: COLORS.white,
     fontFamily: FONTS.semiBold,
   },
  scrollContent: {
    paddingBottom: SIZES.padding * 6, // Make space for bottom bar
  },
  productImage: {
    width: '100%',
    height: windowHeight * 0.55,
    backgroundColor: COLORS.cardMedium, // Dark placeholder
  },
  wishlistButton: {
     position: 'absolute',
     top: SIZES.padding,
     right: SIZES.padding,
     backgroundColor: 'rgba(0, 0, 0, 0.5)', // Darker transparent bg
     padding: SIZES.padding / 2,
     borderRadius: 99,
     zIndex: 10,
   },
  detailsContainer: {
    padding: SIZES.padding,
    marginTop: -SIZES.padding * 2,
    backgroundColor: COLORS.background, // Nights
    borderTopLeftRadius: SIZES.radius * 2,
    borderTopRightRadius: SIZES.radius * 2,
    minHeight: windowHeight * 0.5,
  },
  brandText: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textMuted, // Muted text
    marginBottom: 4,
  },
  productName: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h2,
    color: COLORS.textPrimary, // White text
    marginBottom: 8,
  },
  productPrice: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h1,
    color: COLORS.accentSoft, // Soft accent
    marginBottom: SIZES.margin,
  },
  sectionTitle: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary, // White text
    marginTop: SIZES.margin * 1.5,
    marginBottom: SIZES.margin,
  },
  descriptionText: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary, // Lighter text
    lineHeight: SIZES.font.body * 1.5,
  },
  sizeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SIZES.margin,
  },
  sizeOption: {
    borderWidth: 1,
    borderColor: COLORS.border, // Dark border
    borderRadius: SIZES.radius,
    paddingVertical: SIZES.padding / 2,
    paddingHorizontal: SIZES.padding,
    marginRight: SIZES.margin / 2,
    marginBottom: SIZES.margin / 2,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
    backgroundColor: COLORS.cardLight, // Dark card
  },
  sizeOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  sizeText: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary,
  },
  sizeTextSelected: {
    fontFamily: FONTS.semiBold,
    color: COLORS.white,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SIZES.margin,
    paddingBottom: SIZES.padding,
    backgroundColor: COLORS.surfaceDark, // Dark surface
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addToCartButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary, // Crimson
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  addToCartButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
    marginLeft: SIZES.margin / 2,
  },

  // --- Modal Styles ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Dark overlay
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: COLORS.cardMedium, // Dark card background
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    ...SHADOWS.medium,
  },
  modalTitle: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary, // White text
    marginBottom: SIZES.margin,
  },
  modalMessage: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary, // Lighter text
    marginBottom: SIZES.padding,
    lineHeight: SIZES.font.body * 1.4,
  },
  modalButton: {
    backgroundColor: COLORS.primary, // Crimson
    borderRadius: SIZES.radius,
    paddingVertical: SIZES.padding / 1.5,
    alignItems: 'center',
  },
  modalButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
  },
});

