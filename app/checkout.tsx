import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { MotiView } from 'moti';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Modal, // For custom alert
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS, SIZES } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/firebaseConfig';

// --- Custom Alert Modal ---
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
// --- End Custom Alert ---


export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { cartItems, totalPrice, clearCart, itemCount } = useCart();
  
  const [isLoading, setIsLoading] = useState(false);
  
  // --- Form State (Dummy) ---
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  // --- Modal State ---
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');

  const showAlert = (title: string, message: string) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  };

  const handlePlaceOrder = async () => {
    // 1. Validate user and form
    if (!user) {
      showAlert('Error', 'You must be logged in to place an order.');
      return;
    }
    if (!name || !address || !city || !pincode) {
      showAlert('Missing Fields', 'Please fill in all shipping details.');
      return;
    }
    if (cartItems.length === 0) {
      showAlert('Empty Cart', 'Your cart is empty.');
      return;
    }

    setIsLoading(true);

    try {
      // 2. Create new order object
      const newOrder = {
        userId: user.uid,
        userEmail: user.email,
        items: cartItems, // Save a copy of the cart items
        itemCount: itemCount,
        totalPrice: totalPrice,
        shippingAddress: {
          name: name,
          address: address,
          city: city,
          pincode: pincode,
        },
        status: 'Pending', // Order status
        createdAt: serverTimestamp(), // Get server-side timestamp
      };

      // 3. Add to 'orders' collection in Firestore
      const ordersColRef = collection(db, 'orders');
      const docRef = await addDoc(ordersColRef, newOrder);
      
      console.log('Order placed successfully! Order ID:', docRef.id);

      // 4. Clear the cart
      clearCart();
      setIsLoading(false);

      // 5. Show success and navigate home
      showAlert('Order Placed!', 'Your order has been placed successfully. Thank you for shopping with Silq!');
      // We'll update the modal's onClose to navigate
      setModalVisible(true); 

    } catch (error: any) {
      setIsLoading(false);
      console.error("Error placing order:", error);
      showAlert('Error', `An error occurred: ${error.message}`);
    }
  };

  const onModalClose = () => {
    setModalVisible(false);
    // If the order was successful (title is 'Order Placed!'), navigate home
    if (modalTitle === 'Order Placed!') {
      router.replace('/(tabs)/home');
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Checkout',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: { fontFamily: FONTS.semiBold },
          headerBackVisible: false,
        }}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.sectionTitle}>Shipping Address</Text>
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Address (House No, Street, Area)"
            placeholderTextColor={COLORS.textMuted}
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor={COLORS.textMuted}
            value={city}
            onChangeText={setCity}
          />
          <TextInput
            style={styles.input}
            placeholder="Pincode"
            placeholderTextColor={COLORS.textMuted}
            value={pincode}
            onChangeText={setPincode}
            keyboardType="number-pad"
            maxLength={6}
          />
        </View>

        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryContainer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Items:</Text>
            <Text style={styles.summaryValue}>{itemCount}</Text>
          </View>
           <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>₹{totalPrice.toFixed(2)}</Text>
          </View>
           <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping:</Text>
            <Text style={styles.summaryValue}>FREE</Text>
          </View>
           <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Grand Total:</Text>
            <Text style={styles.totalPrice}>₹{totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* Dummy Payment Method */}
        <Text style={styles.sectionTitle}>Payment Method</Text>
         <View style={styles.paymentContainer}>
            <Ionicons name="cash-outline" size={SIZES.icon} color={COLORS.textPrimary} />
            <Text style={styles.paymentText}>Cash on Delivery (COD)</Text>
         </View>

      </ScrollView>

      {/* --- Total & Place Order Footer --- */}
      <View style={styles.footerContainer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalPrice}>₹{totalPrice.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={handlePlaceOrder} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.checkoutButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>

      <CustomAlertModal
        visible={modalVisible}
        title={modalTitle}
        message={modalMessage}
        onClose={onModalClose} // Use custom close handler
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    padding: SIZES.padding,
    paddingBottom: 200, // Space for footer
  },
  sectionTitle: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary,
    marginTop: SIZES.margin,
    marginBottom: SIZES.margin,
  },
  formContainer: {
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    backgroundColor: COLORS.surfaceDark,
    padding: SIZES.padding * 0.75,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  summaryContainer: {
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.margin,
  },
  summaryLabel: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: SIZES.margin,
  },
  totalLabel: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h3,
    color: COLORS.textPrimary,
  },
  totalPrice: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h3,
    color: COLORS.primary,
  },
  paymentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  paymentText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginLeft: SIZES.margin,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surfaceDark,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SIZES.margin,
    paddingBottom: SIZES.padding,
    ...SHADOWS.medium,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.margin,
  },
  checkoutButton: {
    backgroundColor: COLORS.primary,
    padding: SIZES.padding * 0.9,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
    height: 55, // Fixed height
  },
  checkoutButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.white,
  },
  // Modal Styles (copied from login)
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
