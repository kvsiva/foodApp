import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OrderTimeline } from "@/components/OrderTimeline";
import { useAppContext } from "@/context/AppContext";
import { Order } from "@/types/models";
import { PALETTE, STATUS_LABELS } from "@/utils/constants";

const FLOW: Order["status"][] = ["placed", "preparing", "out_for_delivery", "delivered"];

export default function OrderTrackingScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const { getOrderById, advanceOrderStatus } = useAppContext();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await getOrderById(id);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load order.");
    } finally {
      setLoading(false);
    }
  }, [getOrderById, id]);

  useEffect(() => {
    loadOrder();
    if (!id) {
      return;
    }
    const timer = setInterval(loadOrder, 8000);
    return () => clearInterval(timer);
  }, [id, loadOrder]);

  const nextStatus = useMemo(() => {
    if (!order) {
      return null;
    }
    const idx = FLOW.indexOf(order.status);
    return idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
  }, [order]);

  const handleAdvance = async () => {
    if (!order || !nextStatus) {
      return;
    }
    setUpdating(true);
    try {
      const data = await advanceOrderStatus(order.id, nextStatus);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Pressable style={styles.iconBtn} onPress={() => router.back()} testID="track-order-back-button">
            <Ionicons name="arrow-back" size={20} color={PALETTE.text} />
          </Pressable>
          <Text style={styles.title}>Track Order</Text>
          <Pressable style={styles.iconBtn} onPress={loadOrder} testID="track-order-refresh-button">
            <Ionicons name="refresh" size={20} color={PALETTE.text} />
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={PALETTE.primary} testID="track-order-loading" />
        ) : !order ? (
          <Text style={styles.errorText} testID="track-order-error-text">
            {error || "Order not found."}
          </Text>
        ) : (
          <>
            <View style={styles.infoCard}>
              <Text style={styles.restaurant}>{order.restaurant_name}</Text>
              <Text style={styles.statusText}>Current status: {STATUS_LABELS[order.status]}</Text>
              <Text style={styles.metaText}>ETA: {order.estimated_delivery_min} min</Text>
              <Text style={styles.metaText}>Deliver to: {order.delivery_address}</Text>
              <Text style={styles.metaText}>Payment: {order.payment_method.toUpperCase()}</Text>
            </View>

            <OrderTimeline events={order.status_history} />

            <View style={styles.itemsCard}>
              <Text style={styles.itemsTitle}>Items</Text>
              {order.items.map((item) => (
                <View key={item.menu_item_id} style={styles.itemRow}>
                  <Text style={styles.itemText}>
                    {item.quantity}x {item.name}
                  </Text>
                  <Text style={styles.itemText}>${item.line_total.toFixed(2)}</Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${order.total_amount.toFixed(2)}</Text>
              </View>
            </View>

            {!!error && (
              <Text style={styles.errorText} testID="track-order-inline-error">
                {error}
              </Text>
            )}

            <Pressable
              style={[styles.progressBtn, (!nextStatus || updating) && styles.progressBtnDisabled]}
              onPress={handleAdvance}
              disabled={!nextStatus || updating}
              testID="track-order-advance-button"
            >
              {updating ? (
                <ActivityIndicator color="#FFFFFF" testID="track-order-advance-loading" />
              ) : (
                <Text style={styles.progressBtnText}>
                  {nextStatus ? `Advance to ${STATUS_LABELS[nextStatus]}` : "Order Delivered"}
                </Text>
              )}
            </Pressable>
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
    paddingBottom: 40,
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
  infoCard: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    gap: 6,
  },
  restaurant: {
    fontSize: 18,
    fontWeight: "800",
    color: PALETTE.text,
  },
  statusText: {
    color: PALETTE.primary,
    fontWeight: "700",
  },
  metaText: {
    color: PALETTE.mutedText,
    fontSize: 13,
  },
  itemsCard: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    gap: 8,
  },
  itemsTitle: {
    fontSize: 17,
    color: PALETTE.text,
    fontWeight: "800",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemText: {
    color: PALETTE.text,
    fontSize: 14,
  },
  totalRow: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: PALETTE.border,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontWeight: "800",
    color: PALETTE.text,
  },
  totalValue: {
    fontWeight: "800",
    color: PALETTE.primary,
  },
  progressBtn: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBtnDisabled: {
    opacity: 0.6,
  },
  progressBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  errorText: {
    color: PALETTE.danger,
    textAlign: "center",
  },
});
