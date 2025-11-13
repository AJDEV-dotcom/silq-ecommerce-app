import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { collection, deleteDoc, doc, getDocs, query } from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage'; // Import storage functions
import { MotiView } from 'moti';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal, // For custom alert
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { db, storage } from '../../firebase/firebaseConfig'; // Import db and storage

// Define Product interface
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  brand: string;
}

// --- Custom Alert Modal Component ---
interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void; // Simple close
  onConfirm: () => void; // Added for confirmation
  showCancel?: boolean;
}
const CustomConfirmModal: React.FC<CustomAlertProps> = ({ visible, title, message, onClose, onConfirm, showCancel = false }) => (
  <Modal transparent={true} animationType="fade" visible={visible}>
    <Pressable style={styles.modalOverlay} onPress={onClose}>
      <MotiView
        from={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring' }}
        style={styles.modalContainer}
        onStartShouldSetResponder={() => true}
      >
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalMessage}>{message}</Text>
        <View style={styles.modalButtonContainer}>
          {showCancel && (
            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.modalButton} onPress={onConfirm}>
            <Text style={styles.modalButtonText}>{showCancel ? 'Delete' : 'OK'}</Text>
          </TouchableOpacity>
        </View>
      </MotiView>
    </Pressable>
  </Modal>
);
// --- End Custom Alert Modal ---


// --- Reusable Product Management Card ---
const ProductManagementCard = ({ item, onDelete }: { item: Product; onDelete: (id: string, imageUrl: string) => void }) => {
  const router = useRouter();
  
  const handleEdit = () => {
    // Navigate to the edit screen
    console.log("Edit:", item.id);
    router.push(`../(admin)/edit-product/${item.id}`);
  };

  const handleDelete = () => {
    onDelete(item.id, item.imageUrl);
  };

  return (
    <View style={styles.cardContainer}>
      <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
      <View style={styles.cardDetails}>
        <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardBrand}>{item.brand}</Text>
        <Text style={styles.cardPrice}>₹{item.price}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.iconButton, styles.editButton]} onPress={handleEdit}>
          {/* --- Changed icon to 'create-outline' --- */}
          <Ionicons name="create-outline" size={SIZES.icon * 0.9} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconButton, styles.deleteButton]} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={SIZES.icon * 0.9} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};


// --- Main Manage Products Screen ---
export default function ManageProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [isConfirmModal, setIsConfirmModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, imageUrl: string } | null>(null);

  const showAlert = (title: string, message: string) => {
    setIsConfirmModal(false);
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  };

  const showDeleteConfirm = (id: string, imageUrl: string) => {
    setItemToDelete({ id, imageUrl });
    setIsConfirmModal(true);
    setModalTitle('Delete Product');
    setModalMessage('Are you sure you want to delete this product? This action cannot be undone.');
    setModalVisible(true);
  };

  // --- Fetch All Products ---
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const productsRef = collection(db, 'products');
      const q = query(productsRef); // Get all products
      const querySnapshot = await getDocs(q);
      const fetchedProducts: Product[] = [];
      querySnapshot.forEach((doc) => {
        fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(fetchedProducts);
      console.log(`Fetched ${fetchedProducts.length} products for admin`);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch products every time the screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [fetchProducts])
  );

  // --- Delete Product Logic ---
  const handleDeleteProduct = async () => {
    if (!itemToDelete) return;

    const { id, imageUrl } = itemToDelete;
    setItemToDelete(null);
    setModalVisible(false);
    setLoading(true); // Show full-screen loader

    try {
      // 1. Delete from Firestore
      console.log(`Deleting Firestore doc: ${id}`);
      await deleteDoc(doc(db, 'products', id));

      // 2. Check if the URL is a real Firebase Storage URL before trying to delete
      if (imageUrl && imageUrl.includes('firebasestorage.googleapis.com')) {
        // It's a real file we uploaded, delete it from Storage
        console.log(`Deleting Storage file: ${imageUrl}`);
        const imageRef = ref(storage, imageUrl); 
        await deleteObject(imageRef);
      } else {
        // It's a placeholder (like placehold.co), just skip storage deletion
        console.log(`Skipping storage deletion for non-firebase URL: ${imageUrl}`);
      }

      // 3. Refresh the list locally
      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
      showAlert('Success', 'Product has been deleted.');

    } catch (error: any) {
      console.error("Error deleting product:", error);
      if (error.code === 'storage/object-not-found') {
        setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
        showAlert('Success', 'Product deleted from database. Image was not found in storage (maybe already deleted).');
      } else {
        showAlert('Error', `Failed to delete product: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Render Logic ---
  if (loading && products.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {loading && <ActivityIndicator style={styles.loadingOverlay} size="large" color={COLORS.primary} />}
      
      <FlatList
        data={products}
        renderItem={({ item }) => <ProductManagementCard item={item} onDelete={showDeleteConfirm} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContentContainer}
        ListEmptyComponent={() => (
          !loading ?
            <View style={styles.centerContainer}>
              <Text style={styles.infoText}>No products found.</Text>
            </View>
          : null
        )}
      />

      <CustomConfirmModal
        visible={modalVisible}
        title={modalTitle}
        message={modalMessage}
        showCancel={isConfirmModal}
        onClose={() => setModalVisible(false)}
        onConfirm={isConfirmModal ? handleDeleteProduct : () => setModalVisible(false)}
      />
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.padding,
    backgroundColor: COLORS.background,
  },
  loadingOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{translateX: -25}, {translateY: -25}],
    zIndex: 99,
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
  },
  listContentContainer: {
    padding: SIZES.margin,
  },
  // Card Styles
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    ...SHADOWS.small,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SIZES.padding / 2,
    alignItems: 'center',
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: SIZES.radius / 2,
    marginRight: SIZES.margin,
    backgroundColor: COLORS.cardMedium,
  },
  cardDetails: {
    flex: 1,
  },
  cardName: {
    fontFamily: FONTS.semiBold,
    color: COLORS.textPrimary,
    fontSize: SIZES.font.body,
    marginBottom: 4,
  },
  cardBrand: {
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: SIZES.font.small,
  },
  cardPrice: {
    fontFamily: FONTS.bold,
    color: COLORS.accentSoft,
    fontSize: SIZES.font.body,
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: SIZES.padding / 2,
    borderRadius: SIZES.radius,
    marginLeft: SIZES.margin / 2,
  },
  editButton: {
    // --- Changed background color to match delete button's translucency (but with accent color) ---
    backgroundColor: 'rgba(57, 192, 237, 0.1)', // Example using COLORS.accentSoft or a similar blue
  },
  deleteButton: {
    backgroundColor: 'rgba(215, 38, 61, 0.1)', // Translucent Crimson
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: COLORS.cardMedium,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    ...SHADOWS.medium,
  },
  modalTitle: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary,
    marginBottom: SIZES.margin,
  },
  modalMessage: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary,
    marginBottom: SIZES.padding,
    lineHeight: SIZES.font.body * 1.4,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    paddingVertical: SIZES.padding / 1.5,
    paddingHorizontal: SIZES.padding,
    alignItems: 'center',
    marginLeft: SIZES.margin,
    minWidth: 80,
  },
  modalButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.textMuted,
  },
  cancelButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textMuted,
  },
});