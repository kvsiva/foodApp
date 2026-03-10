import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useMemo, useRef, useState } from "react";

import { RestaurantCard } from "@/components/RestaurantCard";
import { useAppContext } from "@/context/AppContext";
import { CATEGORY_TILES, PALETTE } from "@/utils/constants";

export default function HomeScreen() {
  const {
    restaurants,
    loadingRestaurants,
    selectedCuisine,
    setSelectedCuisine,
    refreshRestaurants,
    cart,
  } = useAppContext();
  const [search, setSearch] = useState("");
  const cardAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    refreshRestaurants();
    Animated.timing(cardAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [cardAnim, refreshRestaurants]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const cuisineMatch =
        selectedCuisine === "all" || restaurant.cuisine.toLowerCase() === selectedCuisine;
      const searchMatch =
        restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
        restaurant.description.toLowerCase().includes(search.toLowerCase());
      return cuisineMatch && searchMatch;
    });
  }, [restaurants, search, selectedCuisine]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>QuickEats</Text>
            <Text style={styles.subtitle}>Fresh food delivered fast</Text>
          </View>
          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
            testID="home-profile-button"
          >
            <Ionicons name="person-outline" size={20} color={PALETTE.text} />
          </Pressable>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={PALETTE.mutedText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholder="Search restaurants or dishes"
            placeholderTextColor={PALETTE.mutedText}
            testID="home-search-input"
          />
        </View>

        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.categoryGrid}>
          {CATEGORY_TILES.map((tile) => {
            const active = selectedCuisine === tile.id;
            return (
              <Pressable
                key={tile.id}
                style={[styles.categoryCard, { backgroundColor: tile.color }, active && styles.activeCard]}
                onPress={() => setSelectedCuisine(tile.id)}
                testID={`home-category-${tile.id}`}
              >
                <Ionicons
                  name={tile.icon as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={PALETTE.text}
                />
                <Text style={styles.categoryTitle}>{tile.title}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Top Restaurants</Text>
          <Pressable onPress={() => router.push("/orders")}>
            <Text style={styles.linkText}>Orders</Text>
          </Pressable>
        </View>

        {loadingRestaurants ? (
          <ActivityIndicator
            size="large"
            color={PALETTE.primary}
            style={{ marginTop: 20 }}
            testID="home-loading-indicator"
          />
        ) : (
          <Animated.View
            style={{
              opacity: cardAnim,
              transform: [
                {
                  translateY: cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onPress={() => router.push(`/restaurant/${restaurant.id}`)}
                testID={`restaurant-card-${restaurant.id}`}
              />
            ))}
            {filteredRestaurants.length === 0 && (
              <Text style={styles.emptyText} testID="home-empty-state">
                No restaurants found for this search.
              </Text>
            )}
          </Animated.View>
        )}
      </ScrollView>

      <Pressable
        style={[styles.cartFloatingButton, { bottom: insets.bottom + 12 }]}
        onPress={() => router.push("/cart")}
        testID="home-cart-floating-button"
      >
        <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
        <Text style={styles.cartFloatingText}>Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  contentContainer: {
    paddingHorizontal: 18,
    paddingBottom: 110,
    gap: 20,
  },
  headerRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontFamily: "DMSerifDisplay_400Regular",
    color: PALETTE.text,
  },
  subtitle: {
    marginTop: 3,
    fontSize: 14,
    color: PALETTE.mutedText,
    fontFamily: "Manrope_400Regular",
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PALETTE.card,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: PALETTE.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PALETTE.border,
    paddingHorizontal: 12,
    minHeight: 52,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: PALETTE.text,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: "Manrope_800ExtraBold",
    color: PALETTE.text,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryCard: {
    width: "48%",
    minHeight: 72,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 10,
    justifyContent: "space-between",
  },
  activeCard: {
    borderColor: PALETTE.primary,
    borderWidth: 2,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: PALETTE.text,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkText: {
    color: PALETTE.primary,
    fontWeight: "700",
    fontSize: 15,
  },
  emptyText: {
    color: PALETTE.mutedText,
    textAlign: "center",
    marginTop: 20,
  },
  cartFloatingButton: {
    position: "absolute",
    right: 18,
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cartFloatingText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});
