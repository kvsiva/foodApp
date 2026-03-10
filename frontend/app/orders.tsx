import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppContext } from "@/context/AppContext";
import { Order } from "@/types/models";
import { PALETTE, STATUS_LABELS } from "@/utils/constants";

export default function OrdersScreen() {
  const { user, getOrdersForUser } = useAppContext();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getOrdersForUser();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, [getOrdersForUser]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Pressable style={styles.iconBtn} onPress={() => router.back()} testID="orders-back-button">
            <Ionicons name="arrow-back" size={20} color={PALETTE.text} />
          </Pressable>
          <Text style={styles.title}>Order History</Text>
          <Pressable style={styles.iconBtn} onPress={loadOrders} testID="orders-refresh-button">
            <Ionicons name="refresh" size={20} color={PALETTE.text} />
          </Pressable>
        </View>

        {!user && (
          <View style={styles.noticeCard}>
            <Text style={styles.noticeText}>Please login or continue as guest to view orders.</Text>
            <Pressable onPress={() => router.push("/profile")} testID="orders-open-profile-button">
              <Text style={styles.linkText}>Open Profile</Text>
            </Pressable>
          </View>
        )}

        {loading ? (
          <ActivityIndicator color={PALETTE.primary} size="large" testID="orders-loading" />
        ) : (
          <>
            {!!error && <Text style={styles.errorText}>{error}</Text>}
            {orders.map((order) => (
              <Pressable
                key={order.id}
                style={styles.orderCard}
                onPress={() => router.push(`/order/${order.id}`)}
                testID={`orders-card-${order.id}`}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.restaurantName}>{order.restaurant_name}</Text>
                  <Text style={styles.totalText}>${order.total_amount.toFixed(2)}</Text>
                </View>
                <Text style={styles.metaText}>Order ID: {order.id.slice(0, 8)}...</Text>
                <Text style={styles.metaText}>Status: {STATUS_LABELS[order.status]}</Text>
                <Text style={styles.metaText}>
                  Placed: {new Date(order.created_at).toLocaleDateString()}
                </Text>
              </Pressable>
            ))}
            {!error && orders.length === 0 && (
              <Text style={styles.emptyText} testID="orders-empty-state">
                No orders yet. Place your first order now.
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    fontSize: 24,
    fontFamily: "DMSerifDisplay_400Regular",
    color: PALETTE.text,
  },
  noticeCard: {
    backgroundColor: PALETTE.primarySoft,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  noticeText: {
    color: PALETTE.text,
  },
  linkText: {
    color: PALETTE.primary,
    fontWeight: "700",
  },
  errorText: {
    color: PALETTE.danger,
  },
  orderCard: {
    backgroundColor: PALETTE.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 12,
    gap: 5,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  restaurantName: {
    fontSize: 17,
    fontWeight: "800",
    color: PALETTE.text,
    flex: 1,
  },
  totalText: {
    color: PALETTE.primary,
    fontWeight: "800",
    fontSize: 16,
  },
  metaText: {
    color: PALETTE.mutedText,
    fontSize: 12,
  },
  emptyText: {
    marginTop: 20,
    textAlign: "center",
    color: PALETTE.mutedText,
  },
});
