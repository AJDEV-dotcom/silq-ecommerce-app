import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { MotiView } from 'moti';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Carousel from 'react-native-reanimated-carousel';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import SearchBar from '../../components/common/SearchBar';
import { COLORS, FONTS, SHADOWS, SIZES } from '../../constants/theme';
import { db } from '../../firebase/firebaseConfig';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const DUMMY_BANNERS = [
  { id: '1', image: 'https://placehold.co/600x300/08243D/F45B69?text=NEW+COLLECTION', title: 'Winter \'25' },
  { id: '2', image: 'https://placehold.co/600x300/D7263D/FFFFFF?text=FLASH+SALE', title: 'Limited Time Offer' },
  { id: '3', image: 'https://placehold.co/600x300/08243D/FFFFFF?text=EXCLUSIVE', title: 'Streetwear Launch' },
];

const DUMMY_CATEGORIES = [
  { id: '1', name: 'Men', icon: 'shirt' },
  { id: '2', name: 'Women', icon: 'woman' },
  { id: '3', name: 'Kids', icon: 'happy' },
  { id: '4', name: 'Extras', icon: 'watch' },
  { id: '5', name: 'Beauty', icon: 'rose' },
];

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  brand: string;
}

// --- SKELETON LOADER COMPONENTS ---
const SkeletonBox = ({ width, height, style }: { width: number | string, height: number, style?: any }) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor: COLORS.cardMedium,
          borderRadius: SIZES.radius / 2,
        },
        style,
        animatedStyle,
      ]}
    />
  );
};

const NewArrivalSkeleton = () => (
  <View style={[styles.arrivalCard, { marginHorizontal: 5 }]}>
    <SkeletonBox width="100%" height={180} />
    <View style={{ paddingHorizontal: 8, paddingVertical: 8 }}>
      <SkeletonBox width="80%" height={14} style={{ marginBottom: 6 }} />
      <SkeletonBox width="40%" height={14} />
    </View>
  </View>
);

const ProductCardSkeleton = () => (
  <View style={styles.productCard}>
    <SkeletonBox width="100%" height={150} style={{ marginBottom: 8 }} />
    <SkeletonBox width="90%" height={14} style={{ marginBottom: 6, alignSelf: 'center' }} />
    <SkeletonBox width="50%" height={14} style={{ alignSelf: 'center' }} />
  </View>
);

// --- GRADIENT BLOB COMPONENT ---
interface OrbProps {
  size: number;
  color: string;
  delay: number;
  duration: number;
  startX: number;
  startY: number;
}

const GradientBlob: React.FC<OrbProps> = ({ size, color, delay, duration, startX, startY }) => {
  const translateY = useSharedValue(startY);
  const translateX = useSharedValue(startX);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(startY + (Math.random() - 0.5) * 200, {
          duration,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1)
        }), -1, true
      )
    );
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(startX + (Math.random() - 0.5) * 200, {
          duration: duration * 1.2,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1)
        }), -1, true
      )
    );
    scale.value = withDelay(
      delay,
      withRepeat(
        withTiming(1.3, { duration: duration * 0.8, easing: Easing.inOut(Easing.ease) }), -1, true
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0.8, { duration: duration * 0.6, easing: Easing.inOut(Easing.ease) }), -1, true
      )
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.blobContainer, animatedStyle]}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }} />
    </Animated.View>
  );
};

const AnimatedBackground = React.memo(() => {
  const blobs = useRef(
    Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      size: 250 + Math.random() * 200,
      color: i % 2 === 0
        ? 'rgba(215, 38, 61, 0.15)'
        : 'rgba(244, 91, 105, 0.1)',
      delay: Math.random() * 2000,
      duration: 15000 + Math.random() * 10000,
      startX: Math.random() * windowWidth,
      startY: Math.random() * windowHeight,
    }))
  ).current;

  return (
    <View style={styles.backgroundWrapper}>
      {blobs.map((blob) => (
        <GradientBlob key={blob.id} {...blob} />
      ))}
    </View>
  );
});

interface HeaderProps {
  onSearchSubmit: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearchSubmit }) => (
  <View style={styles.headerContainer}>
    <MotiView
      from={{ opacity: 0, translateY: -20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 500 }}
      style={styles.headerContent}
    >
      <Text style={styles.headerTitle}>Silq</Text>
      <View style={styles.headerSearchBar}>
        <SearchBar onSearchSubmit={onSearchSubmit} />
      </View>
    </MotiView>
  </View>
);

const HeroBanner = React.memo(() => (
  <MotiView
    from={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: 'timing', delay: 200, duration: 700 }}
    style={styles.heroContainer}
  >
    <Carousel
      width={windowWidth - (SIZES.margin * 2)}
      height={200}
      data={DUMMY_BANNERS}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.bannerCard} activeOpacity={0.8}>
          <Image
            source={{ uri: item.image }}
            style={styles.bannerImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
          {/* --- Title Removed As Requested --- */}
          {/* <Text style={styles.bannerText}>{item.title}</Text> */}
        </TouchableOpacity>
      )}
      loop
      autoPlay
      autoPlayInterval={4000}
    />
  </MotiView>
));

