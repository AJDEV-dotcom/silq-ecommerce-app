import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore'; // <-- Use updateDoc
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { MotiView } from 'moti';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../../constants/theme';
import { db, storage } from '../../../firebase/firebaseConfig';

// --- Custom Alert Modal Component ---
interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}
const CustomAlertModal: React.FC<CustomAlertProps> = ({ visible, title, message, onClose }) => (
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
        <TouchableOpacity style={styles.modalButton} onPress={onClose}>
          <Text style={styles.modalButtonText}>OK</Text>
        </TouchableOpacity>
      </MotiView>
    </Pressable>
  </Modal>
);
// --- End Custom Alert Modal ---


export default function EditProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // Get product ID from route
  
  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null); // New local image URI
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null); // Existing URL from DB

  // Loading & Modal State
  const [isLoading, setIsLoading] = useState(false); // For overall loading
  const [isUploading, setIsUploading] = useState(false); // For upload/save action
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');

  const showAlert = (title: string, message: string) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  };

  // --- 1. Fetch Existing Product Data ---
  useEffect(() => {
    if (!id) return;
    
    const fetchProduct = async () => {
      setIsLoading(true);
      console.log(`Fetching product to edit: ${id}`);
      try {
        const productRef = doc(db, 'products', id);
        const docSnap = await getDoc(productRef);
        
        if (docSnap.exists()) {
          const product = docSnap.data();
          // Populate the form with existing data
          setName(product.name);
          setDescription(product.description);
          setPrice(product.price.toString()); // Convert number to string for input
          setBrand(product.brand);
          setCategory(product.category);
          setCurrentImageUrl(product.imageUrl); // Save existing image URL
        } else {
          showAlert('Error', 'Product not found.');
          router.back();
        }
      } catch (error: any) {
        console.error("Error fetching product:", error);
        showAlert('Error', `Failed to load product: ${error.message}`);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProduct();
  }, [id]);

  // --- 2. Image Picker Function (Same as Add Product) ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permission Denied', 'Sorry, we need camera roll permissions.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri); // Set NEW local image URI
    }
  };

  // --- 3. Upload Image Helper (Same as Add Product) ---
  const uploadImageAsync = async (uri: string, productId: string): Promise<string> => {
    console.log('Uploading new image...');
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // We can overwrite the old image by using the same path
    const storageRef = ref(storage, `products/${productId}`); 
    
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    console.log('New image uploaded, URL:', downloadURL);
    return downloadURL;
  };

  // --- 4. Main Product Update Function ---
  const handleUpdateProduct = async () => {
    if (!id) return;
    
    // Validate fields
    if (!name || !price || !brand || !category || !description) {
      showAlert('Missing Fields', 'Please fill out all fields.');
      return;
    }
    if (!imageUri && !currentImageUrl) {
        showAlert('Missing Image', 'Please select an image.');
        return;
    }

    setIsUploading(true);

    try {
      let finalImageUrl = currentImageUrl; // Start with the old URL

      // --- 4a. Check if a NEW image was selected ---
      if (imageUri) {
        finalImageUrl = await uploadImageAsync(imageUri, id);
      }

      // --- 4b. Create the update object (THIS IS THE UPDATE) ---
      const updatedProduct = {
        name: name,
        name_lowercase: name.toLowerCase(), // <-- Add/Update lowercase name
        description: description,
        price: parseFloat(price),
        brand: brand,
        category: category,
        imageUrl: finalImageUrl,
      };
      // --- END UPDATE ---

      // 4c. Update the document in Firestore
      const productRef = doc(db, 'products', id);
      await updateDoc(productRef, updatedProduct);

      console.log('Product updated successfully!');
      showAlert('Success', 'Product has been updated.');
      
      setIsUploading(false);
      router.back(); // Go back to the manage products list

    } catch (error: any) {
      setIsUploading(false);
      console.error("Error updating product:", error);
      showAlert('Update Failed', error.message || 'An unknown error occurred.');
    }
  };


  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: `Edit: ${name.substring(0, 15)}...` }} />
      <ScrollView contentContainerStyle={styles.formContainer}>
        
        {/* Image Picker */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {/* Show new local image OR current DB image */}
          {imageUri || currentImageUrl ? (
            <Image 
              source={{ uri: imageUri || currentImageUrl || undefined }} 
              style={styles.imagePreview} 
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={SIZES.icon * 1.5} color={COLORS.textMuted} />
              <Text style={styles.imagePlaceholderText}>Tap to select image</Text>
            </View>
          )}
           <View style={styles.imageOverlay}>
             <Text style={styles.imageOverlayText}>Tap to change image</Text>
           </View>
        </TouchableOpacity>

        {/* Text Inputs */}
        <TextInput
          style={styles.input}
          placeholder="Product Name"
          placeholderTextColor={COLORS.textMuted}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Brand"
          placeholderTextColor={COLORS.textMuted}
          value={brand}
          onChangeText={setBrand}
        />
         <TextInput
          style={styles.input}
          placeholder="Category (e.g., Men, Women)"
          placeholderTextColor={COLORS.textMuted}
          value={category}
          onChangeText={setCategory}
        />
        <TextInput
          style={styles.input}
          placeholder="Price (e.g., 1999)"
          placeholderTextColor={COLORS.textMuted}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
        />
        <TextInput
          style={[styles.input, styles.inputDescription]}
          placeholder="Product Description"
          placeholderTextColor={COLORS.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline={true}
          numberOfLines={4}
        />

        {/* Submit Button */}
        <TouchableOpacity style={styles.button} onPress={handleUpdateProduct} disabled={isUploading}>
          {isUploading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>

      </ScrollView>

      <CustomAlertModal
        visible={modalVisible}
        title={modalTitle}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}

// --- (Styles remain the same) ---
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
  formContainer: {
    padding: SIZES.padding,
  },
  imagePicker: {
    width: '100%',
    height: 200,
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.margin,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: SIZES.margin / 2,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: SIZES.padding / 4,
  },
  imageOverlayText: {
    fontFamily: FONTS.regular,
    color: COLORS.white,
    textAlign: 'center',
    fontSize: SIZES.font.small,
  },
  input: {
    backgroundColor: COLORS.cardLight,
    padding: SIZES.padding * 0.75,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  inputDescription: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: SIZES.padding * 0.75,
  },
  button: {
    backgroundColor: COLORS.accentSoft, // Use accent for "Update"
    padding: SIZES.padding,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: SIZES.margin,
    height: 55,
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  buttonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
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
  modalButton: {
    backgroundColor: COLORS.primary,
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

