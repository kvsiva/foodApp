import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { MenuItem } from "@/types/models";
import { PALETTE } from "@/utils/constants";

type Props = {
  item: MenuItem;
  onAdd: () => void;
  testID?: string;
};

export function MenuItemCard({ item, onAdd, testID }: Props) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: item.image_base64 }} style={styles.image} />
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        </View>
        <Text style={styles.description}>{item.description}</Text>
        <View style={styles.footerRow}>
          <View style={styles.tagsRow}>
            <View style={[styles.tag, item.is_veg && styles.vegTag]}>
              <Text style={styles.tagText}>{item.is_veg ? "Veg" : "Non Veg"}</Text>
            </View>
            <Text style={styles.prepText}>{item.prep_time_min} min</Text>
          </View>

          <Pressable style={styles.button} onPress={onAdd} testID={testID}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.buttonText}>Add</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    overflow: "hidden",
    marginBottom: 14,
  },
  image: {
    width: "100%",
    height: 72,
  },
  body: {
    padding: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  name: {
    fontSize: 18,
    fontFamily: "Manrope_700Bold",
    color: PALETTE.text,
    flex: 1,
  },
  price: {
    fontSize: 16,
    fontWeight: "800",
    color: PALETTE.primary,
  },
  description: {
    color: PALETTE.mutedText,
    fontSize: 13,
    lineHeight: 19,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tag: {
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#FEF2F2",
  },
  vegTag: {
    backgroundColor: "#ECFDF3",
  },
  tagText: {
    fontSize: 11,
    fontWeight: "700",
    color: PALETTE.text,
  },
  prepText: {
    color: PALETTE.mutedText,
    fontSize: 12,
  },
  button: {
    minHeight: 44,
    minWidth: 92,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
