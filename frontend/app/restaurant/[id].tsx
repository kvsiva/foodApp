import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MenuItemCard } from "@/components/MenuItemCard";
import { useAppContext } from "@/context/AppContext";
import { Restaurant } from "@/types/models";
import { PALETTE } from "@/utils/constants";

export default function RestaurantScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const { getRestaurantById, addToCart, cart } = useAppContext();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      return;
    }
    setLoading(true);
    getRestaurantById(id)
      .then(setRestaurant)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [getRestaurantById, id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={PALETTE.primary} />
      </SafeAreaView>
    );
  }

  if (error || !restaurant) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error || "Restaurant not found."}</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={20} color={PALETTE.text} />
          </Pressable>
          <Text style={styles.title}>{restaurant.name}</Text>
          <Pressable onPress={() => router.push("/orders")} style={styles.iconBtn}>
            <Ionicons name="receipt-outline" size={20} color={PALETTE.text} />
          </Pressable>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.description}>{restaurant.description}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={14} color={PALETTE.primary} />
              <Text style={styles.metaText}>{restaurant.rating.toFixed(1)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={PALETTE.text} />
              <Text style={styles.metaText}>{restaurant.delivery_time_min} min</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="bicycle-outline" size={14} color={PALETTE.text} />
              <Text style={styles.metaText}>${restaurant.delivery_fee.toFixed(2)} fee</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Menu</Text>
        {restaurant.menu.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={() => addToCart(restaurant, item)}
          />
        ))}
      </ScrollView>

      <Pressable style={styles.cartBtn} onPress={() => router.push("/cart")}>
        <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
        <Text style={styles.cartBtnText}>Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PALETTE.background,
    padding: 20,
    gap: 14,
  },
  content: {
    padding: 16,
    paddingBottom: 110,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 22,
    fontFamily: "DMSerifDisplay_400Regular",
    color: PALETTE.text,
    marginHorizontal: 8,
  },
  infoCard: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    marginBottom: 20,
  },
  description: {
    color: PALETTE.mutedText,
    lineHeight: 20,
  },
  metaRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: PALETTE.text,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Manrope_800ExtraBold",
    color: PALETTE.text,
    marginBottom: 12,
  },
  cartBtn: {
    position: "absolute",
    right: 16,
    bottom: 24,
    minHeight: 50,
    borderRadius: 999,
    paddingHorizontal: 16,
    backgroundColor: PALETTE.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cartBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
  errorText: {
    color: PALETTE.danger,
    textAlign: "center",
  },
  backBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PALETTE.primary,
  },
  backBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
