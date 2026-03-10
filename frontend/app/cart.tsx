import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppContext } from "@/context/AppContext";
import { PALETTE } from "@/utils/constants";

export default function CartScreen() {
  const {
    cart,
    cartTotal,
    user,
    decreaseCartItem,
    addToCart,
    cartRestaurantName,
    restaurants,
    createOrder,
  } = useAppContext();
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeRestaurant = restaurants.find((entry) => entry.id === cart[0]?.restaurant_id);
  const deliveryFee = activeRestaurant?.delivery_fee || 0;
  const grandTotal = cartTotal + deliveryFee;

  const handleCheckout = async () => {
    setError("");
    if (!address.trim()) {
      setError("Please add a delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        deliveryAddress: address,
        paymentMethod,
        notes,
      });
      router.replace(`/order/${order.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to place order.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.safeArea}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.topRow}>
            <Pressable style={styles.iconBtn} onPress={() => router.back()} testID="cart-back-button">
              <Ionicons name="arrow-back" size={20} color={PALETTE.text} />
            </Pressable>
            <Text style={styles.title}>Your Cart</Text>
            <View style={styles.spacer} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{cartRestaurantName || "No restaurant selected"}</Text>
            {cart.length === 0 ? (
              <Text style={styles.emptyText}>Add menu items to continue.</Text>
            ) : (
              cart.map((item) => {
                const restaurant = restaurants.find((entry) => entry.id === item.restaurant_id);
                if (!restaurant) {
                  return null;
                }

                const menuItem = {
                  id: item.menu_item_id,
                  name: item.name,
                  description: "",
                  price: item.price,
                  is_veg: true,
                  prep_time_min: 0,
                  image_base64: item.image_base64,
                };

                return (
                  <View style={styles.cartItem} key={item.menu_item_id}>
                    <View style={styles.itemLeft}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemSub}>${item.price.toFixed(2)} each</Text>
                    </View>
                    <View style={styles.qtyWrap}>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() => decreaseCartItem(item.menu_item_id)}
                        testID={`cart-decrease-${item.menu_item_id}`}
                      >
                        <Ionicons name="remove" size={16} color={PALETTE.text} />
                      </Pressable>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() => addToCart(restaurant, menuItem)}
                        testID={`cart-increase-${item.menu_item_id}`}
                      >
                        <Ionicons name="add" size={16} color={PALETTE.text} />
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Details</Text>
            {!user && (
              <View style={styles.noticeBox}>
                <Text style={styles.noticeText}>Please log in or continue as guest in Profile.</Text>
                <Pressable onPress={() => router.push("/profile")} testID="cart-go-profile-button">
                  <Text style={styles.linkText}>Go to Profile</Text>
                </Pressable>
              </View>
            )}

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Delivery address"
              placeholderTextColor={PALETTE.mutedText}
              style={styles.input}
              testID="cart-address-input"
            />
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Notes for rider (optional)"
              placeholderTextColor={PALETTE.mutedText}
              style={[styles.input, styles.multilineInput]}
              multiline
              testID="cart-notes-input"
            />

            <View style={styles.paymentRow}>
              <Pressable
                style={[styles.payBtn, paymentMethod === "cod" && styles.payBtnActive]}
                onPress={() => setPaymentMethod("cod")}
                testID="cart-payment-cod"
              >
                <Text style={styles.payBtnText}>Cash on Delivery</Text>
              </Pressable>
              <Pressable
                style={[styles.payBtn, paymentMethod === "online" && styles.payBtnActive]}
                onPress={() => setPaymentMethod("online")}
                testID="cart-payment-online"
              >
                <Text style={styles.payBtnText}>Online</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Row label="Items" value={`$${cartTotal.toFixed(2)}`} />
            <Row label="Delivery" value={`$${deliveryFee.toFixed(2)}`} />
            <Row label="Total" value={`$${grandTotal.toFixed(2)}`} bold />
            {!!error && (
              <Text style={styles.errorText} testID="cart-error-text">
                {error}
              </Text>
            )}

            <Pressable
              style={[styles.checkoutBtn, (cart.length === 0 || submitting) && styles.checkoutDisabled]}
              onPress={handleCheckout}
              disabled={cart.length === 0 || submitting}
              testID="cart-place-order-button"
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" testID="cart-place-order-loading" />
              ) : (
                <Text style={styles.checkoutText}>Place Order</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.summaryValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  content: {
    padding: 16,
    paddingBottom: 50,
    gap: 18,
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
  spacer: {
    width: 44,
  },
  section: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Manrope_800ExtraBold",
    color: PALETTE.text,
  },
  emptyText: {
    color: PALETTE.mutedText,
  },
  cartItem: {
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 14,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemLeft: {
    flex: 1,
    gap: 4,
    paddingRight: 8,
  },
  itemName: {
    fontSize: 16,
    color: PALETTE.text,
    fontWeight: "700",
  },
  itemSub: {
    color: PALETTE.mutedText,
    fontSize: 12,
  },
  qtyWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    minWidth: 20,
    textAlign: "center",
    fontWeight: "800",
    color: PALETTE.text,
  },
  noticeBox: {
    backgroundColor: PALETTE.primarySoft,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  noticeText: {
    color: PALETTE.text,
    fontSize: 13,
  },
  linkText: {
    color: PALETTE.primary,
    fontWeight: "700",
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.border,
    paddingHorizontal: 12,
    color: PALETTE.text,
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 10,
  },
  paymentRow: {
    flexDirection: "row",
    gap: 8,
  },
  payBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  payBtnActive: {
    borderColor: PALETTE.primary,
    backgroundColor: PALETTE.primarySoft,
  },
  payBtnText: {
    color: PALETTE.text,
    fontWeight: "700",
    fontSize: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    color: PALETTE.mutedText,
    fontSize: 14,
  },
  summaryValue: {
    color: PALETTE.text,
    fontSize: 14,
  },
  bold: {
    fontWeight: "800",
    color: PALETTE.text,
  },
  errorText: {
    color: PALETTE.danger,
    fontSize: 13,
  },
  checkoutBtn: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  checkoutDisabled: {
    opacity: 0.5,
  },
  checkoutText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