const Categories = React.memo(() => {
  const router = useRouter();

  const handleCategoryPress = (categoryName: string) => {
    router.push(`/category/${categoryName}` as any);
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', delay: 400, duration: 700 }}
      style={styles.categoryContainer}
    >
      <Text style={styles.sectionTitle}>Shop by Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
        {DUMMY_CATEGORIES.map((category, index) => (
          <TouchableOpacity
            key={category.id}
            style={styles.categoryCard}
            activeOpacity={0.7}
            onPress={() => handleCategoryPress(category.name)}
          >
            <MotiView
              from={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', delay: 500 + index * 100 }}
            >
              <Ionicons name={category.icon as any} size={SIZES.icon * 1.2} color={COLORS.accentSoft} />
            </MotiView>
            <Text style={styles.categoryText}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </MotiView>
  );
});

const NewArrivalCard = ({ item, index }: { item: Product, index: number }) => {
  const router = useRouter();
  const handlePress = () => {
    if (!item.id) return;
    router.push(`/product/${item.id}`);
  };

  return (
    <MotiView
      from={{ opacity: 0, translateX: 20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: 'spring', delay: 700 + index * 100 }}
    >
      <TouchableOpacity style={styles.arrivalCard} activeOpacity={0.8} onPress={handlePress}>
        <View style={styles.arrivalImageContainer}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.arrivalImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
            recyclingKey={item.id}
          />
        </View>
        <Text style={styles.arrivalName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.arrivalPrice}>₹{item.price}</Text>
      </TouchableOpacity>
    </MotiView>
  );
};

const NewArrivals = () => {
  const [arrivals, setArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArrivals = useCallback(async () => {
    setLoading(true);
    try {
      const productsRef = collection(db, 'products');
      const q = query(productsRef, limit(5));
      const querySnapshot = await getDocs(q);
      const fetchedArrivals: Product[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.name && data.price && data.imageUrl) {
          fetchedArrivals.push({ id: doc.id, ...data } as Product);
        }
      });
      setArrivals(fetchedArrivals);
    } catch (error) {
      console.error("!!! Error fetching new arrivals:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArrivals();
  }, [fetchArrivals]);

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', delay: 600, duration: 700 }}
    >
      <Text style={styles.sectionTitle}>New Arrivals</Text>
      {loading ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.arrivalScroll}
        >
          {[1, 2, 3, 4, 5].map((item) => (
            <NewArrivalSkeleton key={item} />
          ))}
        </ScrollView>
      ) : arrivals.length === 0 ? null : (
        <FlatList
          data={arrivals}
          renderItem={({ item, index }) => <NewArrivalCard item={item} index={index} />}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.arrivalScroll}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}
    </MotiView>
  );
};

const SaleBanner = React.memo(() => (
  <MotiView
    from={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: 'spring', delay: 800 }}
    style={styles.saleContainer}
  >
    <View style={styles.saleTextContainer}>
      <Text style={styles.saleTitle}>AUTUMN SALE</Text>
      <Text style={styles.saleSubtitle}>Up to 50% Off Select Items!</Text>
      <TouchableOpacity style={styles.saleButton}>
        <Text style={styles.saleButtonText}>Explore Deals</Text>
      </TouchableOpacity>
    </View>
    <Image
      source={{ uri: 'https://placehold.co/200x200/08243D/D7263D?text=SALE' }}
      style={styles.saleImage}
      contentFit="cover"
      cachePolicy="memory-disk"
    />
  </MotiView>
));

const ProductCard = ({ product, index }: { product: Product, index: number }) => {
  const router = useRouter();
  const handlePress = () => {
    if (!product.id) return;
    router.push(`/product/${product.id}`);
  };

  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.productCard} onPress={handlePress}>
      <MotiView
        from={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', delay: 900 + index * 50 }}
        style={{ width: '100%' }}
      >
        <View style={styles.productImageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.productImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
            recyclingKey={product.id}
          />
        </View>
        <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.productPrice}>₹{product.price}</Text>
      </MotiView>
    </TouchableOpacity>
  );
};

