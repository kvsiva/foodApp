import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { OrderStatusEvent } from "@/types/models";
import { PALETTE, STATUS_LABELS } from "@/utils/constants";

type Props = {
  events: OrderStatusEvent[];
};

export function OrderTimeline({ events }: Props) {
  return (
    <View style={styles.container}>
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        return (
          <View style={styles.itemRow} key={`${event.status}-${event.timestamp}`}>
            <View style={styles.indicatorWrap}>
              <View style={styles.iconCircle}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
              {!isLast && <View style={styles.connector} />}
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.statusLabel}>{STATUS_LABELS[event.status] || event.status}</Text>
              <Text style={styles.timestamp}>
                {new Date(event.timestamp).toLocaleString()}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: PALETTE.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 16,
    gap: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  indicatorWrap: {
    width: 32,
    alignItems: "center",
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: PALETTE.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 30,
    backgroundColor: PALETTE.border,
    marginTop: 3,
  },
  textWrap: {
    flex: 1,
    paddingBottom: 14,
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: PALETTE.text,
  },
  timestamp: {
    marginTop: 2,
    fontSize: 12,
    color: PALETTE.mutedText,
  },
});
