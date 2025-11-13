import { doc, getDoc, setDoc } from 'firebase/firestore'; // No arrayUnion needed
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from './AuthContext'; // Import useAuth

// --- Interfaces remain the same ---
export interface CartItem {
  id: string; // This will be a unique ID for the cart item, e.g., productID + size
  productId: string;
  name: string; // Storing some product details for easier access
  price: number;
  imageUrl: string;
  size: string;
  quantity: number;
}
interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, newQuantity: number) => void;
  clearCart: () => void;
  loading: boolean;
  itemCount: number;
  totalPrice: number;
}
// Define Product interface (must match what's passed from ProductDetailScreen)
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  // Add any other fields needed
}

// Create the context with a default value
const CartContext = createContext<CartContextType>({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  loading: true,
  itemCount: 0,
  totalPrice: 0,
});

// --- CartProvider is now Auth-Aware ---
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth(); // Get the currently logged-in user
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Helper function to update Firestore ---
  // We do this so often, a helper is cleaner
  const updateFirestoreCart = async (newCart: CartItem[]) => {
    if (!user) return; // No user, no update
    try {
      const userDocRef = doc(db, 'users', user.uid);
      // We use setDoc with merge:true to create or update the 'cart' field
      await setDoc(userDocRef, { cart: newCart }, { merge: true });
      console.log('Cart updated in Firestore');
    } catch (error) {
      console.error('Failed to save cart to Firestore:', error);
    }
  };

  // --- Load cart from FIRESTORE when user logs in ---
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        setLoading(true);
        console.log('User logged in, fetching cart from Firestore...');
        const userDocRef = doc(db, 'users', user.uid);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists() && docSnap.data().cart) {
            setCartItems(docSnap.data().cart);
            console.log('Cart loaded from Firestore:', docSnap.data().cart);
          } else {
            // No cart field yet, initialize it
            setCartItems([]);
            console.log('No cart found in Firestore, setting to empty.');
          }
        } catch (error) {
          console.error('Failed to load cart from Firestore:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // No user logged in
        setCartItems([]); // Clear cart on logout
        setLoading(false);
        console.log('User logged out, clearing local cart.');
      }
    };
    loadCart();
  }, [user]); // This effect re-runs every time the user state changes

  
  // --- Cart Actions now update Firestore ---

  const addToCart = (product: Product, size: string) => {
    const cartItemId = `${product.id}_${size}`;
    let newCart: CartItem[] = [];

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === cartItemId);

      if (existingItem) {
        // If item (with same size) already in cart, just increase quantity
        console.log(`Item ${cartItemId} already in cart. Increasing quantity.`);
        newCart = prevItems.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // If new item (or new size), add it to the cart
        console.log(`Adding new item ${cartItemId} to cart.`);
        const newItem: CartItem = {
          id: cartItemId,
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          size: size,
          quantity: 1,
        };
        newCart = [...prevItems, newItem];
      }
      
      updateFirestoreCart(newCart); // Update Firestore
      return newCart; // Update local state
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems((prevItems) => {
      console.log(`Removing ${cartItemId} from cart.`);
      const newCart = prevItems.filter((item) => item.id !== cartItemId);
      updateFirestoreCart(newCart); // Update Firestore
      return newCart; // Update local state
    });
  };

  const updateQuantity = (cartItemId: string, newQuantity: number) => {
    setCartItems((prevItems) => {
      let newCart: CartItem[] = [];
      // If quantity is 0 or less, remove the item
      if (newQuantity <= 0) {
        newCart = prevItems.filter((item) => item.id !== cartItemId);
      } else {
        // Otherwise, update the quantity
        newCart = prevItems.map((item) =>
          item.id === cartItemId ? { ...item, quantity: newQuantity } : item
        );
      }
      console.log(`Updated quantity for ${cartItemId} to ${newQuantity}`);
      updateFirestoreCart(newCart); // Update Firestore
      return newCart; // Update local state
    });
  };

  const clearCart = () => {
    setCartItems([]);
    updateFirestoreCart([]); // Update Firestore
    console.log('Cart cleared.');
  };
  
  // --- Calculations remain the same ---
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        loading,
        itemCount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// --- (useCart hook remains the same) ---
export const useCart = () => {
  return useContext(CartContext);
};