// --- REFACTORED ProductsGrid ---
const ProductsGrid = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const productsRef = collection(db, 'products');
      const q = query(productsRef);
      const querySnapshot = await getDocs(q);
      const fetchedProducts: Product[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.name && data.price && data.imageUrl) {
          fetchedProducts.push({ id: doc.id, ...data } as Product);
        }
      });
      setProducts(fetchedProducts);
    } catch (err) {
      console.error("!!! Error fetching products:", err);
      setError("Failed to load products. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Helper render functions for FlatList
  const renderSkeleton = () => <ProductCardSkeleton />;
  const renderProduct = ({ item, index }: { item: Product, index: number }) => (
    <ProductCard product={item} index={index} />
  );

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', delay: 1000, duration: 700 }}
      style={styles.productsContainer}
    >
      <Text style={styles.sectionTitle}>Just For You</Text>

      {loading ? (
        <FlatList
          data={[1, 2, 3, 4, 5, 6]}
          renderItem={renderSkeleton}
          keyExtractor={(item) => `skeleton-${item}`}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.productGrid}
        />
      ) : products.length === 0 ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No products found.</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.productGrid}
          // --- Performance settings ---
          initialNumToRender={6}
          maxToRenderPerBatch={4}
          windowSize={7}
        />
      )}
    </MotiView>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSearchSubmit = (searchQuery: string) => {
    router.push(`/search?q=${searchQuery}`);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshKey(prevKey => prevKey + 1);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  return (
    <SafeAreaView style={styles.fullScreen} edges={['top', 'left', 'right']}>
      <AnimatedBackground />
      <Header onSearchSubmit={handleSearchSubmit} />
      <ScrollView
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
            progressBackgroundColor={COLORS.cardLight}
            title="Refreshing..."
            titleColor={COLORS.textSecondary}
          />
        }
      >
        <HeroBanner />
        <Categories />
        <NewArrivals key={`arrivals-${refreshKey}`} />
        <SaleBanner />
        <ProductsGrid key={`products-${refreshKey}`} />
        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollViewContent: {
    paddingBottom: SIZES.padding * 2,
    zIndex: 1,
  },
  sectionTitle: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.h2,
    color: COLORS.textPrimary,
    paddingHorizontal: SIZES.padding,
    marginBottom: SIZES.margin,
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: windowWidth,
    height: windowHeight,
    overflow: 'hidden',
    zIndex: 0,
    backgroundColor: COLORS.background,
  },
  blobContainer: {
    position: 'absolute',
  },
  headerContainer: {
    backgroundColor: COLORS.background,
    zIndex: 100,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingTop: SIZES.margin,
    paddingBottom: SIZES.margin,
  },
  headerTitle: {
    fontFamily: FONTS.logo,
    fontSize: 44,
    color: COLORS.primary,
    marginRight: SIZES.padding,
  },
  headerSearchBar: {
    flex: 1,
  },
  heroContainer: {
    marginHorizontal: SIZES.margin,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    ...SHADOWS.medium,
    backgroundColor: COLORS.cardLight,
    zIndex: 10,
    marginTop: SIZES.margin,
  },
  bannerCard: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  bannerText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h2,
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  categoryContainer: {
    marginTop: SIZES.margin * 1.5,
    zIndex: 10,
  },
  categoryScroll: {
    paddingHorizontal: SIZES.padding - 5,
    paddingBottom: SIZES.margin,
  },
  categoryCard: {
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius * 2,
    padding: SIZES.padding,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    height: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryText: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.small,
    color: COLORS.textSecondary,
    marginTop: 5,
    textAlign: 'center',
  },
  arrivalScroll: {
    paddingHorizontal: SIZES.padding - 5,
    paddingBottom: SIZES.margin,
  },
  arrivalCard: {
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: 5,
    width: 150,
    overflow: 'hidden',
  },
  arrivalImageContainer: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.cardMedium,
    overflow: 'hidden',
  },
  arrivalImage: {
    width: '100%',
    height: '100%',
  },
  arrivalName: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textPrimary,
    marginTop: 5,
    paddingHorizontal: 8,
  },
  arrivalPrice: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.body,
    color: COLORS.accentSoft,
    marginTop: 2,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  saleContainer: {
    backgroundColor: COLORS.cardMedium,
    borderRadius: SIZES.radius,
    marginHorizontal: SIZES.margin,
    marginTop: SIZES.margin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SIZES.padding,
    overflow: 'hidden',
    zIndex: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saleTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  saleTitle: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.font.h2,
    color: COLORS.textPrimary,
  },
  saleSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: SIZES.font.body,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  saleButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: SIZES.radius,
    marginTop: SIZES.margin,
    alignSelf: 'flex-start',
  },
  saleButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.font.small,
    color: COLORS.white,
  },
  saleImage: {
    width: 100,
    height: 100,
    borderRadius: SIZES.radius,
  },
  productsContainer: {
    marginTop: SIZES.margin * 1.5,
    zIndex: 10,
    paddingHorizontal: SIZES.padding / 2, // Controls the side padding of the grid
  },
  productGrid: {
    // This is now the contentContainerStyle for the FlatList
  },
  gridRow: {
    // New style to ensure space between columns
    justifyContent: 'space-around',
  },
  productCard: {
    width: '46%', // Ensures two columns with spacing
    backgroundColor: COLORS.cardLight,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.margin,
    padding: SIZES.padding / 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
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
  errorContainer: {
    flex: 1,
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    textAlign: 'center',
  },
});