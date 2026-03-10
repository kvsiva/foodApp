import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { RestaurantSummary } from "@/types/models";
import { PALETTE } from "@/utils/constants";

type Props = {
  restaurant: RestaurantSummary;
  onPress: () => void;
  testID?: string;
};

export function RestaurantCard({ restaurant, onPress, testID }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress} testID={testID}>
      <Image source={{ uri: restaurant.image_base64 }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.title}>{restaurant.name}</Text>
        <Text style={styles.description}>{restaurant.description}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="star" size={14} color={PALETTE.primary} />
            <Text style={styles.metaText}>{restaurant.rating.toFixed(1)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={PALETTE.mutedText} />
            <Text style={styles.metaText}>{restaurant.delivery_time_min} min</Text>
          </View>
          <Text style={styles.fee}>${restaurant.delivery_fee.toFixed(2)} fee</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PALETTE.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: PALETTE.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  image: {
    width: "100%",
    height: 96,
    backgroundColor: PALETTE.primarySoft,
  },
  content: {
    padding: 14,
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontFamily: "Manrope_800ExtraBold",
    color: PALETTE.text,
  },
  description: {
    color: PALETTE.mutedText,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Manrope_400Regular",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: PALETTE.text,
    fontWeight: "600",
  },
  fee: {
    color: PALETTE.primary,
    fontWeight: "700",
    fontSize: 13,
  },
});
