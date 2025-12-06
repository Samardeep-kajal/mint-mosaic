import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../store/themeStore";
import { InvestmentTransaction } from "../../types/investment";
import { formatCurrency } from "../../utils/calculations";
import { format } from "date-fns";

interface Props {
  transactions: InvestmentTransaction[];
  currentPrice: number;
}

export const SIPInstallmentHistory: React.FC<Props> = ({
  transactions,
  currentPrice,
}) => {
  const { mode } = useThemeStore();
  const isDark = mode === "dark";

  // Sort transactions by date (newest first)
  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#2A2A2A" : "#F8F9FA" },
      ]}
    >
      <Text style={[styles.title, { color: isDark ? "#FFFFFF" : "#000000" }]}>
        Installment History
      </Text>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {sortedTransactions.map((transaction, index) => {
          const currentValue = transaction.units * currentPrice;
          const gain = currentValue - transaction.totalAmount;
          const gainPercentage = (gain / transaction.totalAmount) * 100;
          const isGain = gain >= 0;

          return (
            <View
              key={transaction.id}
              style={[
                styles.transactionItem,
                {
                  backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                  borderColor: isDark ? "#333" : "#E0E0E0",
                },
              ]}
            >
              {/* Header */}
              <View style={styles.transactionHeader}>
                <View style={styles.dateContainer}>
                  <Ionicons
                    name="calendar"
                    size={16}
                    color={isDark ? "#888" : "#666"}
                  />
                  <Text
                    style={[styles.date, { color: isDark ? "#AAA" : "#666" }]}
                  >
                    {format(new Date(transaction.date), "dd MMM yyyy")}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: isDark ? "#007AFF" : "#007AFF" },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      #{sortedTransactions.length - index}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Investment Details */}
              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <Text
                    style={[styles.label, { color: isDark ? "#888" : "#666" }]}
                  >
                    Invested
                  </Text>
                  <Text
                    style={[styles.value, { color: isDark ? "#FFF" : "#000" }]}
                  >
                    {formatCurrency(transaction.totalAmount)}
                  </Text>
                </View>

                <View style={styles.detailItem}>
                  <Text
                    style={[styles.label, { color: isDark ? "#888" : "#666" }]}
                  >
                    Price/Unit
                  </Text>
                  <Text
                    style={[styles.value, { color: isDark ? "#FFF" : "#000" }]}
                  >
                    {formatCurrency(transaction.pricePerUnit)}
                  </Text>
                </View>

                <View style={styles.detailItem}>
                  <Text
                    style={[styles.label, { color: isDark ? "#888" : "#666" }]}
                  >
                    Units
                  </Text>
                  <Text
                    style={[styles.value, { color: isDark ? "#FFF" : "#000" }]}
                  >
                    {transaction.units.toFixed(2)}
                  </Text>
                </View>

                <View style={styles.detailItem}>
                  <Text
                    style={[styles.label, { color: isDark ? "#888" : "#666" }]}
                  >
                    Current Value
                  </Text>
                  <Text
                    style={[styles.value, { color: isDark ? "#FFF" : "#000" }]}
                  >
                    {formatCurrency(currentValue)}
                  </Text>
                </View>
              </View>

              {/* Gain/Loss */}
              <View
                style={[
                  styles.gainContainer,
                  {
                    backgroundColor: isGain
                      ? isDark
                        ? "rgba(52, 199, 89, 0.1)"
                        : "rgba(52, 199, 89, 0.05)"
                      : isDark
                      ? "rgba(255, 59, 48, 0.1)"
                      : "rgba(255, 59, 48, 0.05)",
                  },
                ]}
              >
                <Ionicons
                  name={isGain ? "trending-up" : "trending-down"}
                  size={16}
                  color={isGain ? "#34C759" : "#FF3B30"}
                />
                <Text
                  style={[
                    styles.gainText,
                    { color: isGain ? "#34C759" : "#FF3B30" },
                  ]}
                >
                  {isGain ? "+" : ""}
                  {formatCurrency(Math.abs(gain))} ({gainPercentage.toFixed(1)}
                  %)
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Summary */}
      <View
        style={[
          styles.summary,
          {
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            borderTopColor: isDark ? "#333" : "#E0E0E0",
          },
        ]}
      >
        <Text style={[styles.summaryText, { color: isDark ? "#888" : "#666" }]}>
          Total Installments: {sortedTransactions.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    maxHeight: 500,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  list: {
    flex: 1,
  },
  transactionItem: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  transactionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  date: {
    fontSize: 13,
    fontWeight: "500",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  detailItem: {
    flex: 1,
    minWidth: "45%",
  },
  label: {
    fontSize: 11,
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
  },
  gainContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  gainText: {
    fontSize: 13,
    fontWeight: "700",
  },
  summary: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 12,
  },
  summaryText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
});
