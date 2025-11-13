import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { collection, doc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { MotiView } from 'moti';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal, // <-- 1. Import KeyboardAvoidingView
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { db, storage } from '../../firebase/firebaseConfig';

// --- (CATEGORIES and CustomAlertModal are unchanged) ---
const CATEGORIES = ['Men', 'Women', 'Kids', 'Extras', 'Beauty'];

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

interface CategorySelectModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (category: string) => void;
}
const CategorySelectModal: React.FC<CategorySelectModalProps> = ({ visible, onClose, onSelect }) => {
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing' }}
          style={styles.selectModalContainer}
          onStartShouldSetResponder={() => true}
        >
          <Text style={styles.modalTitle}>Select a Category</Text>
          <FlatList
            data={CATEGORIES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.selectOption}
                onPress={() => onSelect(item)}
              >
                <Text style={styles.selectOptionText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </MotiView>
      </Pressable>
    </Modal>
  );
};


export default function AddProductScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);

  const showAlert = (title: string, message: string) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  };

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
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadImageAsync = async (uri: string, docId: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `products/${docId}`); 
    await uploadBytes(storageRef, blob);
    return getDownloadURL(storageRef);
  };

  const handleAddProduct = async () => {
    if (!name || !price || !brand || !category || !imageUri || !description) {
      showAlert('Missing Fields', 'Please fill out all fields and select an image.');
      return;
    }
    setIsLoading(true);
    try {
      const newProductRef = doc(collection(db, "products"));
      const newProductId = newProductRef.id;
      const imageUrl = await uploadImageAsync(imageUri, newProductId);
      const newProduct = {
        name: name,
        name_lowercase: name.toLowerCase(),
        description: description,
        price: parseFloat(price),
        brand: brand,
        category: category,
        imageUrl: imageUrl,
        createdAt: new Date(),
      };
      await setDoc(newProductRef, newProduct);
      showAlert('Success', 'New product has been added to the store.');
      setIsLoading(false);
      setName('');
      setDescription('');
      setPrice('');
      setBrand('');
      setCategory('');
      setImageUri(null);
      router.back();
    } catch (error: any) {
      setIsLoading(false);
      console.error("Error adding product:", error);
      showAlert('Upload Failed', error.message || 'An unknown error occurred.');
    }
  };

  const handleSelectCategory = (selectedCategory: string) => {
    setCategory(selectedCategory);
    setIsCategoryModalVisible(false);
  };

  return (
    // --- 3. Wrap everything in KeyboardAvoidingView ---
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.formContainer}>
          
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={SIZES.icon * 1.5} color={COLORS.textMuted} />
                <Text style={styles.imagePlaceholderText}>Tap to select image</Text>
              </View>
            )}
          </TouchableOpacity>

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
          
           <TouchableOpacity 
             style={styles.dropdownButton} 
             onPress={() => setIsCategoryModalVisible(true)}
           >
             <Text style={[styles.dropdownText, category ? styles.dropdownTextSelected : {}]}>
               {category || 'Select a category...'}
             </Text>
             <Ionicons name="chevron-down-outline" size={SIZES.icon} color={COLORS.textMuted} />
           </TouchableOpacity>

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

          <TouchableOpacity style={styles.button} onPress={handleAddProduct} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.buttonText}>Add Product</Text>
            )}
          </TouchableOpacity>

          {/* Add some space at the bottom for scrolling */}
          <View style={{ height: 100 }} /> 

        </ScrollView>

        {/* Alert Modal */}
        <CustomAlertModal
          visible={modalVisible}
          title={modalTitle}
          message={modalMessage}
          onClose={() => setModalVisible(false)}
        />

        {/* Category Modal */}
        <CategorySelectModal
          visible={isCategoryModalVisible}
          onClose={() => setIsCategoryModalVisible(false)}
          onSelect={handleSelectCategory}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
    // --- 4. End KeyboardAvoidingView ---
  );
}

// --- (Styles are unchanged) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background, // Nights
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
    borderRadius: SIZES.radius,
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
  dropdownButton: {
    backgroundColor: COLORS.cardLight,
    padding: SIZES.padding * 0.75,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textMuted,
  },
  dropdownTextSelected: {
    color: COLORS.textPrimary,
  },
  inputDescription: {
    height: 100,
    textAlignVertical: 'top', // For Android
    paddingTop: SIZES.padding * 0.75,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.padding * 0.7,
    paddingHorizontal: SIZES.padding,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: SIZES.margin,
    minHeight: 48,
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  buttonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
  },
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
  selectModalContainer: {
    width: '85%',
    backgroundColor: COLORS.cardMedium,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    ...SHADOWS.medium,
    maxHeight: '60%',
  },
  selectOption: {
    paddingVertical: SIZES.padding,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectOptionText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
});