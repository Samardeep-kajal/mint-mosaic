import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../store/themeStore";
import { formatCurrency, formatPercentage } from "../../utils/calculations";

interface Props {
  totalInvested: number;
  currentValue: number;
  totalGain: number;
  totalGainPercentage: number;
  totalSIPCommitment: number;
  sipCount: number;
  stockCount: number;
}

export const PortfolioSummaryCard: React.FC<Props> = ({
  totalInvested,
  currentValue,
  totalGain,
  totalGainPercentage,
  totalSIPCommitment,
  sipCount,
  stockCount,
}) => {
  const { mode } = useThemeStore();
  const isDark = mode === "dark";
  const isProfit = totalGain >= 0;

  return (
    <View
      style={[styles.card, { backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF" }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: isDark ? "#888" : "#666" }]}>
            Portfolio Value
          </Text>
          <Text style={[styles.mainValue, { color: isDark ? "#FFF" : "#000" }]}>
            {formatCurrency(currentValue)}
          </Text>
        </View>
        <View
          style={[
            styles.gainBadge,
            {
              backgroundColor: isProfit
                ? "rgba(52, 199, 89, 0.15)"
                : "rgba(255, 59, 48, 0.15)",
            },
          ]}
        >
          <Ionicons
            name={isProfit ? "trending-up" : "trending-down"}
            size={20}
            color={isProfit ? "#34C759" : "#FF3B30"}
          />
          <View>
            <Text
              style={[
                styles.gainAmount,
                { color: isProfit ? "#34C759" : "#FF3B30" },
              ]}
            >
              {isProfit ? "+" : ""}
              {formatCurrency(Math.abs(totalGain))}
            </Text>
            <Text
              style={[
                styles.gainPercentage,
                { color: isProfit ? "#34C759" : "#FF3B30" },
              ]}
            >
              {formatPercentage(totalGainPercentage)}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.divider,
          { backgroundColor: isDark ? "#333" : "#E0E0E0" },
        ]}
      />

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDark ? "#2A2A2A" : "#F0F0F0" },
            ]}
          >
            <Ionicons
              name="wallet"
              size={20}
              color={isDark ? "#007AFF" : "#007AFF"}
            />
          </View>
          <View style={styles.statText}>
            <Text
              style={[styles.statLabel, { color: isDark ? "#888" : "#666" }]}
            >
              Total Invested
            </Text>
            <Text
              style={[styles.statValue, { color: isDark ? "#FFF" : "#000" }]}
            >
              {formatCurrency(totalInvested)}
            </Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDark ? "#2A2A2A" : "#F0F0F0" },
            ]}
          >
            <Ionicons
              name="calendar"
              size={20}
              color={isDark ? "#34C759" : "#34C759"}
            />
          </View>
          <View style={styles.statText}>
            <Text
              style={[styles.statLabel, { color: isDark ? "#888" : "#666" }]}
            >
              Monthly SIP
            </Text>
            <Text
              style={[styles.statValue, { color: isDark ? "#FFF" : "#000" }]}
            >
              {formatCurrency(totalSIPCommitment)}
            </Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDark ? "#2A2A2A" : "#F0F0F0" },
            ]}
          >
            <Ionicons
              name="bar-chart"
              size={20}
              color={isDark ? "#FF9500" : "#FF9500"}
            />
          </View>
          <View style={styles.statText}>
            <Text
              style={[styles.statLabel, { color: isDark ? "#888" : "#666" }]}
            >
              Active SIPs
            </Text>
            <Text
              style={[styles.statValue, { color: isDark ? "#FFF" : "#000" }]}
            >
              {sipCount} {sipCount === 1 ? "SIP" : "SIPs"}
            </Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDark ? "#2A2A2A" : "#F0F0F0" },
            ]}
          >
            <Ionicons
              name="trending-up"
              size={20}
              color={isDark ? "#FF3B30" : "#FF3B30"}
            />
          </View>
          <View style={styles.statText}>
            <Text
              style={[styles.statLabel, { color: isDark ? "#888" : "#666" }]}
            >
              Stocks/Others
            </Text>
            <Text
              style={[styles.statValue, { color: isDark ? "#FFF" : "#000" }]}
            >
              {stockCount} {stockCount === 1 ? "Stock" : "Holdings"}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 4,
  },
  mainValue: {
    fontSize: 32,
    fontWeight: "800",
  },
  gainBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  gainAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  gainPercentage: {
    fontSize: 13,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  statsGrid: {
    gap: 16,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  statText: {
    flex: 1,
  },
  statLabel: {
    fontSize: 13,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
  },
});
