import { arrayRemove, arrayUnion, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from './AuthContext'; // Import useAuth to get user

// --- No changes to the interface ---
interface WishlistContextType {
  wishlistItems: string[]; // Array of product IDs
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistItems: [],
  addToWishlist: () => {},
  removeFromWishlist: () => {},
  isWishlisted: () => false,
  loading: true,
});

// --- WishlistProvider is now Auth-Aware ---
export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth(); // Get the currently logged-in user
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Load wishlist from FIRESTORE when user logs in ---
  useEffect(() => {
    const loadWishlist = async () => {
      if (user) {
        setLoading(true);
        console.log('User logged in, fetching wishlist from Firestore...');
        const userDocRef = doc(db, 'users', user.uid);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists() && docSnap.data().wishlist) {
            setWishlistItems(docSnap.data().wishlist);
            console.log('Wishlist loaded from Firestore:', docSnap.data().wishlist);
          } else {
            // No wishlist field yet, initialize it
            setWishlistItems([]);
            console.log('No wishlist found in Firestore, setting to empty.');
            // Optionally, create the field
            await setDoc(userDocRef, { wishlist: [] }, { merge: true });
          }
        } catch (error) {
          console.error('Failed to load wishlist from Firestore:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // No user logged in
        setWishlistItems([]); // Clear wishlist on logout
        setLoading(false);
        console.log('User logged out, clearing local wishlist.');
      }
    };
    loadWishlist();
  }, [user]); // This effect re-runs every time the user state changes (login/logout)

  const addToWishlist = async (productId: string) => {
    if (!user) return; // Should not happen if button is visible, but good check
    
    // 1. Update local state immediately for fast UI
    if (!wishlistItems.includes(productId)) {
      setWishlistItems((prevItems) => [...prevItems, productId]);
    }
    
    // 2. Update Firestore in the background
    const userDocRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userDocRef, {
        wishlist: arrayUnion(productId) // Atomically adds item to array (if not present)
      });
      console.log(`Added ${productId} to Firestore wishlist`);
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      // Rollback local state if Firestore update fails
      setWishlistItems((prevItems) => prevItems.filter((id) => id !== productId));
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (!user) return;

    // 1. Update local state immediately
    setWishlistItems((prevItems) => prevItems.filter((id) => id !== productId));

    // 2. Update Firestore in the background
    const userDocRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userDocRef, {
        wishlist: arrayRemove(productId) // Atomically removes item from array
      });
      console.log(`Removed ${productId} from Firestore wishlist`);
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      // Rollback local state if Firestore update fails
      setWishlistItems((prevItems) => [...prevItems, productId]);
    }
  };

  const isWishlisted = (productId: string): boolean => {
    return wishlistItems.includes(productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isWishlisted,
        loading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// --- (useWishlist hook remains the same) ---
export const useWishlist = () => {
  return useContext(WishlistContext);
};

